/**
 * Appointment Management API
 * GET /api/appointments/[id] - Get appointment details
 * PATCH /api/appointments/[id] - Update appointment (reschedule)
 * DELETE /api/appointments/[id] - Cancel appointment
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { rescheduleAppointment, cancelAppointment } from '@/lib/appointments/scheduling';
import { sendRescheduleSMS, sendCustomSMS } from '@/lib/communications/sms';

// ============================================================================
// GET - Get appointment details
// ============================================================================

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const appointmentId = parseInt(params.id);

    if (isNaN(appointmentId)) {
      return NextResponse.json(
        { error: 'Invalid appointment ID' },
        { status: 400 }
      );
    }

    const supabase = createServerSupabaseClient();

    const { data: appointment, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', appointmentId)
      .single();

    if (error || !appointment) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      appointment
    });
  } catch (error: any) {
    console.error('Error fetching appointment:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// ============================================================================
// PATCH - Update appointment (reschedule)
// ============================================================================

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const appointmentId = parseInt(params.id);

    if (isNaN(appointmentId)) {
      return NextResponse.json(
        { error: 'Invalid appointment ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { newDate, newTimeStart, newDuration, sendNotification } = body;

    if (!newDate || !newTimeStart) {
      return NextResponse.json(
        { error: 'newDate and newTimeStart are required' },
        { status: 400 }
      );
    }

    const supabase = createServerSupabaseClient();

    // Get current appointment details
    const { data: currentApt } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', appointmentId)
      .single();

    if (!currentApt) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      );
    }

    const oldDate = currentApt.scheduled_date;
    const oldTime = currentApt.scheduled_time_start;

    // Attempt reschedule
    const result = await rescheduleAppointment(
      appointmentId,
      newDate,
      newTimeStart,
      newDuration
    );

    if (!result.success) {
      return NextResponse.json(
        {
          error: result.error,
          conflicts: result.conflicts
        },
        { status: 409 } // Conflict
      );
    }

    // Send notification SMS if requested
    if (sendNotification && result.appointment) {
      const { data: business } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', result.appointment.business_id)
        .single();

      if (business) {
        await sendRescheduleSMS(business, result.appointment, oldDate, oldTime);
      }
    }

    return NextResponse.json({
      success: true,
      appointment: result.appointment,
      message: 'Appointment rescheduled successfully'
    });
  } catch (error: any) {
    console.error('Error rescheduling appointment:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// ============================================================================
// DELETE - Cancel appointment
// ============================================================================

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const appointmentId = parseInt(params.id);

    if (isNaN(appointmentId)) {
      return NextResponse.json(
        { error: 'Invalid appointment ID' },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(request.url);
    const reason = searchParams.get('reason') || undefined;
    const sendNotification = searchParams.get('sendNotification') === 'true';

    const supabase = createServerSupabaseClient();

    // Get appointment details before cancelling
    const { data: appointment } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', appointmentId)
      .single();

    if (!appointment) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      );
    }

    // Cancel appointment
    const result = await cancelAppointment(appointmentId, reason);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }

    // Send cancellation SMS if requested
    if (sendNotification) {
      const { data: business } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', appointment.business_id)
        .single();

      if (business) {
        const message = `Hi ${appointment.customer_name}, your appointment on ${appointment.scheduled_date} at ${appointment.scheduled_time_start} has been cancelled.${reason ? `\n\nReason: ${reason}` : ''}\n\nTo reschedule, call ${business.phone}\n\n${business.name}`;

        await sendCustomSMS(
          business.id,
          appointment.customer_phone,
          message,
          appointment.id
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Appointment cancelled successfully'
    });
  } catch (error: any) {
    console.error('Error cancelling appointment:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
