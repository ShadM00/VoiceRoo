/**
 * Perth Pricing Zone Calculator
 * Calculates pricing modifiers based on location, seasonality, and demand
 */

import { calculateTravelTime, TravelTimeResult } from './travel-times';
import { getLocationByPostcode } from '../locations';

export interface PricingCalculation {
  baseRate: number;
  zoneMultiplier: number;
  seasonalMultiplier: number;
  urgencyMultiplier: number;
  travelFee: number;
  totalHourlyRate: number;
  estimatedQuote?: {
    minPrice: number;
    maxPrice: number;
    calloutFee: number;
    travelTime: string;
  };
}

export interface SeasonalDemand {
  month: number;
  multiplier: number;
  reason: string;
}

// Zone-based pricing multipliers
export const ZONE_MULTIPLIERS = {
  inner: 1.0,    // CBD and close suburbs - standard rate
  middle: 1.15,  // Established suburbs - 15% increase for travel
  outer: 1.25,   // Growth areas - 25% increase for distance
};

// Seasonal demand patterns for Perth
export const PERTH_SEASONAL_DEMAND: SeasonalDemand[] = [
  { month: 1, multiplier: 1.15, reason: 'Peak summer - high AC/pool demand' },
  { month: 2, multiplier: 1.15, reason: 'Peak summer - high AC/pool demand' },
  { month: 3, multiplier: 1.05, reason: 'Late summer - moderate demand' },
  { month: 4, multiplier: 1.0, reason: 'Autumn - standard demand' },
  { month: 5, multiplier: 1.0, reason: 'Autumn - standard demand' },
  { month: 6, multiplier: 1.1, reason: 'Winter - heating/electrical demand' },
  { month: 7, multiplier: 1.1, reason: 'Winter - heating/electrical demand' },
  { month: 8, multiplier: 1.0, reason: 'Late winter - standard demand' },
  { month: 9, multiplier: 1.0, reason: 'Spring - standard demand' },
  { month: 10, multiplier: 1.05, reason: 'Pre-summer - pool season starts' },
  { month: 11, multiplier: 1.1, reason: 'Early summer - AC servicing peak' },
  { month: 12, multiplier: 1.2, reason: 'Peak holiday season - premium rates' },
];

// Urgency multipliers
export const URGENCY_MULTIPLIERS = {
  emergency: 1.5,   // 50% premium for emergency callouts
  urgent: 1.25,     // 25% premium for same-day urgent work
  standard: 1.0,    // Standard rate
};

// Trade-specific callout fees (Perth average)
export const CALLOUT_FEES = {
  electrician: 95,
  plumber: 110,
  hvac: 120,
  pool: 85,
};

/**
 * Calculate comprehensive pricing for a job
 */
export function calculatePricing(
  businessLat: number,
  businessLng: number,
  businessZone: 'inner' | 'middle' | 'outer',
  customerLat: number,
  customerLng: number,
  customerZone: 'inner' | 'middle' | 'outer',
  baseHourlyRate: number,
  urgency: 'emergency' | 'urgent' | 'standard' = 'standard',
  tradeType: 'electrician' | 'plumber' | 'hvac' | 'pool' = 'electrician',
  currentDate?: Date
): PricingCalculation {
  const now = currentDate || new Date();
  const currentMonth = now.getMonth() + 1; // 1-12
  const currentHour = now.getHours();
  const isWeekend = now.getDay() === 0 || now.getDay() === 6;

  // Get travel time information
  const travelTime = calculateTravelTime(
    businessLat,
    businessLng,
    businessZone,
    customerLat,
    customerLng,
    customerZone,
    currentHour,
    isWeekend
  );

  // Calculate zone multiplier
  const zoneMultiplier = ZONE_MULTIPLIERS[customerZone];

  // Calculate seasonal multiplier
  const seasonalData = PERTH_SEASONAL_DEMAND.find(s => s.month === currentMonth);
  const seasonalMultiplier = seasonalData?.multiplier || 1.0;

  // Calculate urgency multiplier
  const urgencyMultiplier = URGENCY_MULTIPLIERS[urgency];

  // Calculate travel fee (based on distance and zone)
  const travelFee = calculateTravelFee(travelTime.distanceKm, customerZone);

  // Calculate total hourly rate
  const totalHourlyRate = Math.round(
    baseHourlyRate * zoneMultiplier * seasonalMultiplier * urgencyMultiplier
  );

  // Get callout fee for trade type
  const calloutFee = CALLOUT_FEES[tradeType];

  return {
    baseRate: baseHourlyRate,
    zoneMultiplier,
    seasonalMultiplier,
    urgencyMultiplier,
    travelFee,
    totalHourlyRate,
    estimatedQuote: {
      minPrice: calloutFee + travelFee,
      maxPrice: calloutFee + travelFee + totalHourlyRate * 2, // Assume 1-2 hour job
      calloutFee,
      travelTime: `${travelTime.estimatedMinutes} minutes`,
    },
  };
}

