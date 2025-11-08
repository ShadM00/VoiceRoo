import { NextRequest, NextResponse } from 'next/server';
import { speechToText } from '@/lib/voice/transcription';
import { extractIntent, processPerthTerminology } from '@/lib/voice/transcription';

/**
 * Speech-to-Text Test Endpoint
 * POST /api/voice/transcribe
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;
    const regionCode = formData.get('regionCode') as string || 'AU';
    const detectIntent = formData.get('detectIntent') === 'true';

    if (!audioFile) {
      return NextResponse.json(
        { error: 'Audio file is required' },
        { status: 400 }
      );
    }

    const startTime = Date.now();

    // Convert file to buffer
    const arrayBuffer = await audioFile.arrayBuffer();
    const audioBuffer = Buffer.from(arrayBuffer);

    // Transcribe audio
    const result = await speechToText.transcribe(audioBuffer, {
      languageCode: regionCode === 'AU' ? 'en-AU' : 'en-US',
      enableAutomaticPunctuation: true,
      model: 'phone_call',
      useEnhanced: true,
    });

    // Process regional terminology
    const processedTranscript = processPerthTerminology(result.transcript);

    // Extract intent if requested
    let intentData = null;
    if (detectIntent) {
      intentData = extractIntent(result.transcript);
    }

    const responseTime = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      transcript: result.transcript,
      processedTranscript,
      confidence: result.confidence,
      words: result.words,
      intent: intentData,
      responseTimeMs: responseTime,
      performanceTarget: responseTime < 3000 ? 'MET' : 'EXCEEDED',
    });
  } catch (error: any) {
    console.error('Transcription error:', error);
    return NextResponse.json(
      {
        error: 'Transcription failed',
        message: error.message,
      },
      { status: 500 }
    );
  }
}

/**
 * Get transcription alternatives
 * POST /api/voice/transcribe/alternatives
 */
export async function PUT(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;
    const maxAlternatives = parseInt(formData.get('maxAlternatives') as string || '3');

    if (!audioFile) {
      return NextResponse.json(
        { error: 'Audio file is required' },
        { status: 400 }
      );
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const audioBuffer = Buffer.from(arrayBuffer);

    const alternatives = await speechToText.getAlternatives(audioBuffer, maxAlternatives);

    return NextResponse.json({
      success: true,
      alternatives,
      count: alternatives.length,
    });
  } catch (error: any) {
    console.error('Alternatives error:', error);
    return NextResponse.json(
      { error: 'Failed to get alternatives' },
      { status: 500 }
    );
  }
}
