/**
 * Dynamic Pricing Engine
 *
 * Calculates real-time pricing based on:
 * - Urgency level (emergency/urgent/standard)
 * - Location/zone (inner/middle/outer Perth)
 * - Time of day (business hours/after hours/weekend)
 * - Seasonal demand (peak/off-peak)
 * - Customer loyalty (VIP discounts)
 * - Job complexity
 */

import { Business } from '@/lib/types/database';
import { getPricingZone, getSeasonalMultiplier } from '@/lib/perth/pricing';
import { getCurrentSeasonalContext } from '@/lib/perth/seasonal';

// ============================================================================
// Types
// ============================================================================

export interface PricingFactors {
  baseRate: number; // Hourly rate
  calloutFee: number;
  urgencyMultiplier: number;
  locationMultiplier: number;
  timeMultiplier: number;
  seasonalMultiplier: number;
  loyaltyDiscount: number;
  complexityMultiplier: number;
}

export interface PricingRequest {
  businessId: number;
  serviceType: string;
  suburb: string;
  urgency: 'emergency' | 'urgent' | 'standard';
  estimatedDuration: number; // hours
  scheduledTime?: Date; // When job will be done
  customerPhone?: string; // For loyalty check
  jobComplexity?: 'simple' | 'medium' | 'complex';
}

export interface PricingResult {
  totalPrice: number;
  breakdown: {
    calloutFee: number;
    laborCost: number;
    urgencySurcharge: number;
    locationSurcharge: number;
    timeSurcharge: number;
    seasonalSurcharge: number;
    loyaltyDiscount: number;
    complexitySurcharge: number;
  };
  factors: PricingFactors;
  explanation: string[];
}

// ============================================================================
// Time-Based Multipliers
// ============================================================================

/**
 * Calculate time-of-day multiplier
 */
export function getTimeMultiplier(scheduledTime: Date, business: Business): number {
  const dayOfWeek = scheduledTime.toLocaleString('en-AU', { weekday: 'lowercase' }) as keyof typeof business.business_hours;
  const hour = scheduledTime.getHours();
  const isWeekend = dayOfWeek === 'saturday' || dayOfWeek === 'sunday';

  // Check if within business hours
  const businessHours = business.business_hours[dayOfWeek];

  if (!businessHours) {
    return 1.5; // Weekend/closed day: +50%
  }

  const [openHour] = businessHours.open.split(':').map(Number);
  const [closeHour] = businessHours.close.split(':').map(Number);

  // After hours
  if (hour < openHour || hour >= closeHour) {
    return 1.5; // After hours: +50%
  }

  // Weekend during business hours
  if (isWeekend) {
    return 1.25; // Weekend: +25%
  }

  // Peak hours (early morning or late afternoon)
  if ((hour >= 7 && hour < 9) || (hour >= 16 && hour < 18)) {
    return 1.1; // Peak hours: +10%
  }

  return 1.0; // Standard business hours
}

// ============================================================================
// Loyalty Discounts
// ============================================================================

/**
 * Calculate loyalty discount based on customer history
 */
export async function getLoyaltyDiscount(
  customerPhone?: string,
  businessId?: number
): Promise<number> {
  if (!customerPhone || !businessId) {
    return 0; // No discount
  }

  // In production, check customer history from database
  // For now, return placeholder discounts

  // VIP customers (3+ completed jobs): 10% discount
  // Regular customers (1-2 jobs): 5% discount
  // New customers: No discount

  return 0; // Placeholder - implement with customer profile lookup
}

// ============================================================================
// Complexity Multipliers
// ============================================================================

/**
 * Get job complexity multiplier
 */
export function getComplexityMultiplier(
  complexity: 'simple' | 'medium' | 'complex' = 'medium'
): number {
  const multipliers = {
    simple: 0.9,    // -10%
    medium: 1.0,    // Standard
    complex: 1.3,   // +30%
  };

  return multipliers[complexity];
}

// ============================================================================
// Main Pricing Engine
// ============================================================================

/**
 * Calculate dynamic price based on all factors
 */
