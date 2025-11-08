/**
 * Perth Emergency Service Area Mapping
 * Intelligent dispatch and coverage optimization for emergency callouts
 */

import { calculateTravelTime, calculateEmergencyPriority } from './travel-times';
import { calculateDistance } from '../locations';

export interface EmergencyZone {
  id: string;
  name: string;
  suburbs: string[];
  postcodes: string[];
  centerLat: number;
  centerLng: number;
  radiusKm: number;
  priority: number; // 1-5, 1 = highest priority coverage
}

export interface EmergencyDispatch {
  canService: boolean;
  responseTime: number; // minutes
  priority: 'critical' | 'high' | 'medium' | 'low';
  responseTarget: string;
  requiresContractor: boolean;
  alternativeOptions?: string[];
  routeInfo: {
    distance: number;
    estimatedTime: number;
    zone: string;
    trafficImpact: string;
  };
}

export interface ServiceCoverage {
  totalSuburbs: number;
  within15min: number;
  within30min: number;
  within45min: number;
  beyond45min: number;
  coverageScore: number; // 0-100
  gaps: string[]; // Suburbs with poor coverage
}

// Perth emergency service zones (prioritized by population and demand)
export const PERTH_EMERGENCY_ZONES: EmergencyZone[] = [
  {
    id: 'zone-1-cbd',
    name: 'Perth CBD & Inner City',
    suburbs: [
      'Perth',
      'Northbridge',
      'West Perth',
      'East Perth',
      'Highgate',
      'Mount Lawley',
      'North Perth',
    ],
    postcodes: ['6000', '6003', '6004', '6005', '6006', '6050'],
    centerLat: -31.9505,
    centerLng: 115.8605,
    radiusKm: 5,
    priority: 1,
  },
  {
    id: 'zone-2-northern-corridor',
    name: 'Northern Corridor',
    suburbs: [
      'Joondalup',
      'Wanneroo',
      'Clarkson',
      'Alkimos',
      'Mindarie',
      'Quinns Rocks',
      'Butler',
      'Merriwa',
    ],
    postcodes: ['6027', '6028', '6030', '6065', '6038'],
    centerLat: -31.7452,
    centerLng: 115.7642,
    radiusKm: 15,
    priority: 2,
  },
  {
    id: 'zone-3-southern-corridor',
    name: 'Southern Corridor',
    suburbs: [
      'Rockingham',
      'Mandurah',
      'Baldivis',
      'Kwinana',
      'Warnbro',
      'Safety Bay',
      'Secret Harbour',
    ],
    postcodes: ['6168', '6169', '6171', '6172', '6173', '6210'],
    centerLat: -32.2685,
    centerLng: 115.7241,
    radiusKm: 18,
    priority: 2,
  },
  {
    id: 'zone-4-eastern-hills',
    name: 'Eastern Hills & Foothills',
    suburbs: [
      'Midland',
      'Ellenbrook',
      'Kalamunda',
      'Forrestfield',
      'High Wycombe',
      'Swan View',
      'Mundaring',
    ],
    postcodes: ['6056', '6057', '6058', '6076', '6073', '6071'],
    centerLat: -31.8931,
    centerLng: 116.0106,
    radiusKm: 12,
    priority: 3,
  },
  {
    id: 'zone-5-western-suburbs',
    name: 'Western Suburbs & Coast',
    suburbs: [
      'Scarborough',
      'Cottesloe',
      'Claremont',
      'Nedlands',
      'Subiaco',
      'Floreat',
      'City Beach',
    ],
    postcodes: ['6009', '6010', '6011', '6014', '6018', '6019', '6907'],
    centerLat: -31.9167,
    centerLng: 115.7667,
    radiusKm: 8,
    priority: 3,
  },
  {
    id: 'zone-6-southeast',
    name: 'South-Eastern Suburbs',
    suburbs: [
      'Canning Vale',
      'Thornlie',
      'Maddington',
      'Gosnells',
      'Southern River',
      'Huntingdale',
    ],
    postcodes: ['6107', '6108', '6109', '6110', '6112'],
    centerLat: -32.0500,
    centerLng: 115.9167,
    radiusKm: 10,
    priority: 4,
  },
  {
    id: 'zone-7-outer-north',
    name: 'Outer Northern Suburbs',
    suburbs: ['Yanchep', 'Two Rocks', 'Carabooda', 'Nowergup', 'Eglinton'],
    postcodes: ['6035', '6037', 'e6038'],
    centerLat: -31.5456,
    centerLng: 115.6328,
    radiusKm: 12,
    priority: 5,
  },
  {
    id: 'zone-8-outer-south',
    name: 'Outer Southern Suburbs',
    suburbs: [
      'Pinjarra',
      'Waroona',
      'Serpentine',
      'Jarrahdale',
      'Byford',
      'Armadale',
    ],
    postcodes: ['6208', '6211', '6125', '6122', '6112'],
    centerLat: -32.6289,
    centerLng: 115.8739,
    radiusKm: 20,
    priority: 5,
  },
];

