/**
 * Perth-Specific Conversation Patterns
 *
 * Enhanced conversation flows that feel natural to Perth residents:
 * - Local landmarks and directions
 * - Perth weather and seasonal references
 * - Local sports and culture
 * - Traffic patterns (peak hours, freeway conditions)
 * - Beach suburbs vs inland
 * - Northern vs Southern suburbs
 */

import { getCurrentSeasonalContext } from './seasonal';
import { toPerthSlang, detectPerthSlang } from './terminology';

// ============================================================================
// Types
// ============================================================================

export interface ConversationContext {
  suburb?: string;
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  dayOfWeek: 'weekday' | 'weekend';
  season: string;
  urgency?: 'emergency' | 'urgent' | 'standard';
}

export interface PerthConversationPattern {
  greeting: string;
  locationConfirmation: string;
  travelTimeEstimate: string;
  seasonalComment?: string;
  trafficWarning?: string;
  closing: string;
}

// ============================================================================
// Suburb-Specific Knowledge
// ============================================================================

export const SUBURB_CHARACTERISTICS: Record<string, {
  region: 'northern' | 'southern' | 'coastal' | 'hills' | 'cbd';
  landmarks: string[];
  trafficNotes?: string;
  characteristics: string[];
}> = {
  joondalup: {
    region: 'northern',
    landmarks: ['Lakeside Shopping Centre', 'Joondalup Hospital', 'ECU campus'],
    trafficNotes: 'Mitchell Freeway can be busy during peak',
    characteristics: ['major northern hub', 'family area'],
  },
  fremantle: {
    region: 'coastal',
    landmarks: ['Fremantle Markets', 'Cappuccino Strip', 'Fishing Boat Harbour'],
    trafficNotes: 'Weekend traffic near markets',
    characteristics: ['historic port', 'beach culture', 'vibrant arts scene'],
  },
  subiaco: {
    region: 'cbd',
    landmarks: ['Subiaco Oval area', 'Subi Centro', 'King Edward Hospital'],
    characteristics: ['inner city', 'trendy cafes', 'close to CBD'],
  },
  rockingham: {
    region: 'southern',
    landmarks: ['Rockingham Beach', 'Penguin Island', 'Safety Bay'],
    characteristics: ['southern beaches', 'relaxed lifestyle'],
  },
  mandurah: {
    region: 'southern',
    landmarks: ['Mandurah Ocean Marina', 'Dolphin Quay', 'Peel Inlet'],
    trafficNotes: 'Kwinana Freeway busy, especially southbound arvo',
    characteristics: ['coastal city', 'canals', 'retirement haven'],
  },
  perth: {
    region: 'cbd',
    landmarks: ['Perth CBD', 'Kings Park', 'Elizabeth Quay'],
    trafficNotes: 'Peak hour traffic 7-9am and 4-6pm',
    characteristics: ['city center', 'business district'],
  },
};

// ============================================================================
// Conversation Patterns
// ============================================================================

/**
 * Generate Perth-specific greeting
 */
export function generatePerthGreeting(context: ConversationContext): string {
  const seasonal = getCurrentSeasonalContext();
  const timeGreeting = getTimeOfDayGreeting(context.timeOfDay);

  // Add weather/seasonal reference
  let seasonalComment = '';

  if (seasonal.season === 'summer' && context.timeOfDay === 'afternoon') {
    seasonalComment = " Bit hot out there today, isn't it?";
  } else if (seasonal.season === 'winter' && context.timeOfDay === 'morning') {
    seasonalComment = " Bit chilly this morning!";
  } else if (seasonal.season === 'spring') {
    seasonalComment = " Beautiful spring weather we're having!";
  }

  return `${timeGreeting}${seasonalComment} How can I help you today?`;
}

/**
 * Generate location confirmation with local knowledge
 */
