/**
 * Perth Intelligence API
 * Comprehensive Perth-specific data for AI conversation
 * POST /api/perth/intelligence
 */

import { NextRequest, NextResponse } from 'next/server';
import { calculateTravelTime, generateETAMessage } from '@/lib/perth/travel-times';
import { calculatePricing, generatePricingMessage } from '@/lib/perth/pricing';
import { getCurrentSeasonalContext, getSeasonalPriorities, getSeasonalGreeting } from '@/lib/perth/seasonal';
import { calculateEmergencyDispatch, generateEmergencyMessage } from '@/lib/perth/emergency';
import { getTimeBasedGreeting, detectPerthSlang, normalizeLocation } from '@/lib/perth/terminology';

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
      customerLocation,
      customerMessage,
      baseHourlyRate,
      tradeType = 'electrician',
      urgency = 'standard',
    } = body;

    // Validate required fields
    if (!businessLat || !businessLng || !businessZone || !customerLat || !customerLng || !customerZone) {
      return NextResponse.json(
        { error: 'Missing required location fields' },
        { status: 400 }
      );
    }

    // Get current time info
    const now = new Date();
    const currentHour = now.getHours();
    const isWeekend = now.getDay() === 0 || now.getDay() === 6;

    // 1. Calculate travel time
    const travelTime = calculateTravelTime(
      parseFloat(businessLat),
      parseFloat(businessLng),
      businessZone,
      parseFloat(customerLat),
      parseFloat(customerLng),
      customerZone,
      currentHour,
      isWeekend
    );

    // 2. Calculate pricing
    let pricing = null;
    let pricingMessage = null;
    if (baseHourlyRate) {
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
      pricingMessage = generatePricingMessage(pricing, true);
    }

    // 3. Get seasonal context
    const seasonalContext = getCurrentSeasonalContext();
    const seasonalPriorities = getSeasonalPriorities(tradeType);
    const seasonalGreeting = getSeasonalGreeting(seasonalContext);

    // 4. Emergency dispatch info (if urgent/emergency)
    let emergencyInfo = null;
    if (urgency === 'emergency' || urgency === 'urgent') {
      const dispatch = calculateEmergencyDispatch(
        parseFloat(businessLat),
        parseFloat(businessLng),
        businessZone,
        parseFloat(customerLat),
        parseFloat(customerLng),
        customerZone,
        urgency
      );
      emergencyInfo = {
        dispatch,
        message: generateEmergencyMessage(dispatch),
      };
    }

    // 5. Detect Perth slang in customer message
    let slangInfo = null;
    if (customerMessage) {
      slangInfo = detectPerthSlang(customerMessage);
    }

    // 6. Normalize location if provided
    let normalizedLocation = null;
    if (customerLocation) {
      normalizedLocation = normalizeLocation(customerLocation);
    }

    // 7. Generate contextual greeting
    const timeGreeting = getTimeBasedGreeting();

    // 8. Build ETA message
    const etaMessage = generateETAMessage(travelTime);

    // 9. Combine all intelligence
    const response = {
      // Travel & Location
      travel: {
        travelTime,
        etaMessage,
        normalizedLocation,
      },

      // Pricing
      pricing: pricing ? {
        details: pricing,
        message: pricingMessage,
      } : null,

      // Seasonal Context
      seasonal: {
        context: seasonalContext,
        priorities: seasonalPriorities,
        greeting: seasonalGreeting,
      },

      // Emergency Info
      emergency: emergencyInfo,

      // Language & Tone
      language: {
        timeGreeting,
        slangDetected: slangInfo,
        useCasualTone: slangInfo?.hasSlang || false,
      },

      // Recommendations for AI
      recommendations: {
        urgencyLevel: urgency,
        responseStyle: slangInfo?.hasSlang ? 'casual' : 'professional',
        useSeasonalContext: seasonalContext.demandLevel === 'peak' || seasonalContext.demandLevel === 'high',
        mentionTraffic: travelTime.trafficMultiplier > 1.2,
        offerAlternatives: emergencyInfo?.dispatch.requiresContractor || false,
      },

      // Current context
      context: {
        hour: currentHour,
        isWeekend,
        season: seasonalContext.season,
        temperature: seasonalContext.temperature,
        demandLevel: seasonalContext.demandLevel,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Perth intelligence error:', error);
    return NextResponse.json(
      { error: 'Failed to generate Perth intelligence' },
      { status: 500 }
    );
  }
}
