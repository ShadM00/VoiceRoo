/**
 * Regional Trade Terminology Database
 * Multi-state Australian terminology support
 */

export interface TermMapping {
  formal: string;
  slang: string[];
  category: 'general' | 'electrical' | 'plumbing' | 'hvac' | 'pool';
  regions?: string[]; // If empty, applies to all regions
}

export type AustralianState = 'WA' | 'NSW' | 'VIC' | 'QLD' | 'SA' | 'ACT' | 'TAS' | 'NT';

/**
 * Australian trade terminology (applies across all states)
 */
export const AUSTRALIAN_TERMINOLOGY: TermMapping[] = [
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
 * State-specific location nicknames
 */
export const STATE_LOCATION_NICKNAMES: Record<AustralianState, Record<string, string[]>> = {
  WA: {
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
  },
  NSW: {
    'Sydney CBD': ['The city', 'Town'],
    'Parramatta': ['Parra'],
    'Bondi Beach': ['Bondi'],
    'Manly': ['Manly'],
    'Western Sydney': ['Westies'],
    'Eastern Suburbs': ['Eastern'],
    'North Shore': ['North Side'],
    'Inner West': ['The Inner'],
  },
  VIC: {
    'Melbourne CBD': ['The city', 'Town'],
    'St Kilda': ['St Kilda'],
    'Frankston': ['Franga'],
    'Dandenong': ['Dandy'],
    'Footscray': ['Footy'],
    'South Yarra': ['South Y'],
    'Brighton': ['Brighty'],
  },
  QLD: {
    'Brisbane CBD': ['The city', 'Brizzy'],
    'Gold Coast': ['The GC'],
    'Sunshine Coast': ['Sunny Coast'],
    'Fortitude Valley': ['The Valley'],
    'Surfers Paradise': ['Surfers'],
  },
  SA: {
    'Adelaide CBD': ['The city', 'Radelaide'],
    'Glenelg': ['The Bay'],
    'Port Adelaide': ['The Port'],
  },
  ACT: {
    'Canberra': ['Canbs'],
    'Civic': ['The city'],
  },
  TAS: {
    'Hobart': ['Hobie'],
    'Launceston': ['Lonnie'],
  },
  NT: {
    'Darwin': ['Darvo'],
    'Alice Springs': ['The Alice'],
  },
};

/**
 * Australian common fillers and acknowledgments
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
  "Good onya",
  "Cheers mate",
];

/**
 * Weather expressions by state (accounting for climate differences)
 */
export const STATE_WEATHER_SLANG: Record<AustralianState, Record<string, string>> = {
  WA: {
    'very hot day': 'Scorcher',
    'extremely hot day': 'Stinker',
    'afternoon sea breeze': 'Freo Doctor',
    'cold day': 'Bit fresh',
    'cool morning': 'Bit nippy',
  },
  NSW: {
    'very hot day': 'Scorcher',
    'humid day': 'Sticky one',
    'cool change': 'Southerly buster',
    'cold day': 'Bit fresh',
  },
  VIC: {
    'very hot day': 'Scorcher',
    'four seasons in one day': 'Classic Melbourne',
    'cold day': 'Freezing',
    'windy day': 'Blowing a gale',
  },
  QLD: {
    'very hot day': 'Absolute scorcher',
    'humid day': 'Sticky as',
    'storm coming': 'Big wet',
    'warm evening': 'Balmy',
  },
  SA: {
    'very hot day': 'Scorcher',
    'cool change': 'Cool change from the gulf',
    'cold day': 'Bit fresh',
  },
  ACT: {
    'very hot day': 'Scorcher',
    'cold day': 'Freezing',
    'cold morning': 'Frosty',
  },
  TAS: {
    'cold day': 'Freezing',
    'very cold': 'Baltic',
    'rainy day': 'Wet one',
  },
  NT: {
    'very hot day': 'Standard Territory weather',
    'humid day': 'Build up weather',
    'storm season': 'The wet',
    'dry season': 'The dry',
  },
};

/**
 * Greetings by time of day (universal Australian)
 */
export const AUSTRALIAN_GREETINGS = {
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
 * Seasonal service terminology (adjusted by state climate)
 */
export const STATE_SEASONAL_TERMS: Record<AustralianState, Record<string, string[]>> = {
  WA: {
    summer: ['AC prep for summer', 'Pool season starting', 'Evap cooler maintenance', 'Cooling emergency', 'Beat the heat'],
    winter: ['Heating prep', 'Hot water urgent', 'Gas heater service', 'Winter maintenance', 'Burst pipe from cold'],
    spring: ['Pool opening', 'Spring AC service', 'Pre-summer prep', 'Reticulation startup'],
    autumn: ['Pool closing', 'Pre-winter prep', 'Gutter cleaning', 'Maintenance season'],
  },
  NSW: {
    summer: ['AC service', 'Pool maintenance', 'Storm damage prep', 'Summer prep'],
    winter: ['Heating service', 'Hot water systems', 'Winter prep'],
    spring: ['Spring clean', 'AC tune-up', 'Pool opening'],
    autumn: ['Gutter clean', 'Pre-winter check', 'Autumn maintenance'],
  },
  VIC: {
    summer: ['AC service', 'Cooling prep', 'Hot day readiness'],
    winter: ['Heating urgent', 'Hot water service', 'Winter maintenance'],
    spring: ['Spring service', 'Weather-proof check'],
    autumn: ['Pre-winter prep', 'Heating service'],
  },
  QLD: {
    summer: ['Storm season prep', 'AC critical', 'Pool maintenance', 'Humidity control'],
    winter: ['Mild weather service', 'Pool heating'],
    spring: ['Pre-summer prep', 'AC service', 'Storm readiness'],
    autumn: ['Maintenance season', 'AC service'],
  },
  SA: {
    summer: ['Extreme heat prep', 'AC service', 'Pool maintenance'],
    winter: ['Heating service', 'Hot water', 'Winter prep'],
    spring: ['Spring service', 'AC tune-up'],
    autumn: ['Pre-winter check', 'Gutter clean'],
  },
  ACT: {
    summer: ['AC service', 'Summer cooling'],
    winter: ['Heating critical', 'Hot water urgent', 'Freeze protection'],
    spring: ['Spring service', 'AC prep'],
    autumn: ['Pre-winter heating', 'Maintenance'],
  },
  TAS: {
    summer: ['Mild summer service', 'Heating still needed'],
    winter: ['Heating critical', 'Hot water urgent', 'Cold weather prep'],
    spring: ['Spring service', 'Heating tune-up'],
    autumn: ['Pre-winter heating', 'Winter prep'],
  },
  NT: {
    summer: ['Wet season prep', 'AC critical', 'Storm damage', 'Humidity control'],
    winter: ['Dry season service', 'AC still needed', 'Minimal heating'],
    spring: ['Pre-wet prep', 'AC service'],
    autumn: ['Build-up prep', 'Storm readiness'],
  },
};

/**
 * Convert slang to formal terminology
 */
export function normalizeTerm(input: string, category?: string): string {
  const lowerInput = input.toLowerCase();
  const terms = category
    ? AUSTRALIAN_TERMINOLOGY.filter(t => t.category === category)
    : AUSTRALIAN_TERMINOLOGY;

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
 * Convert formal terms to Australian slang for voice responses
 */
export function toAustralianSlang(input: string): string {
  let output = input;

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
 * Normalize location names by state
 */
export function normalizeLocation(spokenLocation: string, state: AustralianState): string {
  const spoken = spokenLocation.toLowerCase().trim();
  const stateNicknames = STATE_LOCATION_NICKNAMES[state] || {};

  for (const [formal, nicknames] of Object.entries(stateNicknames)) {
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
 * Get time-based greeting
 */
export function getTimeBasedGreeting(): string {
  const hour = new Date().getHours();

  if (hour < 12) {
    return AUSTRALIAN_GREETINGS.morning[Math.floor(Math.random() * AUSTRALIAN_GREETINGS.morning.length)];
  } else if (hour < 17) {
    return AUSTRALIAN_GREETINGS.afternoon[Math.floor(Math.random() * AUSTRALIAN_GREETINGS.afternoon.length)];
  } else {
    return AUSTRALIAN_GREETINGS.evening[Math.floor(Math.random() * AUSTRALIAN_GREETINGS.evening.length)];
  }
}

/**
 * Get seasonal terms for a state
 */
export function getSeasonalTerms(state: AustralianState, month?: number): string[] {
  const currentMonth = month || new Date().getMonth() + 1;
  const stateSeasons = STATE_SEASONAL_TERMS[state];

  if ([12, 1, 2].includes(currentMonth)) {
    return stateSeasons.summer;
  } else if ([6, 7, 8].includes(currentMonth)) {
    return stateSeasons.winter;
  } else if ([9, 10, 11].includes(currentMonth)) {
    return stateSeasons.spring;
  } else {
    return stateSeasons.autumn;
  }
}

/**
 * Get weather slang for a state
 */
export function getWeatherSlang(state: AustralianState): Record<string, string> {
  return STATE_WEATHER_SLANG[state] || {};
}

/**
 * Get category-specific terminology
 */
export function getTerminologyByCategory(category: string): TermMapping[] {
  return AUSTRALIAN_TERMINOLOGY.filter(term => term.category === category);
}

/**
 * Detect if customer is using Australian slang
 */
export function detectAustralianSlang(message: string, state: AustralianState): {
  hasSlang: boolean;
  terms: string[];
  locations: string[];
} {
  const messageLower = message.toLowerCase();
  const foundTerms: string[] = [];
  const foundLocations: string[] = [];

  // Check for location nicknames
  const stateNicknames = STATE_LOCATION_NICKNAMES[state] || {};
  for (const [formal, nicknames] of Object.entries(stateNicknames)) {
    for (const nickname of nicknames) {
      if (messageLower.includes(nickname.toLowerCase())) {
        foundLocations.push(nickname);
      }
    }
  }

  // Check for weather slang
  const weatherSlang = STATE_WEATHER_SLANG[state] || {};
  for (const [standard, slang] of Object.entries(weatherSlang)) {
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
