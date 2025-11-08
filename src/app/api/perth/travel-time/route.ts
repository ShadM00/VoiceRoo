/**
 * Perth Travel Time API
 * POST /api/perth/travel-time
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  calculateTravelTime,
  generateETAMessage,
  calculateArrivalTime,
} from '@/lib/perth/travel-times';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      fromLat,
      fromLng,
      fromZone,
      toLat,
      toLng,
      toZone,
      currentHour,
      isWeekend,
    } = body;

    // Validate required fields
    if (!fromLat || !fromLng || !fromZone || !toLat || !toLng || !toZone) {
      return NextResponse.json(
        {
          error: 'Missing required fields: fromLat, fromLng, fromZone, toLat, toLng, toZone',
        },
        { status: 400 }
      );
    }

    // Validate zones
    const validZones = ['inner', 'middle', 'outer'];
    if (!validZones.includes(fromZone) || !validZones.includes(toZone)) {
      return NextResponse.json(
        { error: 'Invalid zone. Must be: inner, middle, or outer' },
        { status: 400 }
      );
    }

    // Calculate travel time
    const travelTime = calculateTravelTime(
      parseFloat(fromLat),
      parseFloat(fromLng),
      fromZone,
      parseFloat(toLat),
      parseFloat(toLng),
      toZone,
      currentHour ? parseInt(currentHour) : undefined,
      isWeekend
    );

    // Generate ETA information
    const arrival = calculateArrivalTime(travelTime.estimatedMinutes);
    const etaMessage = generateETAMessage(travelTime);

    return NextResponse.json({
      travelTime,
      arrival,
      etaMessage,
    });
  } catch (error) {
    console.error('Travel time calculation error:', error);
    return NextResponse.json(
      { error: 'Failed to calculate travel time' },
      { status: 500 }
    );
  }
}
