/**
 * Regional Trade Terminology System
 * Supports location-specific slang and terminology worldwide
 */

export interface TermMapping {
  formal: string;
  slang: Record<string, string[]>; // region code -> slang terms
  category: 'general' | 'electrical' | 'plumbing' | 'hvac' | 'pool';
}

/**
 * Global trade terminology with regional variations
 */
export const TERMINOLOGY: TermMapping[] = [
  // Hot Water Systems
  {
    formal: 'hot water system',
    slang: {
      'AU': ['HWS', 'H.W.S', 'water heater', 'hot water unit'],
      'US': ['water heater', 'hot water tank', 'boiler'],
      'GB': ['boiler', 'water heater', 'immersion heater'],
      'CA': ['water heater', 'hot water tank'],
    },
    category: 'plumbing',
  },

  // Electrical - Switchboard
  {
    formal: 'switchboard',
    slang: {
      'AU': ['fuse box', 'electrical panel', 'power board', 'mains'],
      'US': ['breaker panel', 'electrical panel', 'circuit breaker box'],
      'GB': ['consumer unit', 'fuse box', 'distribution board'],
      'CA': ['breaker panel', 'electrical panel', 'panel board'],
    },
    category: 'electrical',
  },

  // Electrical - Electrician
  {
    formal: 'electrician',
    slang: {
      'AU': ['sparky', 'sparkie', 'leccy'],
      'US': ['electrician', 'sparky'],
      'GB': ['electrician', 'sparks'],
      'CA': ['electrician'],
    },
    category: 'electrical',
  },

  // Electrical - Power Outlet
  {
    formal: 'power outlet',
    slang: {
      'AU': ['power point', 'socket', 'GPO'],
      'US': ['outlet', 'receptacle', 'wall plug'],
      'GB': ['socket', 'power point', 'plug socket'],
      'CA': ['outlet', 'receptacle'],
    },
    category: 'electrical',
  },

  // Air Conditioning
  {
    formal: 'air conditioning',
    slang: {
      'AU': ['aircon', 'air con', 'AC', 'reverse cycle'],
      'US': ['AC', 'air conditioning', 'HVAC'],
      'GB': ['air con', 'AC', 'air conditioning'],
      'CA': ['AC', 'air conditioning'],
    },
    category: 'hvac',
  },

  // Plumbing - Plumber
  {
    formal: 'plumber',
    slang: {
      'AU': ['plumbo', 'dunny diver'],
      'US': ['plumber'],
      'GB': ['plumber'],
      'CA': ['plumber'],
    },
    category: 'plumbing',
  },

  // Plumbing - Toilet
  {
    formal: 'toilet',
    slang: {
      'AU': ['dunny', 'loo', 'WC'],
      'US': ['bathroom', 'restroom', 'toilet'],
      'GB': ['loo', 'WC', 'toilet'],
      'CA': ['washroom', 'bathroom', 'toilet'],
    },
    category: 'plumbing',
  },

  // Plumbing - Tap
  {
    formal: 'tap',
    slang: {
      'AU': ['tap', 'faucet'],
      'US': ['faucet', 'spigot'],
      'GB': ['tap'],
      'CA': ['faucet', 'tap'],
    },
    category: 'plumbing',
  },

  // General - Immediately
  {
    formal: 'immediately',
    slang: {
      'AU': ['asap', 'straight away', 'right now'],
      'US': ['asap', 'right away', 'immediately'],
      'GB': ['straight away', 'asap', 'right now'],
      'CA': ['right away', 'asap'],
    },
    category: 'general',
  },
];

/**
 * Regional greetings by time of day
 */
export const REGIONAL_GREETINGS: Record<string, Record<string, string[]>> = {
  'AU': {
    morning: ["G'day mate!", "Good morning!", "Morning!"],
    afternoon: ["G'day!", "Good afternoon!", "Afternoon!"],
    evening: ["G'day!", "Good evening!", "Evening!"],
  },
  'US': {
    morning: ["Good morning!", "Morning!", "Hello!"],
    afternoon: ["Good afternoon!", "Afternoon!", "Hello!"],
    evening: ["Good evening!", "Evening!", "Hello!"],
  },
  'GB': {
    morning: ["Good morning!", "Morning!", "Hello!"],
    afternoon: ["Good afternoon!", "Afternoon!", "Hello there!"],
    evening: ["Good evening!", "Evening!", "Hello!"],
  },
  'CA': {
    morning: ["Good morning!", "Morning!", "Hello!"],
    afternoon: ["Good afternoon!", "Hello!", "Hi there!"],
    evening: ["Good evening!", "Evening!", "Hello!"],
  },
};

/**
 * Regional filler words and acknowledgments
 */
export const REGIONAL_FILLERS: Record<string, string[]> = {
  'AU': ["No worries", "Too easy", "She'll be right", "Beauty", "Ripper"],
  'US': ["No problem", "Sure thing", "Sounds good", "Alright", "Got it"],
  'GB': ["Right then", "Brilliant", "Lovely", "Cheers", "Sorted"],
  'CA': ["No problem", "Sure thing", "Sounds good", "Alright"],
};

