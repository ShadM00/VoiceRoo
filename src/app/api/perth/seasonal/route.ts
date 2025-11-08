/**
 * Perth Seasonal Awareness API
 * GET /api/perth/seasonal
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  getCurrentSeasonalContext,
  getSeasonalPriorities,
  getSeasonalGreeting,
  adjustUrgencyForSeason,
  getSeasonalAvailabilityMessage,
} from '@/lib/perth/seasonal';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tradeType = (searchParams.get('tradeType') as 'electrician' | 'plumber' | 'hvac' | 'pool') || 'electrician';
    const serviceType = searchParams.get('serviceType') || '';
    const baseUrgency = (searchParams.get('urgency') as 'emergency' | 'urgent' | 'standard') || 'standard';

    // Get current seasonal context
    const context = getCurrentSeasonalContext();

    // Get seasonal priorities for the trade
    const priorities = getSeasonalPriorities(tradeType);

    // Get seasonal greeting
    const greeting = getSeasonalGreeting(context);

    // Adjust urgency based on season
    const adjustedUrgency = adjustUrgencyForSeason(baseUrgency, serviceType, context);

    // Get availability message
    const availabilityMessage = getSeasonalAvailabilityMessage(context);

    return NextResponse.json({
      context,
      priorities,
      greeting,
      adjustedUrgency,
      availabilityMessage,
    });
  } catch (error) {
    console.error('Seasonal context error:', error);
    return NextResponse.json(
      { error: 'Failed to get seasonal context' },
      { status: 500 }
    );
  }
}