export function generateLocationConfirmation(suburb: string): string {
  const suburbLower = suburb.toLowerCase();
  const suburbInfo = SUBURB_CHARACTERISTICS[suburbLower];

  if (!suburbInfo) {
    return `So you're in ${suburb}. Got it!`;
  }

  // Add a local landmark reference for familiarity
  if (suburbInfo.landmarks.length > 0) {
    const landmark = suburbInfo.landmarks[0];
    return `${suburb} - near ${landmark}. Perfect, we know the area well!`;
  }

  // Add regional context
  const regionComments = {
    northern: 'Up north',
    southern: 'Down south',
    coastal: 'Beach side',
    hills: 'In the hills',
    cbd: 'In the city',
  };

  return `${suburb} - ${regionComments[suburbInfo.region]}. No worries, we service that area!`;
}

/**
 * Generate travel time estimate with traffic awareness
 */
export function generateTravelTimeEstimate(
  fromSuburb: string,
  toSuburb: string,
  estimatedMinutes: number,
  context: ConversationContext
): string {
  const toSuburbLower = toSuburb.toLowerCase();
  const suburbInfo = SUBURB_CHARACTERISTICS[toSuburbLower];

  let message = `We can be there in about ${estimatedMinutes} minutes`;

  // Add traffic warning if relevant
  if (suburbInfo?.trafficNotes && context.timeOfDay !== 'evening') {
    if (context.dayOfWeek === 'weekday' &&
        (context.timeOfDay === 'morning' || context.timeOfDay === 'afternoon')) {
      message += `, though ${suburbInfo.trafficNotes.toLowerCase()}, so might be a bit longer`;
    }
  }

  message += '.';

  return message;
}

/**
 * Generate seasonal service comment
 */
export function generateSeasonalComment(
  serviceType: string,
  season: string
): string | null {
  const seasonalComments: Record<string, Record<string, string>> = {
    summer: {
      'air conditioning': "Good timing - summer's here and AC's essential in Perth!",
      'pool': "Pool season's in full swing - smart to get on top of it now!",
      'electrical': "Fridges work hard in this heat - we'll get you sorted!",
    },
    winter: {
      'heating': "Gets chilly in Perth winters - we'll warm you up!",
      'hot water': "Nothing worse than cold showers in winter!",
      'electrical': "Let's get that sorted before it gets any colder!",
    },
    spring: {
      'pool': "Perfect time to get your pool ready for summer!",
      'air conditioning': "Smart thinking - get it serviced before the summer rush!",
    },
  };

  const serviceLower = serviceType.toLowerCase();

  for (const [key, comment] of Object.entries(seasonalComments[season] || {})) {
    if (serviceLower.includes(key)) {
      return comment;
    }
  }

  return null;
}

/**
 * Generate Perth-aware closing
 */
export function generatePerthClosing(
  context: ConversationContext,
  hasBooking: boolean
): string {
  if (hasBooking) {
    if (context.urgency === 'emergency') {
      return "We're on our way! Hang tight, mate.";
    }

    const dayComments = {
      weekday: "We'll see you then!",
      weekend: "Enjoy the rest of your weekend, and we'll see you soon!",
    };

    return `${dayComments[context.dayOfWeek]} Thanks for choosing us!`;
  }

  return "No worries! Give us a call anytime. Have a good one!";
}

// ============================================================================
// Conversational Enhancements
// ============================================================================

/**
 * Add Perth cultural references appropriately
 */
export function addPerthCulturalContext(
  message: string,
  context: ConversationContext
): string {
  // Weekend sports references (AFL, cricket)
  if (context.dayOfWeek === 'weekend') {
    if (message.includes('Saturday') || message.includes('Sunday')) {
      // Could add "Big game on at Optus today?" but keep it professional
    }
  }

  // Beach references for coastal suburbs
  if (context.suburb) {
    const suburbInfo = SUBURB_CHARACTERISTICS[context.suburb.toLowerCase()];
    if (suburbInfo?.region === 'coastal' && context.season === 'summer') {
      // Keep message relevant to service
    }
  }

  return message;
}