/**
 * Convert slang to formal terminology
 */
export function normalizeTerm(
  input: string,
  regionCode: string = 'AU',
  category?: string
): string {
  const lowerInput = input.toLowerCase();

  // Filter by category if provided
  const terms = category
    ? TERMINOLOGY.filter(t => t.category === category)
    : TERMINOLOGY;

  for (const term of terms) {
    const regionalSlang = term.slang[regionCode] || term.slang['AU'] || [];

    for (const slang of regionalSlang) {
      const regex = new RegExp(`\\b${slang}\\b`, 'gi');
      if (regex.test(lowerInput)) {
        return term.formal;
      }
    }
  }

  return input;
}

/**
 * Convert formal terms to regional slang
 */
export function toRegionalSlang(
  input: string,
  regionCode: string = 'AU'
): string {
  let output = input;

  for (const term of TERMINOLOGY) {
    const regionalSlang = term.slang[regionCode] || term.slang['AU'] || [];
    const preferredSlang = regionalSlang[0]; // Use first option as preferred

    if (preferredSlang) {
      const regex = new RegExp(`\\b${term.formal}\\b`, 'gi');
      output = output.replace(regex, preferredSlang);
    }
  }

  return output;
}

/**
 * Get regional greeting
 */
export function getRegionalGreeting(
  regionCode: string = 'AU',
  timeOfDay: 'morning' | 'afternoon' | 'evening'
): string {
  const greetings = REGIONAL_GREETINGS[regionCode] || REGIONAL_GREETINGS['AU'];
  const options = greetings[timeOfDay] || greetings['afternoon'];
  return options[Math.floor(Math.random() * options.length)];
}

/**
 * Get regional filler word
 */
export function getRegionalFiller(regionCode: string = 'AU'): string {
  const fillers = REGIONAL_FILLERS[regionCode] || REGIONAL_FILLERS['AU'];
  return fillers[Math.floor(Math.random() * fillers.length)];
}

/**
 * Get category-specific terminology for a region
 */
export function getRegionalTerminology(
  regionCode: string = 'AU',
  category?: string
): TermMapping[] {
  const filtered = category
    ? TERMINOLOGY.filter(t => t.category === category)
    : TERMINOLOGY;

  return filtered.map(term => ({
    ...term,
    slang: { [regionCode]: term.slang[regionCode] || term.slang['AU'] || [] },
  }));
}

/**
 * Detect service type from description (region-aware)
 */
export function detectServiceType(
  description: string,
  regionCode: string = 'AU'
): string {
  const lowerDesc = description.toLowerCase();

  // First normalize terminology to formal terms
  const normalized = normalizeTerm(lowerDesc, regionCode);

  // Service type mappings (universal)
  const serviceTypes: Record<string, string> = {
    'no power': 'Electrical - No Power',
    'tripping': 'Electrical - Circuit Breaker',
    'sparking': 'Electrical - Emergency',
    'smoke': 'Electrical - Emergency',
    'light': 'Electrical - Lighting',
    'ceiling fan': 'Electrical - Fan',
    'leak': 'Plumbing - Leak',
    'burst pipe': 'Plumbing - Emergency',
    'blocked drain': 'Plumbing - Blocked Drain',
    'hot water': 'Plumbing - Hot Water',
    'toilet': 'Plumbing - Toilet',
    'tap': 'Plumbing - Tap Repair',
    'air conditioning': 'HVAC - Service',
    'pool': 'Pool - Service',
  };

  for (const [keyword, serviceType] of Object.entries(serviceTypes)) {
    if (normalized.includes(keyword)) {
      return serviceType;
    }
  }

  return 'General Service';
}

/**
 * Detect intent and urgency (region-aware)
 */
export function detectIntentAndUrgency(
  input: string,
  regionCode: string = 'AU'
): { intent: string; urgency: string } {
  const lowerInput = input.toLowerCase();

  // Emergency keywords (universal)
  const emergencyKeywords = [
    'emergency',
    'urgent',
    'asap',
    'flooding',
    'sparking',
    'smoke',
    'fire',
    'leak',
    'burst',
  ];

  // Add region-specific "immediately" terms
  const immediatelyTerms = TERMINOLOGY
    .find(t => t.formal === 'immediately')
    ?.slang[regionCode] || ['asap', 'right now'];

  const allEmergencyKeywords = [...emergencyKeywords, ...immediatelyTerms];

  if (allEmergencyKeywords.some(keyword => lowerInput.includes(keyword))) {
    return { intent: 'emergency', urgency: 'emergency' };
  }

  // Booking keywords
  if (['book', 'appointment', 'schedule', 'visit'].some(k => lowerInput.includes(k))) {
    return { intent: 'booking', urgency: 'standard' };
  }

  // Quote keywords
  if (['quote', 'how much', 'cost', 'price', 'estimate'].some(k => lowerInput.includes(k))) {
    return { intent: 'quote', urgency: 'standard' };
  }

  return { intent: 'inquiry', urgency: 'standard' };
}
