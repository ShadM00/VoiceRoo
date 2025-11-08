/**
 * List Appointments API
 * GET /api/appointments/list?businessId=1&date=2025-01-10&status=confirmed
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');
    const date = searchParams.get('date'); // YYYY-MM-DD
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '50');

    if (!businessId) {
      return NextResponse.json(
        { error: 'businessId is required' },
        { status: 400 }
      );
    }

    const supabase = createServerSupabaseClient();

    let query = supabase
      .from('appointments')
      .select('*')
      .eq('business_id', parseInt(businessId))
      .order('scheduled_date', { ascending: true })
      .order('scheduled_time_start', { ascending: true })
      .limit(limit);

    // Add filters
    if (date) {
      query = query.eq('scheduled_date', date);
    }

    if (status) {
      query = query.eq('status', status);
    }

    const { data: appointments, error } = await query;

    if (error) {
      console.error('Error fetching appointments:', error);
      return NextResponse.json(
        { error: 'Failed to fetch appointments' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      appointments: appointments || [],
      count: appointments?.length || 0
    });
  } catch (error: any) {
    console.error('Error in appointments list API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
