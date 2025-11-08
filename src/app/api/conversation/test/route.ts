import { NextRequest, NextResponse } from 'next/server';
import { conversationManager } from '@/lib/voice/conversation';
import { voiceEngine } from '@/lib/voice/engine';
import { getRegionSettings } from '@/lib/config/regions';
import { getTimeOfDay } from '@/lib/locations';
import { getRegionalGreeting } from '@/lib/terminology';

/**
 * Conversation Test API
 * Simulates a full conversation flow without actual calls
 * POST /api/conversation/test
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      businessId = 1,
      userInput,
      callSid,
      regionCode = 'AU',
      reset = false,
    } = body;

    // Generate or use provided call SID
    const sessionId = callSid || `test_${Date.now()}`;

    // Reset session if requested
    if (reset) {
      conversationManager.endSession(sessionId);
      return NextResponse.json({
        success: true,
        message: 'Session reset',
        sessionId,
      });
    }

    // Initialize session if it doesn't exist
    let session = conversationManager.getSession(sessionId);
    if (!session) {
      session = conversationManager.initSession(sessionId, businessId);

      // Generate greeting based on region and time
      const region = getRegionSettings(regionCode);
      const timeOfDay = getTimeOfDay(region.timezone);
      const greeting = getRegionalGreeting(regionCode, timeOfDay);

      return NextResponse.json({
        success: true,
        sessionId,
        phase: session.phase,
        aiResponse: `${greeting} Thanks for calling. How can I help you today?`,
        transcript: [],
        isNewSession: true,
      });
    }

    // Process user input
    if (!userInput) {
      return NextResponse.json(
        { error: 'User input is required' },
        { status: 400 }
      );
    }

    const response = await conversationManager.processInput(sessionId, userInput);

    // Generate voice response (optional, for testing)
    let audioUrl = null;
    if (process.env.ELEVENLABS_API_KEY) {
      try {
        const voiceResult = await voiceEngine.synthesize(response.text, {
          speed: 1.0,
        });
        audioUrl = voiceResult.audioUrl;
      } catch (error) {
        console.warn('Voice synthesis skipped:', error);
      }
    }

    return NextResponse.json({
      success: true,
      sessionId,
      phase: response.nextPhase,
      aiResponse: response.text,
      action: response.action,
      collectedData: response.data,
      audioUrl,
      transcript: session.transcript,
    });
  } catch (error: any) {
    console.error('Conversation test error:', error);
    return NextResponse.json(
      {
        error: 'Conversation test failed',
        message: error.message,
      },
      { status: 500 }
    );
  }
}

/**
 * Get conversation session details
 * GET /api/conversation/test?sessionId=xxx
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    const session = conversationManager.getSession(sessionId);

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      session: {
        callSid: session.callSid,
        businessId: session.businessId,
        phase: session.phase,
        intent: session.intent,
        urgency: session.urgency,
        collectedData: session.collectedData,
        transcript: session.transcript,
        duration: Date.now() - session.startTime,
      },
    });
  } catch (error: any) {
    console.error('Error fetching session:', error);
    return NextResponse.json(
      { error: 'Failed to fetch session' },
      { status: 500 }
    );
  }
}

/**
 * End conversation session
 * DELETE /api/conversation/test?sessionId=xxx
 */
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    conversationManager.endSession(sessionId);

    return NextResponse.json({
      success: true,
      message: 'Session ended',
      sessionId,
    });
  } catch (error: any) {
    console.error('Error ending session:', error);
    return NextResponse.json(
      { error: 'Failed to end session' },
      { status: 500 }
    );
  }
}
