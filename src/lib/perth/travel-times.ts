/**
 * Perth Travel Time Calculations
 * Estimates travel time between suburbs based on distance and traffic patterns
 */

import { calculateDistance } from '../locations';

export interface TravelTimeResult {
  distanceKm: number;
  estimatedMinutes: number;
  zone: 'inner' | 'middle' | 'outer';
  trafficMultiplier: number;
  route: string;
}

export interface TrafficPattern {
  peakMorning: { start: number; end: number; multiplier: number };
  peakEvening: { start: number; end: number; multiplier: number };
  weekend: { multiplier: number };
}

// Average speeds by zone (km/h)
const ZONE_SPEEDS = {
  inner: 25,      // CBD and close suburbs - slower due to traffic lights
  middle: 40,     // Established suburbs - moderate traffic
  outer: 60,      // Growth areas - faster roads, less congestion
  freeway: 80,    // Freeways and main highways
};

// Perth traffic patterns (24-hour format)
const TRAFFIC_PATTERNS: TrafficPattern = {
  peakMorning: { start: 7, end: 9, multiplier: 1.5 },     // 50% slower
  peakEvening: { start: 16, end: 18, multiplier: 1.5 },   // 50% slower
  weekend: { multiplier: 0.9 },                            // 10% faster
};

// Major freeways and their coverage areas
const FREEWAY_ROUTES = [
  { name: 'Mitchell Freeway', north: true, postcodes: ['6000', '6003', '6018', '6020', '6025', '6027', '6030'] },
  { name: 'Kwinana Freeway', south: true, postcodes: ['6000', '6100', '6107', '6155', '6163', '6164', '6168'] },
  { name: 'Tonkin Highway', east: true, postcodes: ['6056', '6057', '6058', '6076', '6110', '6112'] },
];

/**
 * Calculate travel time between two Perth locations
 */
export function calculateTravelTime(
  fromLat: number,
  fromLng: number,
  fromZone: 'inner' | 'middle' | 'outer',
  toLat: number,
  toLng: number,
  toZone: 'inner' | 'middle' | 'outer',
  currentHour?: number,
  isWeekend?: boolean
): TravelTimeResult {
  // Calculate straight-line distance
  const distanceKm = calculateDistance(fromLat, fromLng, toLat, toLng, 'km');

  // Determine average zone
  const averageZone = getAverageZone(fromZone, toZone);

  // Check if freeway route is available (adds speed for longer distances)
  const usesFreeway = distanceKm > 15 && canUseFreeway(fromZone, toZone);

  // Base speed calculation
  let avgSpeed = usesFreeway
    ? (ZONE_SPEEDS[averageZone] + ZONE_SPEEDS.freeway) / 2
    : ZONE_SPEEDS[averageZone];

  // Apply traffic multiplier
  const trafficMultiplier = getTrafficMultiplier(currentHour, isWeekend);
  const adjustedSpeed = avgSpeed / trafficMultiplier;

  // Calculate time in minutes
  const estimatedMinutes = Math.round((distanceKm / adjustedSpeed) * 60);

  // Determine route description
  const route = usesFreeway
    ? `${Math.round(distanceKm)}km via freeway`
    : `${Math.round(distanceKm)}km via local roads`;

  return {
    distanceKm: Math.round(distanceKm * 10) / 10,
    estimatedMinutes,
    zone: averageZone,
    trafficMultiplier,
    route,
  };
}

/**
 * Get average zone for speed calculation
 */
function getAverageZone(
  zone1: 'inner' | 'middle' | 'outer',
  zone2: 'inner' | 'middle' | 'outer'
): 'inner' | 'middle' | 'outer' {
  const zoneValues = { inner: 1, middle: 2, outer: 3 };
  const avg = (zoneValues[zone1] + zoneValues[zone2]) / 2;

  if (avg <= 1.5) return 'inner';
  if (avg <= 2.5) return 'middle';
  return 'outer';
}

/**
 * Check if freeway route is likely available
 */
function canUseFreeway(
  fromZone: 'inner' | 'middle' | 'outer',
  toZone: 'inner' | 'middle' | 'outer'
): boolean {
  // Freeways are most useful for middle-to-middle or middle-to-outer trips
  return (
    (fromZone === 'middle' || fromZone === 'outer') &&
    (toZone === 'middle' || toZone === 'outer')
  );
}

/**
 * Get traffic multiplier based on time
 */