/**
 * Calculate emergency dispatch feasibility and timing
 */
export function calculateEmergencyDispatch(
  businessLat: number,
  businessLng: number,
  businessZone: 'inner' | 'middle' | 'outer',
  customerLat: number,
  customerLng: number,
  customerZone: 'inner' | 'middle' | 'outer',
  urgency: 'emergency' | 'urgent' | 'standard',
  maxResponseMinutes: number = 60
): EmergencyDispatch {
  const currentHour = new Date().getHours();
  const isWeekend = new Date().getDay() === 0 || new Date().getDay() === 6;

  // Calculate travel time with current traffic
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

  // Get emergency priority
  const priorityInfo = calculateEmergencyPriority(travelTime, urgency);

  // Determine if can service within acceptable timeframe
  const canService = travelTime.estimatedMinutes <= maxResponseMinutes;

  // Check if contractor needed (too far or too busy)
  const requiresContractor =
    !canService ||
    (urgency === 'emergency' && travelTime.estimatedMinutes > 30);

  // Build alternative options if needed
  const alternativeOptions: string[] = [];
  if (requiresContractor) {
    alternativeOptions.push('Partner contractor in customer area');
    alternativeOptions.push('Escalate to emergency service network');
  }
  if (urgency === 'emergency' && travelTime.estimatedMinutes > 15) {
    alternativeOptions.push('Dispatch nearest available technician');
  }

  // Determine traffic impact message
  const trafficImpact =
    travelTime.trafficMultiplier > 1.2
      ? 'Heavy traffic - delays expected'
      : travelTime.trafficMultiplier > 1.0
      ? 'Moderate traffic conditions'
      : 'Clear traffic conditions';

  return {
    canService,
    responseTime: travelTime.estimatedMinutes,
    priority: priorityInfo.priority,
    responseTarget: priorityInfo.responseTarget,
    requiresContractor,
    alternativeOptions: alternativeOptions.length > 0 ? alternativeOptions : undefined,
    routeInfo: {
      distance: travelTime.distanceKm,
      estimatedTime: travelTime.estimatedMinutes,
      zone: travelTime.zone,
      trafficImpact,
    },
  };
}

/**
 * Find best emergency zone for a location
 */
export function findEmergencyZone(
  lat: number,
  lng: number,
  postcode?: string
): EmergencyZone | null {
  // First try postcode match
  if (postcode) {
    const postcodeMatch = PERTH_EMERGENCY_ZONES.find(zone =>
      zone.postcodes.includes(postcode)
    );
    if (postcodeMatch) return postcodeMatch;
  }

  // Find closest zone by distance
  let closestZone: EmergencyZone | null = null;
  let closestDistance = Infinity;

  for (const zone of PERTH_EMERGENCY_ZONES) {
    const distance = calculateDistance(lat, lng, zone.centerLat, zone.centerLng, 'km');

    if (distance < closestDistance && distance <= zone.radiusKm) {
      closestDistance = distance;
      closestZone = zone;
    }
  }

  return closestZone;
}

/**
 * Calculate service coverage for a business location
 */
export function calculateServiceCoverage(
  businessLat: number,
  businessLng: number,
  businessZone: 'inner' | 'middle' | 'outer',
  suburbs: Array<{
    name: string;
    lat: number;
    lng: number;
    zone: 'inner' | 'middle' | 'outer';
  }>
): ServiceCoverage {
  let within15min = 0;
  let within30min = 0;
  let within45min = 0;
  let beyond45min = 0;
  const gaps: string[] = [];

  const currentHour = new Date().getHours();
  const isWeekend = new Date().getDay() === 0 || new Date().getDay() === 6;

  for (const suburb of suburbs) {
    const travelTime = calculateTravelTime(
      businessLat,
      businessLng,
      businessZone,
      suburb.lat,
      suburb.lng,
      suburb.zone,
      currentHour,
      isWeekend
    );

    if (travelTime.estimatedMinutes <= 15) {
      within15min++;
    } else if (travelTime.estimatedMinutes <= 30) {
      within30min++;
    } else if (travelTime.estimatedMinutes <= 45) {
      within45min++;
    } else {
      beyond45min++;
      gaps.push(suburb.name);
    }
  }

  const totalSuburbs = suburbs.length;

  // Calculate coverage score (weighted)
  const coverageScore = Math.round(
    ((within15min * 1.0 + within30min * 0.7 + within45min * 0.4) / totalSuburbs) * 100
  );

  return {
    totalSuburbs,
    within15min,
    within30min,
    within45min,
    beyond45min,
    coverageScore,
    gaps,
  };
}

