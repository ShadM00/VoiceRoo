/**
 * Perth Seasonal Awareness System
 * Adjusts messaging, availability, and service recommendations based on Perth's climate
 */

export interface SeasonalContext {
  season: 'summer' | 'autumn' | 'winter' | 'spring';
  month: number;
  monthName: string;
  temperature: 'hot' | 'warm' | 'mild' | 'cool';
  demandLevel: 'peak' | 'high' | 'moderate' | 'low';
  commonIssues: string[];
  preventativeTips: string[];
  urgencyFactors: string[];
}

export interface SeasonalServicePriority {
  electrician: string[];
  plumber: string[];
  hvac: string[];
  pool: string[];
}

// Perth climate and seasonal patterns
const PERTH_SEASONS = {
  summer: { months: [12, 1, 2], temp: 'hot' },
  autumn: { months: [3, 4, 5], temp: 'mild' },
  winter: { months: [6, 7, 8], temp: 'cool' },
  spring: { months: [9, 10, 11], temp: 'warm' },
} as const;

// Seasonal service priorities by trade
const SEASONAL_PRIORITIES: Record<number, SeasonalServicePriority> = {
  // December - Peak holiday season
  12: {
    electrician: [
      'Christmas light installation safety checks',
      'AC servicing before peak heat',
      'Pool equipment electrical checks',
      'Outdoor entertainment area lighting',
    ],
    plumber: [
      'Outdoor tap repairs for summer',
      'Garden irrigation systems',
      'Pool plumbing maintenance',
      'Hot water system checks',
    ],
    hvac: [
      'Emergency AC repairs',
      'Pre-summer AC servicing',
      'Evaporative cooler maintenance',
      'Ducted system cleaning',
    ],
    pool: [
      'Pool equipment servicing',
      'Pump and filter upgrades',
      'Chlorinator maintenance',
      'Pool automation systems',
    ],
  },

  // January - Peak summer heat
  1: {
    electrician: [
      'Emergency AC electrical faults',
      'Circuit overload from cooling',
      'Pool pump motor repairs',
      'Ceiling fan installations',
    ],
    plumber: [
      'Burst pipe emergencies from heat',
      'Pool leak detection',
      'Garden reticulation repairs',
      'Hot water system replacements',
    ],
    hvac: [
      'Emergency AC breakdowns',
      'Refrigerant top-ups',
      'AC capacitor replacements',
      'Split system installations',
    ],
    pool: [
      'Emergency pump repairs',
      'Water quality issues',
      'Equipment breakdowns from heavy use',
      'Automation system failures',
    ],
  },

  // February - Late summer
  2: {
    electrician: [
      'AC electrical issues',
      'Pool equipment repairs',
      'Outdoor lighting maintenance',
      'Switchboard upgrades',
    ],
    plumber: [
      'Pool plumbing repairs',
      'Irrigation system fixes',
      'Tap washer replacements',
      'Leak detection services',
    ],
    hvac: [
      'AC repairs and servicing',
      'Filter cleaning and replacement',
      'Duct cleaning services',
      'System efficiency checks',
    ],
    pool: [
      'Filter cleaning and replacement',
      'Chlorinator servicing',
      'Pump bearing replacements',
      'Salt cell cleaning',
    ],
  },

  // March - Autumn begins
  3: {
    electrician: [
      'General electrical maintenance',
      'LED lighting upgrades',
      'Safety switch testing',
      'Hot water system wiring',
    ],
    plumber: [
      'General plumbing maintenance',
      'Gutter cleaning before winter',
      'Hot water servicing',
      'Drainage checks',
    ],
    hvac: [
      'Post-summer AC maintenance',
      'Heating system preparation',
      'Duct sealing before winter',
      'Thermostat upgrades',
    ],
    pool: [
      'End of season maintenance',
      'Equipment winterization',
      'Pool cover installation',
      'Chemical balance adjustments',
    ],
  },

  // April-May - Mid autumn
  4: {
    electrician: [
      'Indoor lighting upgrades',
      'Heating system preparation',
      'Smoke alarm testing',
      'Home automation setup',
    ],
    plumber: [
      'Hot water system servicing',
      'Gutter and downpipe repairs',
      'Internal plumbing maintenance',
      'Bathroom renovations',
    ],
    hvac: [
      'Heating system servicing',
      'Gas heater safety checks',
      'Reverse cycle prep for winter',
      'Duct insulation checks',
    ],
    pool: [
      'Pool winterization',
      'Equipment storage prep',
      'Off-season maintenance',
      'Cover repairs',
    ],
  },

  5: {
    electrician: [
      'Heating electrical prep',
      'Indoor lighting projects',
      'Electrical safety audits',
      'EV charger installations',
    ],
    plumber: [
      'Hot water repairs',
      'Roof and gutter maintenance',
      'Kitchen and bathroom upgrades',
      'Gas fitting for heating',
    ],
    hvac: [
      'Gas heater installations',
      'Ducted heating prep',
      'Heat pump servicing',
      'Winter system checks',
    ],
    pool: [
      'Minimal pool work',
      'Equipment repairs off-season',
      'Planning summer upgrades',
      'Pool blanket installation',
    ],
  },

  // June-August - Winter
  6: {
    electrician: [
      'Heating electrical faults',
      'Hot water system repairs',
      'Indoor renovation work',
      'Lighting upgrades',
    ],
    plumber: [
      'Hot water emergencies',
      'Burst pipe repairs',
      'Blocked drain clearing',
      'Gas heater plumbing',
    ],
    hvac: [
      'Emergency heating repairs',
      'Gas heater servicing',
      'Ducted heating maintenance',
      'Reverse cycle optimization',
    ],
    pool: [
      'Minimal maintenance',
      'Equipment repairs',
      'Off-season upgrades',
      'Planning for spring',
    ],
  },

  7: {
    electrician: [
      'Heating system repairs',
      'Hot water replacements',
      'Indoor electrical work',
      'Home theatre installations',
    ],
    plumber: [
      'Hot water breakdowns',
      'Leaking tap repairs',
      'Internal pipe repairs',
      'Bathroom renovations',
    ],
    hvac: [
      'Heating breakdowns',
      'Gas heater repairs',
      'Insufficient heating issues',
      'System upgrades',
    ],
    pool: [
      'Equipment maintenance',
      'Winter cover repairs',
      'Planning spring startup',
      'Pump motor rebuilds',
    ],
  },

  8: {
    electrician: [
      'Late winter heating issues',
      'Hot water maintenance',
      'Spring prep electrical work',
      'Outdoor lighting prep',
    ],
    plumber: [
      'Hot water servicing',
      'General maintenance',
      'Pool plumbing prep',
      'Garden tap repairs',
    ],
    hvac: [
      'End of winter servicing',
      'Spring system changeover',
      'Filter replacements',
      'AC pre-season checks',
    ],
    pool: [
      'Spring startup preparation',
      'Equipment servicing',
      'Pool opening planning',
      'Chemical preparation',
    ],
  },

  // September-November - Spring
  9: {
    electrician: [
      'Pool equipment startup',
      'Outdoor lighting projects',
      'AC preparation',
      'Garden electrical work',
    ],
    plumber: [
      'Pool opening plumbing',
      'Garden irrigation startup',
      'Outdoor tap servicing',
      'General maintenance',
    ],
    hvac: [
      'Spring AC servicing',
      'Filter cleaning',
      'Pre-summer preparation',
      'System optimization',
    ],
    pool: [
      'Pool opening services',
      'Equipment startup',
      'Chemical balancing',
      'Leak detection',
    ],
  },

  10: {
    electrician: [
      'AC electrical prep',
      'Pool pump installations',
      'Outdoor entertainment setup',
      'Ceiling fan installations',
    ],
    plumber: [
      'Pool plumbing work',
      'Irrigation repairs',
      'Outdoor plumbing prep',
      'Leak repairs',
    ],
    hvac: [
      'AC servicing peak',
      'Pre-summer maintenance',
      'Emergency AC prep',
      'New installations',
    ],
    pool: [
      'Pre-summer servicing',
      'Equipment upgrades',
      'Automation installations',
      'Chemical system setup',
    ],
  },

  11: {
    electrician: [
      'AC urgent servicing',
      'Pool equipment electrical',
      'Outdoor area lighting',
      'Holiday prep work',
    ],
    plumber: [
      'Pool plumbing urgent work',
      'Irrigation final checks',
      'Outdoor tap upgrades',
      'Summer prep plumbing',
    ],
    hvac: [
      'Emergency AC servicing',
      'Last-minute installations',
      'System upgrades',
      'Efficiency optimization',
    ],
    pool: [
      'High demand servicing',
      'Equipment rush jobs',
      'Pre-holiday preparations',
      'Urgent repairs',
    ],
  },
};

