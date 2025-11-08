/**
 * Perth Trade Terminology Database
 * Local slang and terminology mappings for Australian trades
 */

export interface TermMapping {
  formal: string;
  slang: string[];
  category: 'general' | 'electrical' | 'plumbing' | 'hvac' | 'pool';
}

/**
 * Perth-specific trade terminology
 */
export const PERTH_TERMINOLOGY: TermMapping[] = [
  // Hot Water Systems
  {
    formal: 'hot water system',
    slang: ['HWS', 'H.W.S', 'water heater', 'hot water unit', 'hot water tank'],
    category: 'plumbing',
  },

  // Electrical
  {
    formal: 'switchboard',
    slang: ['fuse box', 'electrical panel', 'power board', 'mains'],
    category: 'electrical',
  },
  {
    formal: 'electrician',
    slang: ['sparky', 'sparkie', 'leccy'],
    category: 'electrical',
  },
  {
    formal: 'power outlet',
    slang: ['power point', 'socket', 'GPO'],
    category: 'electrical',
  },
  {
    formal: 'circuit breaker',
    slang: ['safety switch', 'RCD', 'trip switch'],
    category: 'electrical',
  },

  // Air Conditioning
  {
    formal: 'air conditioning',
    slang: ['aircon', 'air con', 'AC', 'cooling', 'reverse cycle'],
    category: 'hvac',
  },
  {
    formal: 'ducted air conditioning',
    slang: ['ducted aircon', 'ducted AC', 'central cooling'],
    category: 'hvac',
  },
  {
    formal: 'split system',
    slang: ['wall unit', 'split AC', 'wall aircon'],
    category: 'hvac',
  },

  // Plumbing
  {
    formal: 'plumber',
    slang: ['plumbo', 'dunny diver'],
    category: 'plumbing',
  },
  {
    formal: 'toilet',
    slang: ['dunny', 'loo', 'WC'],
    category: 'plumbing',
  },
  {
    formal: 'tap',
    slang: ['faucet', 'spigot'],
    category: 'plumbing',
  },
  {
    formal: 'blocked drain',
    slang: ['clogged drain', 'backed up drain', 'blocked pipe'],
    category: 'plumbing',
  },

  // Pool
  {
    formal: 'swimming pool',
    slang: ['pool', 'backyard pool', 'lap pool'],
    category: 'pool',
  },
  {
    formal: 'pool pump',
    slang: ['pump', 'filter pump', 'pool motor'],
    category: 'pool',
  },
  {
    formal: 'pool cleaner',
    slang: ['pool vac', 'automatic cleaner', 'kreepy krauly'],
    category: 'pool',
  },

  // General
  {
    formal: 'immediately',
    slang: ['asap', 'right now', 'straight away', 'urgently'],
    category: 'general',
  },
  {
    formal: 'quote',
    slang: ['estimate', 'price', 'ballpark figure'],
    category: 'general',
  },
];

/**
 * Service type mappings
 */
export const SERVICE_TYPES: Record<string, string> = {
  // Electrical
  'no power': 'Electrical - No Power',
  'tripping': 'Electrical - Circuit Breaker',
  'sparking': 'Electrical - Emergency',
  'smoke from outlet': 'Electrical - Emergency',
  'light not working': 'Electrical - Lighting',
  'install light': 'Electrical - Installation',
  'ceiling fan': 'Electrical - Fan Installation',

  // Plumbing
  'leak': 'Plumbing - Leak',
  'burst pipe': 'Plumbing - Emergency',
  'blocked drain': 'Plumbing - Blocked Drain',
  'no hot water': 'Plumbing - Hot Water',
  'hws': 'Plumbing - Hot Water',
  'toilet overflow': 'Plumbing - Emergency',
  'dripping tap': 'Plumbing - Tap Repair',

  // HVAC
  'aircon not cooling': 'HVAC - Repair',
  'aircon not working': 'HVAC - Repair',
  'install aircon': 'HVAC - Installation',
  'aircon service': 'HVAC - Service',
  'ducted aircon': 'HVAC - Ducted System',
  'split system': 'HVAC - Split System',

  // Pool
  'pool green': 'Pool - Chemical Balance',
  'pool pump': 'Pool - Pump Repair',
  'pool leak': 'Pool - Leak Detection',
  'pool service': 'Pool - Service',
  'pool equipment': 'Pool - Equipment',
};

