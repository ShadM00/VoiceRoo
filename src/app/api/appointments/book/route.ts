import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { InsertAppointment } from '@/lib/types/database';

/**
 * Book a new appointment
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = await createClient();

    // Validate required fields
    const {
      business_id,
      call_id,
      customer_name,
      customer_phone,
      customer_address,
      customer_suburb,
      service_type,
      service_description,
      urgency,
      scheduled_date,
      scheduled_time_start,
      scheduled_time_end,
      estimated_duration,
    } = body;

    if (!business_id || !call_id || !customer_name || !customer_phone ||
        !customer_address || !customer_suburb || !service_type ||
        !scheduled_date || !scheduled_time_start || !scheduled_time_end) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check for scheduling conflicts
    const { data: conflicts } = await supabase
      .from('appointments')
      .select('id')
      .eq('business_id', business_id)
      .eq('scheduled_date', scheduled_date)
      .eq('status', 'confirmed')
      .or(`scheduled_time_start.lte.${scheduled_time_end},scheduled_time_end.gte.${scheduled_time_start}`);

    if (conflicts && conflicts.length > 0) {
      return NextResponse.json(
        { error: 'Time slot already booked', conflicts },
        { status: 409 }
      );
    }

    // Create appointment
    const appointmentData: InsertAppointment = {
      business_id,
      call_id,
      customer_name,
      customer_phone,
      customer_email: body.customer_email,
      customer_address,
      customer_suburb,
      service_type,
      service_description: service_description || '',
      urgency: urgency || 'standard',
      scheduled_date,
      scheduled_time_start,
      scheduled_time_end,
      estimated_duration: estimated_duration || 60,
      quoted_price: body.quoted_price,
      status: 'confirmed',
      customer_notes: body.customer_notes,
      internal_notes: body.internal_notes,
    };

    const { data: appointment, error } = await supabase
      .from('appointments')
      .insert(appointmentData)
      .select()
      .single();

    if (error) throw error;

    // TODO: Send SMS confirmation
    // TODO: Update call record with booking_id

    return NextResponse.json(appointment, { status: 201 });
  } catch (error) {
    console.error('Error booking appointment:', error);
    return NextResponse.json(
      { error: 'Failed to book appointment' },
      { status: 500 }
    );
  }
}