/**
 * Detect and respond to Perth slang naturally
 */
export function respondToPerthSlang(userInput: string): string | null {
  const detectedSlang = detectPerthSlang(userInput);

  if (detectedSlang.length === 0) {
    return null;
  }

  // Mirror the customer's casual tone
  if (detectedSlang.includes("g'day") || detectedSlang.includes('mate')) {
    return "G'day mate!";
  }

  if (detectedSlang.includes('arvo')) {
    return "This arvo works great!";
  }

  return null;
}

/**
 * Get time of day greeting
 */
function getTimeOfDayGreeting(timeOfDay: 'morning' | 'afternoon' | 'evening'): string {
  const greetings = {
    morning: "G'day! Beautiful Perth morning.",
    afternoon: "G'day! Thanks for calling this arvo.",
    evening: "Good evening! Thanks for calling.",
  };

  return greetings[timeOfDay];
}

// ============================================================================
// Complete Conversation Builder
// ============================================================================

/**
 * Build complete Perth-aware conversation
 */
export function buildPerthConversation(
  context: ConversationContext,
  serviceType?: string,
  estimatedMinutes?: number
): PerthConversationPattern {
  const greeting = generatePerthGreeting(context);

  const locationConfirmation = context.suburb
    ? generateLocationConfirmation(context.suburb)
    : "Can you tell me what suburb you're in?";

  const travelTimeEstimate =
    context.suburb && estimatedMinutes
      ? generateTravelTimeEstimate('Perth', context.suburb, estimatedMinutes, context)
      : '';

  const seasonalComment =
    serviceType && context.season
      ? generateSeasonalComment(serviceType, context.season)
      : undefined;

  const closing = generatePerthClosing(context, !!estimatedMinutes);

  return {
    greeting,
    locationConfirmation,
    travelTimeEstimate,
    seasonalComment,
    closing,
  };
}

// ============================================================================
// Traffic Pattern Awareness
// ============================================================================

/**
 * Get traffic-aware timing recommendations
 */
export function getTrafficAwareRecommendation(
  suburb: string,
  requestedTime: Date
): string | null {
  const hour = requestedTime.getHours();
  const day = requestedTime.getDay(); // 0 = Sunday
  const isWeekday = day >= 1 && day <= 5;

  // Peak hour traffic warnings
  if (isWeekday) {
    if (hour >= 7 && hour <= 9) {
      return "That's peak hour morning traffic. We could aim for 9:30am onwards to avoid the Mitchell/Kwinana Freeway congestion?";
    }

    if (hour >= 16 && hour <= 18) {
      return "That's peak hour arvo. Traffic's heavy heading home. Could we do a bit earlier or after 6:30pm?";
    }
  }

  // Weekend market/event traffic
  if (!isWeekday) {
    const suburbLower = suburb.toLowerCase();

    if (suburbLower === 'fremantle' && hour >= 9 && hour <= 14) {
      return "Markets are on in Freo this time. Parking and traffic can be tricky. Morning before 9am or after 2pm might be easier?";
    }
  }

  return null;
}

// ============================================================================
// Local Knowledge Base
// ============================================================================

/**
 * Provide local directions or landmarks
 */
export function getLocalDirections(suburb: string): string | null {
  const suburbInfo = SUBURB_CHARACTERISTICS[suburb.toLowerCase()];

  if (!suburbInfo || suburbInfo.landmarks.length === 0) {
    return null;
  }

  return `We know ${suburb} well - near ${suburbInfo.landmarks.slice(0, 2).join(' and ')}.`;
}

/**
 * Weekend vs weekday service messaging
 */
export function getWeekendServiceMessage(
  dayOfWeek: 'weekday' | 'weekend',
  urgency: string
): string {
  if (dayOfWeek === 'weekend') {
    if (urgency === 'emergency') {
      return "We're here 24/7 for emergencies - weekend or not!";
    }

    return "We work weekends too! Saturday morning slots usually fill up quick though.";
  }

  return '';
}