/**
 * Get current seasonal context for Perth
 */
export function getCurrentSeasonalContext(date?: Date): SeasonalContext {
  const now = date || new Date();
  const month = now.getMonth() + 1; // 1-12

  // Determine season
  let season: 'summer' | 'autumn' | 'winter' | 'spring' = 'summer';
  let temperature: 'hot' | 'warm' | 'mild' | 'cool' = 'hot';

  for (const [seasonName, data] of Object.entries(PERTH_SEASONS)) {
    if (data.months.includes(month)) {
      season = seasonName as 'summer' | 'autumn' | 'winter' | 'spring';
      temperature = data.temp as 'hot' | 'warm' | 'mild' | 'cool';
      break;
    }
  }

  // Determine demand level
  const peakMonths = [12, 1, 2, 6, 7]; // Summer and winter peaks
  const highMonths = [11, 3, 8];
  const demandLevel = peakMonths.includes(month)
    ? 'peak'
    : highMonths.includes(month)
    ? 'high'
    : month === 10
    ? 'moderate'
    : 'low';

  // Get common issues for the month
  const commonIssues = getCommonIssues(month, season);

  // Get preventative tips
  const preventativeTips = getPreventativeTips(month, season);

  // Get urgency factors
  const urgencyFactors = getUrgencyFactors(month, season, temperature);

  return {
    season,
    month,
    monthName: now.toLocaleString('en-AU', { month: 'long' }),
    temperature,
    demandLevel,
    commonIssues,
    preventativeTips,
    urgencyFactors,
  };
}

