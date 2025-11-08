/**
 * Regional Configuration System
 * Manages region-specific settings and defaults
 */

export interface RegionSettings {
  // Identity
  code: string;
  name: string;
  country: string;
  countryCode: string;

  // Localization
  timezone: string;
  currency: string;
  currencySymbol: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';

  // Units & Formats
  distanceUnit: 'km' | 'mi';
  temperatureUnit: 'C' | 'F';
  phoneFormat: string; // Display format template
  postcodeFormat: string; // Validation regex

  // Voice & Language
  languageCode: string;
  accentCode: string; // For TTS
  voicePreferences: {
    defaultMaleVoiceId?: string;
    defaultFemaleVoiceId?: string;
    speed: number;
    stability: number;
  };

  // Business Defaults
  businessDefaults: {
    standardHourlyRate: number;
    standardCalloutFee: number;
    emergencyMultiplier: number;
    maxTravelDistance: number;
  };

  // Compliance & Legal
  taxName: string; // GST, VAT, Sales Tax, etc.
  taxRate: number;
  licenseRequired: boolean;
  licenseFormat?: string;
}

/**
 * Global region configurations
 */
export const REGION_SETTINGS: Record<string, RegionSettings> = {
  // Australia - Perth, WA
  'AU-WA': {
    code: 'AU-WA',
    name: 'Perth, Western Australia',
    country: 'Australia',
    countryCode: 'AU',
    timezone: 'Australia/Perth',
    currency: 'AUD',
    currencySymbol: '$',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '12h',
    distanceUnit: 'km',
    temperatureUnit: 'C',
    phoneFormat: '+61 4XX XXX XXX',
    postcodeFormat: '^6\\d{3}$',
    languageCode: 'en-AU',
    accentCode: 'en-AU',
    voicePreferences: {
      defaultMaleVoiceId: 'pNInz6obpgDQGcFmaJgB',
      defaultFemaleVoiceId: 'EXAVITQu4vr4xnSDxMaL',
      speed: 1.0,
      stability: 0.5,
    },
    businessDefaults: {
      standardHourlyRate: 120,
      standardCalloutFee: 95,
      emergencyMultiplier: 1.5,
      maxTravelDistance: 50,
    },
    taxName: 'GST',
    taxRate: 0.10,
    licenseRequired: true,
    licenseFormat: 'EC\\d{6}', // Electrical Contractor License
  },

  // Australia - Sydney, NSW
  'AU-NSW': {
    code: 'AU-NSW',
    name: 'Sydney, New South Wales',
    country: 'Australia',
    countryCode: 'AU',
    timezone: 'Australia/Sydney',
    currency: 'AUD',
    currencySymbol: '$',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '12h',
    distanceUnit: 'km',
    temperatureUnit: 'C',
    phoneFormat: '+61 4XX XXX XXX',
    postcodeFormat: '^2\\d{3}$',
    languageCode: 'en-AU',
    accentCode: 'en-AU',
    voicePreferences: {
      speed: 1.0,
      stability: 0.5,
    },
    businessDefaults: {
      standardHourlyRate: 130,
      standardCalloutFee: 100,
      emergencyMultiplier: 1.5,
      maxTravelDistance: 50,
    },
    taxName: 'GST',
    taxRate: 0.10,
    licenseRequired: true,
  },

  // United States - California
  'US-CA': {
    code: 'US-CA',
    name: 'California, USA',
    country: 'United States',
    countryCode: 'US',
    timezone: 'America/Los_Angeles',
    currency: 'USD',
    currencySymbol: '$',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    distanceUnit: 'mi',
    temperatureUnit: 'F',
    phoneFormat: '+1 (XXX) XXX-XXXX',
    postcodeFormat: '^9\\d{4}$',
    languageCode: 'en-US',
    accentCode: 'en-US',
    voicePreferences: {
      speed: 1.0,
      stability: 0.5,
    },
    businessDefaults: {
      standardHourlyRate: 100,
      standardCalloutFee: 75,
      emergencyMultiplier: 2.0,
      maxTravelDistance: 30,
    },
    taxName: 'Sales Tax',
    taxRate: 0.0725,
    licenseRequired: true,
    licenseFormat: 'C-\\d+',
  },

  // United Kingdom - London
  'GB-LDN': {
    code: 'GB-LDN',
    name: 'London, United Kingdom',
    country: 'United Kingdom',
    countryCode: 'GB',
    timezone: 'Europe/London',
    currency: 'GBP',
    currencySymbol: '£',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    distanceUnit: 'mi',
    temperatureUnit: 'C',
    phoneFormat: '+44 XXXX XXXXXX',
    postcodeFormat: '^[A-Z]{1,2}\\d{1,2}[A-Z]?\\s?\\d[A-Z]{2}$',
    languageCode: 'en-GB',
    accentCode: 'en-GB',
    voicePreferences: {
      speed: 0.95,
      stability: 0.6,
    },
    businessDefaults: {
      standardHourlyRate: 65,
      standardCalloutFee: 50,
      emergencyMultiplier: 1.5,
      maxTravelDistance: 25,
    },
    taxName: 'VAT',
    taxRate: 0.20,
    licenseRequired: true,
  },

  // Canada - Toronto, ON
  'CA-ON': {
    code: 'CA-ON',
    name: 'Toronto, Ontario',
    country: 'Canada',
    countryCode: 'CA',
    timezone: 'America/Toronto',
    currency: 'CAD',
    currencySymbol: '$',
    dateFormat: 'YYYY-MM-DD',
    timeFormat: '12h',
    distanceUnit: 'km',
    temperatureUnit: 'C',
    phoneFormat: '+1 (XXX) XXX-XXXX',
    postcodeFormat: '^[ABCEGHJ-NPRSTVXY]\\d[A-Z]\\s?\\d[A-Z]\\d$',
    languageCode: 'en-CA',
    accentCode: 'en-US',
    voicePreferences: {
      speed: 1.0,
      stability: 0.5,
    },
    businessDefaults: {
      standardHourlyRate: 95,
      standardCalloutFee: 70,
      emergencyMultiplier: 1.5,
      maxTravelDistance: 40,
    },
    taxName: 'HST',
    taxRate: 0.13,
    licenseRequired: true,
  },
};