function getTrafficMultiplier(currentHour?: number, isWeekend?: boolean): number {
  // Weekend traffic
  if (isWeekend) {
    return TRAFFIC_PATTERNS.weekend.multiplier;
  }

  // No hour provided, assume off-peak
  if (currentHour === undefined) {
    return 1.0;
  }

  // Peak morning
  if (
    currentHour >= TRAFFIC_PATTERNS.peakMorning.start &&
    currentHour < TRAFFIC_PATTERNS.peakMorning.end
  ) {
    return TRAFFIC_PATTERNS.peakMorning.multiplier;
  }

  // Peak evening
  if (
    currentHour >= TRAFFIC_PATTERNS.peakEvening.start &&
    currentHour < TRAFFIC_PATTERNS.peakEvening.end
  ) {
    return TRAFFIC_PATTERNS.peakEvening.multiplier;
  }

  // Off-peak
  return 1.0;
}

/**
 * Calculate if location is within service radius
 */
export function isWithinServiceRadius(
  businessLat: number,
  businessLng: number,
  customerLat: number,
  customerLng: number,
  maxDistanceKm: number
): boolean {
  const distance = calculateDistance(
    businessLat,
    businessLng,
    customerLat,
    customerLng,
    'km'
  );

  return distance <= maxDistanceKm;
}

/**
 * Calculate estimated arrival time
 */
export function calculateArrivalTime(
  travelMinutes: number,
  currentTime?: Date
): { time: string; date: string } {
  const now = currentTime || new Date();
  const arrivalTime = new Date(now.getTime() + travelMinutes * 60000);

  const time = arrivalTime.toLocaleTimeString('en-AU', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Australia/Perth',
  });

  const date = arrivalTime.toLocaleDateString('en-AU', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'Australia/Perth',
  });

  return { time, date };
}

/**
 * Generate customer-friendly ETA message
 */
export function generateETAMessage(
  travelTime: TravelTimeResult,
  currentTime?: Date
): string {
  const arrival = calculateArrivalTime(travelTime.estimatedMinutes, currentTime);

  if (travelTime.estimatedMinutes <= 15) {
    return `We can be there in about ${travelTime.estimatedMinutes} minutes`;
  } else if (travelTime.estimatedMinutes <= 30) {
    return `We can be there within half an hour, around ${arrival.time}`;
  } else if (travelTime.estimatedMinutes <= 60) {
    return `We can be there in about ${Math.round(travelTime.estimatedMinutes / 5) * 5} minutes, around ${arrival.time}`;
  } else {
    const hours = Math.floor(travelTime.estimatedMinutes / 60);
    const mins = travelTime.estimatedMinutes % 60;
    return `We can be there in about ${hours} hour${hours > 1 ? 's' : ''}${mins > 0 ? ` ${mins} minutes` : ''}, around ${arrival.time}`;
  }
}

/**
 * Calculate emergency response priority
 */
export function calculateEmergencyPriority(
  travelTime: TravelTimeResult,
  urgency: 'emergency' | 'urgent' | 'standard'
): {
  priority: 'critical' | 'high' | 'medium' | 'low';
  responseTarget: string;
} {
  if (urgency === 'emergency') {
    if (travelTime.estimatedMinutes <= 15) {
      return { priority: 'critical', responseTarget: 'Within 15 minutes' };
    } else if (travelTime.estimatedMinutes <= 30) {
      return { priority: 'high', responseTarget: 'Within 30 minutes' };
    } else {
      return { priority: 'high', responseTarget: 'ASAP (may need contractor)' };
    }
  }

  if (urgency === 'urgent') {
    if (travelTime.estimatedMinutes <= 60) {
      return { priority: 'medium', responseTarget: 'Within 1 hour' };
    } else {
      return { priority: 'medium', responseTarget: 'Same day' };
    }
  }

  return { priority: 'low', responseTarget: 'Next available slot' };
}

/**
 * Get Perth traffic zones (for advanced routing)
 */
export const PERTH_TRAFFIC_ZONES = {
  cbd: {
    name: 'Perth CBD',
    avgSpeed: 20,
    parkingDifficulty: 'high',
  },
  northernSuburbs: {
    name: 'Northern Suburbs',
    avgSpeed: 45,
    parkingDifficulty: 'medium',
  },
  southernSuburbs: {
    name: 'Southern Suburbs',
    avgSpeed: 45,
    parkingDifficulty: 'medium',
  },
  easternSuburbs: {
    name: 'Eastern Suburbs',
    avgSpeed: 50,
    parkingDifficulty: 'low',
  },
  westernSuburbs: {
    name: 'Western Suburbs',
    avgSpeed: 40,
    parkingDifficulty: 'medium',
  },
};