export async function calculateDynamicPrice(
  request: PricingRequest,
  business: Business
): Promise<PricingResult> {
  // Base pricing
  const baseRate = business.hourly_rate;
  const calloutFee = business.callout_fee;

  // Urgency multiplier
  const urgencyMultipliers = {
    emergency: business.emergency_multiplier, // Usually 2.0
    urgent: 1.5,
    standard: 1.0,
  };
  const urgencyMultiplier = urgencyMultipliers[request.urgency];

  // Location multiplier (Perth zone-based)
  const pricingZone = await getPricingZone(request.suburb);
  const locationMultiplier = pricingZone.multiplier;

  // Time multiplier
  const scheduledTime = request.scheduledTime || new Date();
  const timeMultiplier = getTimeMultiplier(scheduledTime, business);

  // Seasonal multiplier
  const seasonalContext = getCurrentSeasonalContext();
  const seasonalMultiplier = getSeasonalMultiplier(
    business.trade_type,
    seasonalContext.season
  );

  // Loyalty discount
  const loyaltyDiscount = await getLoyaltyDiscount(
    request.customerPhone,
    request.businessId
  );

  // Complexity multiplier
  const complexityMultiplier = getComplexityMultiplier(request.jobComplexity);

  // Calculate costs
  const laborRate = baseRate * urgencyMultiplier * locationMultiplier *
                    timeMultiplier * seasonalMultiplier * complexityMultiplier;

  const laborCost = laborRate * request.estimatedDuration;

  const urgencySurcharge = baseRate * request.estimatedDuration * (urgencyMultiplier - 1);
  const locationSurcharge = baseRate * request.estimatedDuration * (locationMultiplier - 1);
  const timeSurcharge = baseRate * request.estimatedDuration * (timeMultiplier - 1);
  const seasonalSurcharge = baseRate * request.estimatedDuration * (seasonalMultiplier - 1);
  const complexitySurcharge = baseRate * request.estimatedDuration * (complexityMultiplier - 1);

  const subtotal = calloutFee + laborCost;
  const discountAmount = subtotal * loyaltyDiscount;
  const totalPrice = Math.round(subtotal - discountAmount);

  // Generate explanation
  const explanation: string[] = [];

  explanation.push(`Base rate: $${baseRate}/hr`);
  explanation.push(`Callout fee: $${calloutFee}`);

  if (urgencyMultiplier > 1.0) {
    explanation.push(`${request.urgency.charAt(0).toUpperCase() + request.urgency.slice(1)} surcharge: +${Math.round((urgencyMultiplier - 1) * 100)}%`);
  }

  if (locationMultiplier > 1.0) {
    explanation.push(`${pricingZone.zone.charAt(0).toUpperCase() + pricingZone.zone.slice(1)} zone surcharge: +${Math.round((locationMultiplier - 1) * 100)}%`);
  }

  if (timeMultiplier > 1.0) {
    const timeDesc = scheduledTime.getHours() < 8 || scheduledTime.getHours() >= 17
      ? 'After hours'
      : scheduledTime.toLocaleString('en-AU', { weekday: 'long' }).includes('S')
      ? 'Weekend'
      : 'Peak time';
    explanation.push(`${timeDesc} surcharge: +${Math.round((timeMultiplier - 1) * 100)}%`);
  }

  if (seasonalMultiplier > 1.0) {
    explanation.push(`${seasonalContext.season} demand: +${Math.round((seasonalMultiplier - 1) * 100)}%`);
  }

  if (complexityMultiplier !== 1.0) {
    const change = complexityMultiplier > 1 ? '+' : '';
    explanation.push(`${request.jobComplexity || 'medium'} complexity: ${change}${Math.round((complexityMultiplier - 1) * 100)}%`);
  }

  if (loyaltyDiscount > 0) {
    explanation.push(`Loyalty discount: -${Math.round(loyaltyDiscount * 100)}%`);
  }

  return {
    totalPrice,
    breakdown: {
      calloutFee,
      laborCost: Math.round(laborCost),
      urgencySurcharge: Math.round(urgencySurcharge),
      locationSurcharge: Math.round(locationSurcharge),
      timeSurcharge: Math.round(timeSurcharge),
      seasonalSurcharge: Math.round(seasonalSurcharge),
      loyaltyDiscount: Math.round(discountAmount),
      complexitySurcharge: Math.round(complexitySurcharge),
    },
    factors: {
      baseRate,
      calloutFee,
      urgencyMultiplier,
      locationMultiplier,
      timeMultiplier,
      seasonalMultiplier,
      loyaltyDiscount,
      complexityMultiplier,
    },
    explanation,
  };
}

// ============================================================================
// Price Range Estimation
// ============================================================================

/**
 * Provide price range for uncertain jobs
 */
export async function estimatePriceRange(
  request: Omit<PricingRequest, 'estimatedDuration'> & {
    minDuration: number;
    maxDuration: number;
  },
  business: Business
): Promise<{
  minPrice: number;
  maxPrice: number;
  typicalPrice: number;
  range: string;
}> {
  const minResult = await calculateDynamicPrice(
    { ...request, estimatedDuration: request.minDuration },
    business
  );

  const maxResult = await calculateDynamicPrice(
    { ...request, estimatedDuration: request.maxDuration },
    business
  );

  const avgDuration = (request.minDuration + request.maxDuration) / 2;
  const typicalResult = await calculateDynamicPrice(
    { ...request, estimatedDuration: avgDuration },
    business
  );

  return {
    minPrice: minResult.totalPrice,
    maxPrice: maxResult.totalPrice,
    typicalPrice: typicalResult.totalPrice,
    range: `$${minResult.totalPrice} - $${maxResult.totalPrice}`,
  };
}

// ============================================================================
// Price Comparison
// ============================================================================

/**
 * Compare current price with standard rate (for transparency)
 */
export async function comparePriceToStandard(
  request: PricingRequest,
  business: Business
): Promise<{
  currentPrice: number;
  standardPrice: number;
  difference: number;
  percentDifference: number;
  message: string;
}> {
  // Calculate current price with all factors
  const current = await calculateDynamicPrice(request, business);

  // Calculate standard price (no multipliers except urgency)
  const standardRequest: PricingRequest = {
    ...request,
    urgency: 'standard',
    scheduledTime: undefined,
    jobComplexity: 'medium',
  };

  const standard = await calculateDynamicPrice(standardRequest, business);

  const difference = current.totalPrice - standard.totalPrice;
  const percentDifference = (difference / standard.totalPrice) * 100;

  let message = '';
  if (difference > 0) {
    message = `This quote is ${Math.round(percentDifference)}% higher than standard rate due to ${request.urgency} priority${request.scheduledTime ? ' and timing' : ''}`;
  } else if (difference < 0) {
    message = `You're saving ${Math.round(Math.abs(percentDifference))}% with current conditions`;
  } else {
    message = 'This is our standard rate';
  }

  return {
    currentPrice: current.totalPrice,
    standardPrice: standard.totalPrice,
    difference,
    percentDifference,
    message,
  };
}