/**
 * Get region settings by code
 */
export function getRegionSettings(regionCode: string): RegionSettings {
  return REGION_SETTINGS[regionCode] || REGION_SETTINGS['AU-WA']; // Default to Perth
}

/**
 * Get all regions for a country
 */
export function getRegionsByCountry(countryCode: string): RegionSettings[] {
  return Object.values(REGION_SETTINGS).filter(r => r.countryCode === countryCode);
}

/**
 * Detect region from business phone number
 */
export function detectRegionFromPhone(phone: string): RegionSettings | null {
  const cleaned = phone.replace(/\D/g, '');

  // Australian numbers
  if (cleaned.startsWith('61') || (cleaned.startsWith('0') && cleaned.length === 10)) {
    // Detect state by area code
    const areaCode = cleaned.startsWith('61') ? cleaned.substring(2, 3) : cleaned.substring(1, 2);

    switch (areaCode) {
      case '8': return REGION_SETTINGS['AU-WA']; // Perth
      case '2': return REGION_SETTINGS['AU-NSW']; // Sydney
      default: return REGION_SETTINGS['AU-WA'];
    }
  }

  // US/Canada numbers
  if (cleaned.startsWith('1') || cleaned.length === 10) {
    return REGION_SETTINGS['US-CA']; // Default to California
  }

  // UK numbers
  if (cleaned.startsWith('44')) {
    return REGION_SETTINGS['GB-LDN'];
  }

  return null;
}

/**
 * Format currency for region
 */
export function formatCurrency(amount: number, regionCode: string): string {
  const region = getRegionSettings(regionCode);

  return new Intl.NumberFormat(region.languageCode, {
    style: 'currency',
    currency: region.currency,
  }).format(amount);
}

/**
 * Format date for region
 */
export function formatDate(date: Date, regionCode: string): string {
  const region = getRegionSettings(regionCode);

  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: region.timezone,
  };

  return new Intl.DateTimeFormat(region.languageCode, options).format(date);
}

/**
 * Format time for region
 */
export function formatTime(date: Date, regionCode: string): string {
  const region = getRegionSettings(regionCode);

  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: region.timeFormat === '12h',
    timeZone: region.timezone,
  };

  return new Intl.DateTimeFormat(region.languageCode, options).format(date);
}

/**
 * Calculate price with tax
 */
export function calculatePriceWithTax(price: number, regionCode: string): {
  subtotal: number;
  tax: number;
  total: number;
  taxName: string;
} {
  const region = getRegionSettings(regionCode);
  const tax = price * region.taxRate;

  return {
    subtotal: price,
    tax,
    total: price + tax,
    taxName: region.taxName,
  };
}

/**
 * Validate phone number for region
 */
export function validatePhoneNumber(phone: string, regionCode: string): boolean {
  const region = getRegionSettings(regionCode);

  // Basic validation using country patterns
  const patterns: Record<string, RegExp> = {
    'AU': /^(\+61|0)[2-478]\d{8}$/,
    'US': /^(\+1|1)?[2-9]\d{9}$/,
    'GB': /^(\+44|0)[1-9]\d{9}$/,
    'CA': /^(\+1|1)?[2-9]\d{9}$/,
  };

  const pattern = patterns[region.countryCode];
  return pattern ? pattern.test(phone.replace(/\s/g, '')) : false;
}

/**
 * Validate postcode for region
 */
export function validatePostcode(postcode: string, regionCode: string): boolean {
  const region = getRegionSettings(regionCode);
  const regex = new RegExp(region.postcodeFormat);
  return regex.test(postcode);
}

/**
 * Get supported regions list
 */
export function getSupportedRegions(): RegionSettings[] {
  return Object.values(REGION_SETTINGS);
}

/**
 * Check if region is supported
 */
export function isRegionSupported(regionCode: string): boolean {
  return regionCode in REGION_SETTINGS;
}
