import { NextRequest, NextResponse } from 'next/server';
import { voiceCache, COMMON_RESPONSES } from '@/lib/voice/cache';
import { voiceEngine } from '@/lib/voice/engine';

/**
 * Pre-warm Voice Cache
 * Generates and caches common responses for faster initial calls
 * POST /api/voice/cache/prewarm
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { voiceId, regionCode = 'AU', force = false } = body;

    // Connect to Redis
    if (!voiceCache['redis']) {
      await voiceCache.connect();
    }

    const results: Array<{ text: string; success: boolean; cached?: boolean }> = [];
    let successCount = 0;
    let skippedCount = 0;

    for (const text of COMMON_RESPONSES) {
      try {
        // Check if already cached
        if (!force) {
          const existing = await voiceCache.get(text, voiceId || 'default');
          if (existing) {
            results.push({ text, success: true, cached: true });
            skippedCount++;
            continue;
          }
        }

        // Synthesize and cache
        const result = await voiceEngine.synthesize(text, { voiceId });

        if (result.audioUrl) {
          await voiceCache.set(
            text,
            voiceId || 'default',
            result.audioUrl,
            result.characterCount
          );
          results.push({ text, success: true });
          successCount++;
        } else {
          results.push({ text, success: false });
        }
      } catch (error: any) {
        console.error(`Failed to cache: "${text}"`, error.message);
        results.push({ text, success: false });
      }
    }

    const stats = await voiceCache.getStats();

    return NextResponse.json({
      success: true,
      message: 'Cache pre-warming complete',
      results,
      summary: {
        total: COMMON_RESPONSES.length,
        generated: successCount,
        skipped: skippedCount,
        failed: COMMON_RESPONSES.length - successCount - skippedCount,
      },
      cacheStats: stats,
    });
  } catch (error: any) {
    console.error('Cache pre-warm error:', error);
    return NextResponse.json(
      {
        error: 'Cache pre-warming failed',
        message: error.message,
      },
      { status: 500 }
    );
  }
}

/**
 * Get cache statistics
 * GET /api/voice/cache/prewarm
 */
export async function GET() {
  try {
    if (!voiceCache['redis']) {
      await voiceCache.connect();
    }

    const stats = await voiceCache.getStats();

    return NextResponse.json({
      success: true,
      stats,
      targetHitRate: 0.7,
      commonResponses: {
        total: COMMON_RESPONSES.length,
        list: COMMON_RESPONSES,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to fetch cache stats' },
      { status: 500 }
    );
  }
}

/**
 * Clear cache
 * DELETE /api/voice/cache/prewarm
 */
export async function DELETE() {
  try {
    if (!voiceCache['redis']) {
      await voiceCache.connect();
    }

    await voiceCache.clear();
    await voiceCache.resetStats();

    return NextResponse.json({
      success: true,
      message: 'Cache cleared successfully',
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to clear cache' },
      { status: 500 }
    );
  }
}
