/**
 * Intent Classification API
 * POST /api/ai/intent
 */

import { NextRequest, NextResponse } from 'next/server';
import { classifyIntent, batchClassifyIntents } from '@/lib/ai/intent';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, messages } = body;

    // Single message classification
    if (message) {
      const result = classifyIntent(message);
      return NextResponse.json(result);
    }

    // Batch classification
    if (messages && Array.isArray(messages)) {
      const results = batchClassifyIntents(messages);
      return NextResponse.json({ results });
    }

    return NextResponse.json(
      { error: 'Must provide either "message" or "messages" field' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Intent classification error:', error);
    return NextResponse.json(
      { error: 'Failed to classify intent' },
      { status: 500 }
    );
  }
}
