/**
 * Perth Emergency Dispatch API
 * POST /api/perth/emergency
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  calculateEmergencyDispatch,
  findEmergencyZone,
  generateEmergencyMessage,
  getEmergencyRecommendations,
  isHighPriorityZone,
} from '@/lib/perth/emergency';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      businessLat,
      businessLng,
      businessZone,
      customerLat,
      customerLng,
      customerZone,
      customerPostcode,
      urgency = 'standard',
      maxResponseMinutes = 60,
    } = body;

    // Validate required fields
    if (
      !businessLat ||
      !businessLng ||
      !businessZone ||
      !customerLat ||
      !customerLng ||
      !customerZone
    ) {
      return NextResponse.json(
        {
          error:
            'Missing required fields: businessLat, businessLng, businessZone, customerLat, customerLng, customerZone',
        },
        { status: 400 }
      );
    }

    // Validate zones
    const validZones = ['inner', 'middle', 'outer'];
    if (!validZones.includes(businessZone) || !validZones.includes(customerZone)) {
      return NextResponse.json(
        { error: 'Invalid zone. Must be: inner, middle, or outer' },
        { status: 400 }
      );
    }

    // Validate urgency
    const validUrgency = ['emergency', 'urgent', 'standard'];
    if (!validUrgency.includes(urgency)) {
      return NextResponse.json(
        { error: 'Invalid urgency. Must be: emergency, urgent, or standard' },
        { status: 400 }
      );
    }

    // Calculate emergency dispatch
    const dispatch = calculateEmergencyDispatch(
      parseFloat(businessLat),
      parseFloat(businessLng),
      businessZone,
      parseFloat(customerLat),
      parseFloat(customerLng),
      customerZone,
      urgency,
      maxResponseMinutes ? parseInt(maxResponseMinutes) : 60
    );

    // Find emergency zone
    const emergencyZone = findEmergencyZone(
      parseFloat(customerLat),
      parseFloat(customerLng),
      customerPostcode
    );

    // Get recommendations
    const recommendations = getEmergencyRecommendations(dispatch, urgency);

    // Generate customer message
    const message = generateEmergencyMessage(dispatch);

    // Check if high priority zone
    const highPriority = isHighPriorityZone(
      parseFloat(customerLat),
      parseFloat(customerLng),
      customerPostcode
    );

    return NextResponse.json({
      dispatch,
      emergencyZone,
      recommendations,
      message,
      highPriority,
    });
  } catch (error) {
    console.error('Emergency dispatch error:', error);
    return NextResponse.json(
      { error: 'Failed to calculate emergency dispatch' },
      { status: 500 }
    );
  }
}