/**
 * Common customer phrases and their intent
 */
export const CUSTOMER_PHRASES: Record<string, { intent: string; urgency: string }> = {
  // Emergency phrases
  "water everywhere": { intent: 'emergency', urgency: 'emergency' },
  "flooding": { intent: 'emergency', urgency: 'emergency' },
  "smoke": { intent: 'emergency', urgency: 'emergency' },
  "sparking": { intent: 'emergency', urgency: 'emergency' },
  "no power": { intent: 'emergency', urgency: 'urgent' },
  "burst pipe": { intent: 'emergency', urgency: 'emergency' },

  // Booking phrases
  "book": { intent: 'booking', urgency: 'standard' },
  "appointment": { intent: 'booking', urgency: 'standard' },
  "when can you come": { intent: 'booking', urgency: 'standard' },
  "available": { intent: 'booking', urgency: 'standard' },

  // Quote phrases
  "how much": { intent: 'quote', urgency: 'standard' },
  "quote": { intent: 'quote', urgency: 'standard' },
  "cost": { intent: 'quote', urgency: 'standard' },
  "price": { intent: 'quote', urgency: 'standard' },
};

/**
 * Convert slang to formal terminology
 */
export function normalizeTerm(input: string, category?: string): string {
  const lowerInput = input.toLowerCase();

  // Filter by category if provided
  const terms = category
    ? PERTH_TERMINOLOGY.filter(t => t.category === category)
    : PERTH_TERMINOLOGY;

  for (const term of terms) {
    for (const slang of term.slang) {
      const regex = new RegExp(`\\b${slang}\\b`, 'gi');
      if (regex.test(lowerInput)) {
        return term.formal;
      }
    }
  }

  return input;
}

/**
 * Detect service type from description
 */
export function detectServiceType(description: string): string {
  const lowerDesc = description.toLowerCase();

  for (const [keyword, serviceType] of Object.entries(SERVICE_TYPES)) {
    if (lowerDesc.includes(keyword)) {
      return serviceType;
    }
  }

  return 'General Service';
}

/**
 * Detect intent and urgency from customer input
 */
export function detectIntentAndUrgency(input: string): {
  intent: string;
  urgency: string;
} {
  const lowerInput = input.toLowerCase();

  for (const [phrase, result] of Object.entries(CUSTOMER_PHRASES)) {
    if (lowerInput.includes(phrase)) {
      return result;
    }
  }

  return { intent: 'inquiry', urgency: 'standard' };
}

/**
 * Convert formal terms to Perth slang for voice responses
 */
export function toPerthSlang(input: string): string {
  let output = input;

  // Replace formal terms with common Perth slang
  const replacements: Record<string, string> = {
    'hot water system': 'hot water system',
    'air conditioning': 'aircon',
    'electrician': 'sparky',
    'immediately': 'straight away',
    'quote': 'quote',
  };

  for (const [formal, slang] of Object.entries(replacements)) {
    const regex = new RegExp(`\\b${formal}\\b`, 'gi');
    output = output.replace(regex, slang);
  }

  return output;
}

/**
 * Get category-specific terminology
 */
export function getTerminologyByCategory(category: string): TermMapping[] {
  return PERTH_TERMINOLOGY.filter(term => term.category === category);
}

/**
 * Australian trade greetings by time of day
 */
export const PERTH_GREETINGS = {
  morning: [
    "G'day mate, thanks for calling!",
    "Good morning! How can we help?",
    "Morning! What can we do for you?",
  ],
  afternoon: [
    "G'day! Thanks for calling.",
    "Good afternoon! How can we help?",
    "Afternoon! What's going on?",
  ],
  evening: [
    "G'day! Thanks for calling.",
    "Good evening! What can we do for you?",
    "Evening! How can we help?",
  ],
};

/**
 * Common Australian filler words and acknowledgments
 */
export const AUSTRALIAN_FILLERS = [
  "Right-o",
  "No worries",
  "Too easy",
  "Sweet as",
  "She'll be right",
  "Fair dinkum",
  "Beauty",
  "Ripper",
];

/**
 * Perth-specific location nicknames
 */
