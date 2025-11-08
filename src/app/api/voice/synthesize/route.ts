import { NextRequest, NextResponse } from 'next/server';
import { voiceEngine } from '@/lib/voice/engine';
import { voiceCache } from '@/lib/voice/cache';

/**
 * Voice Synthesis Test Endpoint
 * POST /api/voice/synthesize
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, voiceId, regionCode = 'AU', useCache = true } = body;

    if (!text) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    const startTime = Date.now();

    // Check cache first if enabled
    if (useCache) {
      const cached = await voiceCache.get(text, voiceId || 'default');
      if (cached) {
        const responseTime = Date.now() - startTime;
        return NextResponse.json({
          success: true,
          cached: true,
          audioUrl: cached.audioUrl,
          characterCount: cached.characterCount,
          responseTimeMs: responseTime,
          hitCount: cached.hitCount,
        });
      }
    }

    // Synthesize voice
    const result = await voiceEngine.synthesize(text, {
      voiceId,
      speed: 1.0,
      stability: 0.5,
      similarityBoost: 0.75,
    });

    // Cache the result
    if (useCache && result.audioUrl) {
      await voiceCache.set(
        text,
        voiceId || 'default',
        result.audioUrl,
        result.characterCount
      );
    }

    const responseTime = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      cached: false,
      audioUrl: result.audioUrl,
      characterCount: result.characterCount,
      synthesisTimeMs: result.durationMs,
      responseTimeMs: responseTime,
      performanceTarget: responseTime < 3000 ? 'MET' : 'EXCEEDED',
    });
  } catch (error: any) {
    console.error('Voice synthesis error:', error);
    return NextResponse.json(
      {
        error: 'Voice synthesis failed',
        message: error.message,
      },
      { status: 500 }
    );
  }
}

/**
 * Get voice synthesis statistics
 * GET /api/voice/synthesize
 */
export async function GET() {
  try {
    const stats = await voiceCache.getStats();

    return NextResponse.json({
      cacheStats: stats,
      targetHitRate: 0.7,
      currentHitRate: stats.hitRate,
      hitRateStatus: stats.hitRate >= 0.7 ? 'MET' : 'BELOW_TARGET',
    });
  } catch (error: any) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
}