/**
 * Calculate travel fee based on distance and zone
 */
function calculateTravelFee(distanceKm: number, zone: 'inner' | 'middle' | 'outer'): number {
  // Base travel fee calculation
  // Inner: $0.50/km, Middle: $0.75/km, Outer: $1.00/km
  const ratePerKm = {
    inner: 0.5,
    middle: 0.75,
    outer: 1.0,
  };

  const baseFee = distanceKm * ratePerKm[zone];

  // Minimum travel fee
  const minFee = 15;

  return Math.max(Math.round(baseFee), minFee);
}

/**
 * Calculate pricing for a quote based on postcode
 */
export async function calculatePricingByPostcode(
  businessPostcode: string,
  customerPostcode: string,
  baseHourlyRate: number,
  urgency: 'emergency' | 'urgent' | 'standard' = 'standard',
  tradeType: 'electrician' | 'plumber' | 'hvac' | 'pool' = 'electrician',
  currentDate?: Date
): Promise<PricingCalculation | null> {
  // Get location data from database
  const businessLocation = await getLocationByPostcode(businessPostcode, 'Perth');
  const customerLocation = await getLocationByPostcode(customerPostcode, 'Perth');

  if (!businessLocation || !customerLocation) {
    return null;
  }

  return calculatePricing(
    businessLocation.lat,
    businessLocation.lng,
    businessLocation.zone,
    customerLocation.lat,
    customerLocation.lng,
    customerLocation.zone,
    baseHourlyRate,
    urgency,
    tradeType,
    currentDate
  );
}

/**
 * Generate pricing message for customer
 */
export function generatePricingMessage(pricing: PricingCalculation, includeRange = true): string {
  const { estimatedQuote } = pricing;

  if (!estimatedQuote) {
    return `Our standard rate is $${pricing.totalHourlyRate}/hour`;
  }

  if (includeRange) {
    return `The callout fee is $${estimatedQuote.calloutFee}, and for this job we're looking at around $${estimatedQuote.minPrice}-$${estimatedQuote.maxPrice} depending on what's needed. That includes travel time of about ${estimatedQuote.travelTime}.`;
  }

  return `The callout fee is $${estimatedQuote.calloutFee}, and our rate for your area is $${pricing.totalHourlyRate}/hour.`;
}

/**
 * Check if price quote should include emergency premium warning
 */
export function shouldWarnEmergencyPremium(
  urgency: 'emergency' | 'urgent' | 'standard',
  currentHour?: number
): boolean {
  if (urgency !== 'emergency') return false;

  const hour = currentHour || new Date().getHours();

  // Warn if emergency callout outside business hours
  return hour < 7 || hour >= 18;
}

/**
 * Get seasonal demand explanation for current month
 */
export function getSeasonalDemandInfo(month?: number): SeasonalDemand {
  const currentMonth = month || new Date().getMonth() + 1;
  return PERTH_SEASONAL_DEMAND.find(s => s.month === currentMonth) || {
    month: currentMonth,
    multiplier: 1.0,
    reason: 'Standard demand',
  };
}

/**
 * Calculate revenue potential for a service area
 */
export function calculateServiceAreaRevenue(
  suburbs: Array<{ name: string; zone: 'inner' | 'middle' | 'outer'; population: number }>,
  avgJobsPerWeek: number,
  avgHourlyRate: number
): {
  weeklyRevenue: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  innerZoneJobs: number;
  middleZoneJobs: number;
  outerZoneJobs: number;
} {
  // Estimate job distribution based on population density
  const totalPopulation = suburbs.reduce((sum, s) => sum + s.population, 0);

  let innerJobs = 0;
  let middleJobs = 0;
  let outerJobs = 0;

  suburbs.forEach(suburb => {
    const jobShare = (suburb.population / totalPopulation) * avgJobsPerWeek;
    if (suburb.zone === 'inner') innerJobs += jobShare;
    else if (suburb.zone === 'middle') middleJobs += jobShare;
    else outerJobs += jobShare;
  });

  // Calculate revenue with zone multipliers (average 2 hours per job)
  const avgJobHours = 2;
  const weeklyRevenue = Math.round(
    innerJobs * avgHourlyRate * ZONE_MULTIPLIERS.inner * avgJobHours +
    middleJobs * avgHourlyRate * ZONE_MULTIPLIERS.middle * avgJobHours +
    outerJobs * avgHourlyRate * ZONE_MULTIPLIERS.outer * avgJobHours
  );

  return {
    weeklyRevenue,
    monthlyRevenue: weeklyRevenue * 4,
    yearlyRevenue: weeklyRevenue * 52,
    innerZoneJobs: Math.round(innerJobs),
    middleZoneJobs: Math.round(middleJobs),
    outerZoneJobs: Math.round(outerJobs),
  };
}
