/**
 * Check Appointment Availability API
 * POST /api/appointments/check-availability
 *
 * Checks if a time slot is available and returns conflicts or alternative slots
 */

import { NextRequest, NextResponse } from 'next/server';
import { checkConflicts, getAvailableSlots } from '@/lib/appointments/scheduling';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      businessId,
      requestedDate,
      requestedTimeStart,
      estimatedDuration,
      urgency,
      customerSuburb,
      getSuggestions
    } = body;

    // Validate required fields
    if (!businessId || !requestedDate || !requestedTimeStart || !estimatedDuration) {
      return NextResponse.json(
        { error: 'Missing required fields: businessId, requestedDate, requestedTimeStart, estimatedDuration' },
        { status: 400 }
      );
    }

    // Check for conflicts
    const conflictResult = await checkConflicts({
      businessId: parseInt(businessId),
      requestedDate,
      requestedTimeStart,
      estimatedDuration: parseInt(estimatedDuration),
      urgency: urgency || 'standard',
      customerSuburb: customerSuburb || 'Perth',
    });

    // Get alternative slots if requested
    let suggestedSlots = undefined;

    if (getSuggestions && conflictResult.hasConflict) {
      suggestedSlots = await getAvailableSlots(
        parseInt(businessId),
        requestedDate,
        parseInt(estimatedDuration),
        urgency || 'standard'
      );

      // Only return available slots
      suggestedSlots = suggestedSlots
        .filter(slot => slot.available)
        .slice(0, 5) // Top 5 suggestions
        .map(slot => ({
          start: slot.start.toTimeString().substring(0, 5),
          end: slot.end.toTimeString().substring(0, 5),
        }));
    }

    return NextResponse.json({
      success: true,
      available: !conflictResult.hasConflict,
      message: conflictResult.message,
      conflicts: conflictResult.conflicts || [],
      suggestedSlots
    });
  } catch (error: any) {
    console.error('Error checking availability:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