export const PERTH_LOCATION_NICKNAMES: Record<string, string[]> = {
  'Fremantle': ['Freo'],
  'Joondalup': ['Joondy'],
  'Scarborough': ['Scarbs', 'Scarby'],
  'Rockingham': ['Rocko'],
  'Mandurah': ['Mandu'],
  'Cottesloe': ['Cott'],
  'Perth CBD': ['The city', 'Town'],
  'Mitchell Freeway': ['The Mitchell'],
  'Kwinana Freeway': ['The Kwinana'],
  'Tonkin Highway': ['The Tonkin'],
};

/**
 * Perth weather expressions
 */
export const PERTH_WEATHER_SLANG: Record<string, string> = {
  'very hot day': 'Scorcher',
  'extremely hot day': 'Stinker',
  'afternoon sea breeze': 'Freo Doctor',
  'cold day': 'Bit fresh',
  'cool morning': 'Bit nippy',
};

/**
 * Seasonal service terminology
 */
export const PERTH_SEASONAL_TERMS: Record<string, string[]> = {
  summer: [
    'AC prep for summer',
    'Pool season starting',
    'Evap cooler maintenance',
    'Cooling emergency',
    'Beat the heat',
  ],
  winter: [
    'Heating prep',
    'Hot water urgent',
    'Gas heater service',
    'Winter maintenance',
    'Burst pipe from cold',
  ],
  spring: [
    'Pool opening',
    'Spring AC service',
    'Pre-summer prep',
    'Reticulation startup',
  ],
  autumn: [
    'Pool closing',
    'Pre-winter prep',
    'Gutter cleaning',
    'Maintenance season',
  ],
};

/**
 * Normalize Perth location names
 */
export function normalizeLocation(spokenLocation: string): string {
  const spoken = spokenLocation.toLowerCase().trim();

  for (const [formal, nicknames] of Object.entries(PERTH_LOCATION_NICKNAMES)) {
    if (formal.toLowerCase() === spoken) {
      return formal;
    }
    for (const nickname of nicknames) {
      if (nickname.toLowerCase() === spoken) {
        return formal;
      }
    }
  }

  return spokenLocation;
}

/**
 * Get time-based greeting with Perth context
 */
export function getTimeBasedGreeting(): string {
  const hour = new Date().getHours();

  if (hour < 12) {
    return PERTH_GREETINGS.morning[Math.floor(Math.random() * PERTH_GREETINGS.morning.length)];
  } else if (hour < 17) {
    return PERTH_GREETINGS.afternoon[Math.floor(Math.random() * PERTH_GREETINGS.afternoon.length)];
  } else {
    return PERTH_GREETINGS.evening[Math.floor(Math.random() * PERTH_GREETINGS.evening.length)];
  }
}

/**
 * Get seasonal service terminology
 */
export function getSeasonalTerms(month?: number): string[] {
  const currentMonth = month || new Date().getMonth() + 1;

  if ([12, 1, 2].includes(currentMonth)) {
    return PERTH_SEASONAL_TERMS.summer;
  } else if ([6, 7, 8].includes(currentMonth)) {
    return PERTH_SEASONAL_TERMS.winter;
  } else if ([9, 10, 11].includes(currentMonth)) {
    return PERTH_SEASONAL_TERMS.spring;
  } else {
    return PERTH_SEASONAL_TERMS.autumn;
  }
}

/**
 * Detect if customer is using local Perth slang
 */
export function detectPerthSlang(message: string): {
  hasSlang: boolean;
  terms: string[];
  locations: string[];
} {
  const messageLower = message.toLowerCase();
  const foundTerms: string[] = [];
  const foundLocations: string[] = [];

  // Check for location nicknames
  for (const [formal, nicknames] of Object.entries(PERTH_LOCATION_NICKNAMES)) {
    for (const nickname of nicknames) {
      if (messageLower.includes(nickname.toLowerCase())) {
        foundLocations.push(nickname);
      }
    }
  }

  // Check for weather slang
  for (const [standard, slang] of Object.entries(PERTH_WEATHER_SLANG)) {
    if (messageLower.includes(slang.toLowerCase())) {
      foundTerms.push(slang);
    }
  }

  // Check for filler words
  for (const filler of AUSTRALIAN_FILLERS) {
    if (messageLower.includes(filler.toLowerCase())) {
      foundTerms.push(filler);
    }
  }

  return {
    hasSlang: foundTerms.length > 0 || foundLocations.length > 0,
    terms: foundTerms,
    locations: foundLocations,
  };
}
