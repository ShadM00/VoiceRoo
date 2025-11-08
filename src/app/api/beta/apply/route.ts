import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { InsertBetaApplication } from '@/lib/types/database';

/**
 * Submit a beta program application
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = await createClient();

    // Validate required fields
    const {
      business_name,
      contact_name,
      email,
      phone,
      trade_type,
      current_call_volume,
      employees_count,
      service_area,
    } = body;

    if (!business_name || !contact_name || !email || !phone ||
        !trade_type || !current_call_volume || !employees_count || !service_area) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if email already applied
    const { data: existing } = await supabase
      .from('beta_applications')
      .select('id')
      .eq('email', email)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: 'Email already applied for beta program' },
        { status: 409 }
      );
    }

    const applicationData: InsertBetaApplication = {
      business_name,
      contact_name,
      email,
      phone,
      trade_type,
      current_call_volume,
      employees_count,
      service_area,
      missed_calls_per_week: body.missed_calls_per_week,
      current_phone_solution: body.current_phone_solution,
      pain_points: body.pain_points,
      status: 'pending',
    };

    const { data: application, error } = await supabase
      .from('beta_applications')
      .insert(applicationData)
      .select()
      .single();

    if (error) throw error;

    // TODO: Send confirmation email
    // TODO: Notify admin team

    return NextResponse.json(
      {
        success: true,
        message: 'Beta application submitted successfully',
        application,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error submitting beta application:', error);
    return NextResponse.json(
      { error: 'Failed to submit beta application' },
      { status: 500 }
    );
  }
}