/**
 * Get seasonal service priorities for a trade
 */
export function getSeasonalPriorities(
  tradeType: 'electrician' | 'plumber' | 'hvac' | 'pool',
  month?: number
): string[] {
  const currentMonth = month || new Date().getMonth() + 1;
  return SEASONAL_PRIORITIES[currentMonth]?.[tradeType] || [];
}

/**
 * Get seasonal greeting message
 */
export function getSeasonalGreeting(context?: SeasonalContext): string {
  const ctx = context || getCurrentSeasonalContext();

  const greetings: Record<string, string[]> = {
    summer: [
      "G'day! Keeping cool in this Perth heat?",
      "G'day! Hope you're staying cool today.",
      "G'day! Bit of a scorcher today, hey?",
    ],
    autumn: [
      "G'day! Nice autumn weather we're having.",
      "G'day! Beautiful Perth autumn day.",
      "G'day! Perfect time of year in Perth.",
    ],
    winter: [
      "G'day! Staying warm in this Perth winter?",
      "G'day! Not too cold for Perth today.",
      "G'day! Typical Perth winter day.",
    ],
    spring: [
      "G'day! Beautiful spring day in Perth.",
      "G'day! Perfect Perth weather today.",
      "G'day! Lovely spring weather we're having.",
    ],
  };

  const options = greetings[ctx.season];
  return options[Math.floor(Math.random() * options.length)];
}