/**
 * Get emergency response recommendations
 */
export function getEmergencyRecommendations(
  dispatch: EmergencyDispatch,
  urgency: 'emergency' | 'urgent' | 'standard'
): string[] {
  const recommendations: string[] = [];

  if (dispatch.priority === 'critical') {
    recommendations.push('Immediate dispatch required');
    recommendations.push('Clear all non-critical jobs');
    recommendations.push('Notify customer of emergency response');
  }

  if (dispatch.requiresContractor) {
    recommendations.push('Contact partner contractor immediately');
    recommendations.push('Provide customer with ETA and alternatives');
  }

  if (dispatch.responseTime > 30 && urgency === 'emergency') {
    recommendations.push('Consider emergency subcontractor network');
    recommendations.push('Update customer with realistic timeframe');
    recommendations.push('Offer temporary solution guidance if possible');
  }

  if (dispatch.routeInfo.trafficImpact.includes('Heavy')) {
    recommendations.push('Factor in traffic delays for ETA');
    recommendations.push('Consider alternative route options');
  }

  if (dispatch.responseTime <= 15) {
    recommendations.push('Excellent response time - prioritize this job');
    recommendations.push('Great opportunity for positive customer experience');
  }

  return recommendations;
}

/**
 * Generate emergency dispatch message for customer
 */
export function generateEmergencyMessage(dispatch: EmergencyDispatch): string {
  if (dispatch.requiresContractor) {
    return `We're a bit far from your location, but we can have a trusted partner contractor there within ${dispatch.responseTime} minutes. Would that work for you?`;
  }

  if (dispatch.priority === 'critical' && dispatch.responseTime <= 15) {
    return `We can have someone there within ${dispatch.responseTime} minutes for this emergency. We're on our way.`;
  }

  if (dispatch.priority === 'high' && dispatch.responseTime <= 30) {
    return `We can get to you within ${dispatch.responseTime} minutes. This is a priority job for us.`;
  }

  if (dispatch.responseTime <= 45) {
    return `We can be there in about ${dispatch.responseTime} minutes. Does that timeframe work for you?`;
  }

  return `We're about ${dispatch.responseTime} minutes away. We can also arrange a closer contractor if you need someone sooner. What would you prefer?`;
}

/**
 * Check if location is in high-priority emergency zone
 */
export function isHighPriorityZone(lat: number, lng: number, postcode?: string): boolean {
  const zone = findEmergencyZone(lat, lng, postcode);
  return zone ? zone.priority <= 2 : false;
}

/**
 * Get optimal dispatch strategy for multiple jobs
 */
export function optimizeEmergencyDispatch(
  businessLat: number,
  businessLng: number,
  businessZone: 'inner' | 'middle' | 'outer',
  emergencyJobs: Array<{
    id: string;
    lat: number;
    lng: number;
    zone: 'inner' | 'middle' | 'outer';
    urgency: 'emergency' | 'urgent' | 'standard';
    bookedTime?: Date;
  }>
): Array<{
  jobId: string;
  dispatchOrder: number;
  estimatedArrival: Date;
  priority: 'critical' | 'high' | 'medium' | 'low';
}> {
  // Calculate dispatch info for all jobs
  const jobsWithDispatch = emergencyJobs.map(job => ({
    ...job,
    dispatch: calculateEmergencyDispatch(
      businessLat,
      businessLng,
      businessZone,
      job.lat,
      job.lng,
      job.zone,
      job.urgency
    ),
  }));

  // Sort by priority, then by response time
  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  jobsWithDispatch.sort((a, b) => {
    const priorityDiff =
      priorityOrder[a.dispatch.priority] - priorityOrder[b.dispatch.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return a.dispatch.responseTime - b.dispatch.responseTime;
  });

  // Build optimal dispatch order
  const now = new Date();
  let currentTime = new Date(now);
  const dispatchPlan = jobsWithDispatch.map((job, index) => {
    const estimatedArrival = new Date(
      currentTime.getTime() + job.dispatch.responseTime * 60000
    );

    // Add estimated job duration (assume 1 hour average)
    currentTime = new Date(estimatedArrival.getTime() + 60 * 60000);

    return {
      jobId: job.id,
      dispatchOrder: index + 1,
      estimatedArrival,
      priority: job.dispatch.priority,
    };
  });

  return dispatchPlan;
}
