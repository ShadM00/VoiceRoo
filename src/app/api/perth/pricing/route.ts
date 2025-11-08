/**
 * Perth Pricing Zone Calculator API
 * POST /api/perth/pricing
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  calculatePricing,
  calculatePricingByPostcode,
  generatePricingMessage,
  shouldWarnEmergencyPremium,
  getSeasonalDemandInfo,
} from '@/lib/perth/pricing';
import { calculateTravelTime } from '@/lib/perth/travel-times';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      businessLat,
      businessLng,
      businessZone,
      businessPostcode,
      customerLat,
      customerLng,
      customerZone,
      customerPostcode,
      baseHourlyRate,
      urgency = 'standard',
      tradeType = 'electrician',
      includeMessage = true,
    } = body;

    // Validate urgency
    if (!['emergency', 'urgent', 'standard'].includes(urgency)) {
      return NextResponse.json(
        { error: 'Invalid urgency level. Must be: emergency, urgent, or standard' },
        { status: 400 }
      );
    }

    // Validate trade type
    if (!['electrician', 'plumber', 'hvac', 'pool'].includes(tradeType)) {
      return NextResponse.json(
        { error: 'Invalid trade type. Must be: electrician, plumber, hvac, or pool' },
        { status: 400 }
      );
    }

    let pricing;

    // Method 1: Calculate by coordinates
    if (businessLat && businessLng && customerLat && customerLng && businessZone && customerZone) {
      if (!baseHourlyRate) {
        return NextResponse.json(
          { error: 'baseHourlyRate is required' },
          { status: 400 }
        );
      }

      pricing = calculatePricing(
        parseFloat(businessLat),
        parseFloat(businessLng),
        businessZone,
        parseFloat(customerLat),
        parseFloat(customerLng),
        customerZone,
        parseFloat(baseHourlyRate),
        urgency,
        tradeType
      );
    }
    // Method 2: Calculate by postcode
    else if (businessPostcode && customerPostcode && baseHourlyRate) {
      pricing = await calculatePricingByPostcode(
        businessPostcode,
        customerPostcode,
        parseFloat(baseHourlyRate),
        urgency,
        tradeType
      );

      if (!pricing) {
        return NextResponse.json(
          { error: 'Could not find location data for provided postcodes' },
          { status: 404 }
        );
      }
    }
    // Invalid request
    else {
      return NextResponse.json(
        {
          error: 'Must provide either (businessLat, businessLng, businessZone, customerLat, customerLng, customerZone) or (businessPostcode, customerPostcode)',
        },
        { status: 400 }
      );
    }

    // Get seasonal info
    const seasonalInfo = getSeasonalDemandInfo();

    // Check if emergency premium warning needed
    const emergencyWarning = shouldWarnEmergencyPremium(urgency);

    // Build response
    const response: any = {
      pricing,
      seasonalInfo,
    };

    if (includeMessage) {
      response.message = generatePricingMessage(pricing, true);
      response.shortMessage = generatePricingMessage(pricing, false);
    }

    if (emergencyWarning) {
      response.emergencyWarning = `Emergency callout outside business hours. ${urgency === 'emergency' ? '50%' : '25%'} premium applies.`;
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error('Pricing calculation error:', error);
    return NextResponse.json(
      { error: 'Failed to calculate pricing' },
      { status: 500 }
    );
  }
}

/**
 * GET endpoint for quick pricing lookup by postcode
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const businessPostcode = searchParams.get('businessPostcode');
    const customerPostcode = searchParams.get('customerPostcode');
    const baseHourlyRate = searchParams.get('baseHourlyRate');
    const urgency = (searchParams.get('urgency') as 'emergency' | 'urgent' | 'standard') || 'standard';
    const tradeType = (searchParams.get('tradeType') as 'electrician' | 'plumber' | 'hvac' | 'pool') || 'electrician';

    if (!businessPostcode || !customerPostcode || !baseHourlyRate) {
      return NextResponse.json(
        { error: 'Missing required parameters: businessPostcode, customerPostcode, baseHourlyRate' },
        { status: 400 }
      );
    }

    const pricing = await calculatePricingByPostcode(
      businessPostcode,
      customerPostcode,
      parseFloat(baseHourlyRate),
      urgency,
      tradeType
    );

    if (!pricing) {
      return NextResponse.json(
        { error: 'Could not find location data for provided postcodes' },
        { status: 404 }
      );
    }

    const seasonalInfo = getSeasonalDemandInfo();
    const emergencyWarning = shouldWarnEmergencyPremium(urgency);
    const message = generatePricingMessage(pricing, true);

    return NextResponse.json({
      pricing,
      seasonalInfo,
      message,
      emergencyWarning: emergencyWarning
        ? `Emergency callout outside business hours. ${urgency === 'emergency' ? '50%' : '25%'} premium applies.`
        : null,
    });
  } catch (error) {
    console.error('Pricing lookup error:', error);
    return NextResponse.json(
      { error: 'Failed to lookup pricing' },
      { status: 500 }
    );
  }
}