/**
 * Get common issues for month and season
 */
function getCommonIssues(month: number, season: string): string[] {
  const issues: Record<string, string[]> = {
    summer: [
      'AC breakdowns from heat',
      'Pool equipment failures',
      'Burst pipes from ground movement',
      'Electrical overloads from cooling',
    ],
    autumn: [
      'General maintenance backlog',
      'Gutter blockages',
      'Hot water inefficiency',
      'Heating preparation issues',
    ],
    winter: [
      'Hot water system failures',
      'Heating electrical faults',
      'Burst pipes from cold',
      'Blocked drains',
    ],
    spring: [
      'AC pre-season failures',
      'Pool opening issues',
      'Irrigation system faults',
      'Outdoor equipment startup problems',
    ],
  };

  return issues[season] || [];
}

/**
 * Get preventative tips for season
 */
function getPreventativeTips(month: number, season: string): string[] {
  const tips: Record<string, string[]> = {
    summer: [
      'Service AC before peak heat',
      'Check pool equipment regularly',
      'Monitor electrical load during heatwaves',
      'Ensure adequate water pressure',
    ],
    autumn: [
      'Clean gutters before winter',
      'Service hot water system',
      'Check heating before winter',
      'Winterize pool equipment',
    ],
    winter: [
      'Lag exposed pipes',
      'Service heating systems',
      'Check hot water anode',
      'Clear drainage systems',
    ],
    spring: [
      'Service AC before summer',
      'Check pool equipment',
      'Test irrigation systems',
      'Inspect outdoor electrics',
    ],
  };

  return tips[season] || [];
}

/**
 * Get urgency factors for season
 */
function getUrgencyFactors(month: number, season: string, temp: string): string[] {
  const factors: Record<string, string[]> = {
    summer: [
      'High heat - AC failures are emergencies',
      'Peak demand - longer wait times',
      'Pool season - equipment critical',
      'Heatwave risks - electrical safety',
    ],
    autumn: [
      'Moderate urgency',
      'Good availability',
      'Pre-winter preparation time',
      'Planning opportunity',
    ],
    winter: [
      'Hot water failures urgent',
      'Heating issues priority',
      'Burst pipes emergency',
      'Indoor work preferred',
    ],
    spring: [
      'AC servicing recommended',
      'Pool opening time-sensitive',
      'Moderate demand levels',
      'Good weather for outdoor work',
    ],
  };

  return factors[season] || [];
}

/**
 * Adjust urgency based on seasonal context
 */
export function adjustUrgencyForSeason(
  baseUrgency: 'emergency' | 'urgent' | 'standard',
  serviceType: string,
  context?: SeasonalContext
): 'emergency' | 'urgent' | 'standard' {
  const ctx = context || getCurrentSeasonalContext();

  // Summer AC issues are more urgent
  if (
    ctx.season === 'summer' &&
    ctx.temperature === 'hot' &&
    (serviceType.includes('AC') ||
      serviceType.includes('air con') ||
      serviceType.includes('cooling'))
  ) {
    if (baseUrgency === 'standard') return 'urgent';
  }

  // Winter heating/hot water issues are more urgent
  if (
    ctx.season === 'winter' &&
    (serviceType.includes('heating') ||
      serviceType.includes('hot water') ||
      serviceType.includes('heater'))
  ) {
    if (baseUrgency === 'standard') return 'urgent';
  }

  return baseUrgency;
}

/**
 * Get seasonal availability message
 */
export function getSeasonalAvailabilityMessage(
  context?: SeasonalContext
): string | null {
  const ctx = context || getCurrentSeasonalContext();

  if (ctx.demandLevel === 'peak') {
    return `We're experiencing peak ${ctx.season} demand. We'll do our best to get to you quickly.`;
  }

  if (ctx.demandLevel === 'high') {
    return `It's a busy time with ${ctx.season} work, but we should be able to fit you in soon.`;
  }

  return null;
}
