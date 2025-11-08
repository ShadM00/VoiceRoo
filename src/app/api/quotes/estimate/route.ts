/**
 * Quote Estimation API
 * POST /api/quotes/estimate
 *
 * Provides intelligent quote estimates based on:
 * - Service type and description
 * - Location and travel distance
 * - Urgency and timing
 * - Historical job data
 * - Seasonal factors
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { calculateDynamicPrice, estimatePriceRange } from '@/lib/pricing/dynamic';
import { calculateTravelTime } from '@/lib/perth/travel-time';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      businessId,
      serviceType,
      serviceDescription,
      suburb,
      urgency,
      scheduledTime,
      customerPhone,
    } = body;

    // Validate required fields
    if (!businessId || !serviceType || !suburb) {
      return NextResponse.json(
        { error: 'Missing required fields: businessId, serviceType, suburb' },
        { status: 400 }
      );
    }

    const supabase = createServerSupabaseClient();

    // Get business details
    const { data: business, error: businessError } = await supabase
      .from('businesses')
      .select('*')
      .eq('id', businessId)
      .single();

    if (businessError || !business) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      );
    }

    // Estimate job duration based on service type and description
    const durationEstimate = estimateJobDuration(serviceType, serviceDescription);

    // Calculate travel time
    const travelTime = await calculateTravelTime(business.base_suburb, suburb);

    // Get price range (min/typical/max scenarios)
    const priceRange = await estimatePriceRange(
      {
        businessId,
        serviceType,
        suburb,
        urgency: urgency || 'standard',
        scheduledTime: scheduledTime ? new Date(scheduledTime) : undefined,
        customerPhone,
        minDuration: durationEstimate.min,
        maxDuration: durationEstimate.max,
      },
      business
    );

    // Calculate typical price with full breakdown
    const detailedQuote = await calculateDynamicPrice(
      {
        businessId,
        serviceType,
        suburb,
        urgency: urgency || 'standard',
        estimatedDuration: durationEstimate.typical,
        scheduledTime: scheduledTime ? new Date(scheduledTime) : undefined,
        customerPhone,
        jobComplexity: durationEstimate.complexity,
      },
      business
    );

    // Get historical pricing data for similar jobs
    const historicalData = await getHistoricalPricing(
      businessId,
      serviceType,
      suburb
    );

    return NextResponse.json({
      success: true,
      quote: {
        priceRange: {
          min: priceRange.minPrice,
          typical: priceRange.typicalPrice,
          max: priceRange.maxPrice,
          display: priceRange.range,
        },
        detailedBreakdown: detailedQuote.breakdown,
        durationEstimate: {
          min: durationEstimate.min,
          typical: durationEstimate.typical,
          max: durationEstimate.max,
          unit: 'hours',
        },
        travelTime: {
          minutes: travelTime.estimatedMinutes,
          distance: travelTime.distance,
        },
        factors: detailedQuote.factors,
        explanation: detailedQuote.explanation,
        historical: historicalData,
        validUntil: getQuoteExpiry(),
      },
    });
  } catch (error: any) {
    console.error('Error generating quote:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// ============================================================================
// Job Duration Estimation
// ============================================================================

/**
 * Estimate job duration based on service type and description
 */
function estimateJobDuration(
  serviceType: string,
  description?: string
): {
  min: number;
  typical: number;
  max: number;
  complexity: 'simple' | 'medium' | 'complex';
} {
  // Service type base durations (hours)
  const baseDurations: Record<string, { min: number; typical: number; max: number; complexity: 'simple' | 'medium' | 'complex' }> = {
    // Electrical
    'power outage': { min: 0.5, typical: 1, max: 2, complexity: 'medium' },
    'light installation': { min: 0.5, typical: 1, max: 1.5, complexity: 'simple' },
    'switchboard upgrade': { min: 2, typical: 4, max: 6, complexity: 'complex' },
    'electrical repair': { min: 1, typical: 2, max: 4, complexity: 'medium' },

    // Plumbing
    'leak repair': { min: 0.5, typical: 1, max: 2, complexity: 'medium' },
    'hot water system': { min: 2, typical: 3, max: 5, complexity: 'complex' },
    'blocked drain': { min: 1, typical: 1.5, max: 3, complexity: 'medium' },
    'tap installation': { min: 0.5, typical: 1, max: 1.5, complexity: 'simple' },

    // HVAC
    'air conditioning service': { min: 1, typical: 1.5, max: 2, complexity: 'medium' },
    'ac installation': { min: 3, typical: 5, max: 8, complexity: 'complex' },
    'ac repair': { min: 1, typical: 2, max: 4, complexity: 'medium' },

    // Pool
    'pool cleaning': { min: 1, typical: 1.5, max: 2, complexity: 'simple' },
    'pool pump repair': { min: 1, typical: 2, max: 3, complexity: 'medium' },
    'pool equipment': { min: 2, typical: 3, max: 5, complexity: 'complex' },

    // Default
    'default': { min: 1, typical: 2, max: 4, complexity: 'medium' },
  };

  // Find matching service type
  const lowerServiceType = serviceType.toLowerCase();
  const matchedService = Object.keys(baseDurations).find((key) =>
    lowerServiceType.includes(key) || (description && description.toLowerCase().includes(key))
  );

  if (matchedService) {
    return baseDurations[matchedService];
  }

  // Analyze description for complexity indicators
  if (description) {
    const lowerDesc = description.toLowerCase();

    if (
      lowerDesc.includes('install') ||
      lowerDesc.includes('replace') ||
      lowerDesc.includes('upgrade')
    ) {
      return { min: 2, typical: 3, max: 5, complexity: 'complex' };
    }

    if (lowerDesc.includes('emergency') || lowerDesc.includes('urgent')) {
      return { min: 0.5, typical: 1, max: 2, complexity: 'medium' };
    }
  }

  return baseDurations.default;
}

// ============================================================================
// Historical Pricing
// ============================================================================

/**
 * Get historical pricing data for similar jobs
 */
async function getHistoricalPricing(
  businessId: number,
  serviceType: string,
  suburb: string
): Promise<{
  averagePrice: number;
  jobCount: number;
  priceRange: { min: number; max: number };
} | null> {
  const supabase = createServerSupabaseClient();

  // Query completed appointments with similar service type
  const { data: appointments } = await supabase
    .from('appointments')
    .select('final_price, quoted_price')
    .eq('business_id', businessId)
    .eq('status', 'completed')
    .ilike('service_type', `%${serviceType}%`)
    .not('final_price', 'is', null)
    .limit(50);

  if (!appointments || appointments.length === 0) {
    return null;
  }

  const prices = appointments.map((apt) => apt.final_price || apt.quoted_price || 0);

  const averagePrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  return {
    averagePrice: Math.round(averagePrice),
    jobCount: appointments.length,
    priceRange: {
      min: minPrice,
      max: maxPrice,
    },
  };
}

// ============================================================================
// Quote Expiry
// ============================================================================

/**
 * Get quote expiry date (7 days from now)
 */
function getQuoteExpiry(): string {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 7);
  return expiry.toISOString();
}
