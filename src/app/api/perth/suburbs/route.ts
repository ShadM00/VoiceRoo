import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * Get all Perth suburbs or filter by query parameters
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const zone = searchParams.get('zone');
    const priority = searchParams.get('priority');
    const postcode = searchParams.get('postcode');

    const supabase = await createClient();
    let query = supabase
      .from('locations')
      .select('*')
      .eq('city', 'Perth');

    // Apply filters
    if (zone) {
      query = query.eq('zone', zone);
    }
    if (priority === 'true') {
      query = query.eq('is_priority', true);
    }
    if (postcode) {
      query = query.eq('postcode', postcode);
    }

    // Order by priority and name
    query = query.order('is_priority', { ascending: false }).order('name');

    const { data: suburbs, error } = await query;

    if (error) throw error;

    return NextResponse.json(suburbs || []);
  } catch (error) {
    console.error('Error fetching suburbs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch suburbs' },
      { status: 500 }
    );
  }
}
