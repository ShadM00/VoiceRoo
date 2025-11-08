/**
 * Global Location System
 * Supports suburbs/cities worldwide, starting with Perth, Australia
 */

export interface Location {
  id: number;
  name: string;
  postcode: string;
  city: string;
  state?: string;
  country: string;
  countryCode: string;
  zone: 'inner' | 'middle' | 'outer';
  lat: number;
  lng: number;
  population?: number;
  medianIncome?: number;
  isPriority: boolean;
  timezone: string;
}

export interface RegionConfig {
  code: string;
  name: string;
  country: string;
  countryCode: string;
  defaultTimezone: string;
  currency: string;
  distanceUnit: 'km' | 'mi';
  phoneFormat: RegExp;
  postcodeFormat: RegExp;
}

/**
 * Supported regions configuration
 */
export const REGIONS: Record<string, RegionConfig> = {
  // Australia
  'AU-WA': {
    code: 'AU-WA',
    name: 'Perth, Western Australia',
    country: 'Australia',
    countryCode: 'AU',
    defaultTimezone: 'Australia/Perth',
    currency: 'AUD',
    distanceUnit: 'km',
    phoneFormat: /^(\+61|0)[2-478]\d{8}$/,
    postcodeFormat: /^6\d{3}$/,
  },
  'AU-NSW': {
    code: 'AU-NSW',
    name: 'Sydney, New South Wales',
    country: 'Australia',
    countryCode: 'AU',
    defaultTimezone: 'Australia/Sydney',
    currency: 'AUD',
    distanceUnit: 'km',
    phoneFormat: /^(\+61|0)[2-478]\d{8}$/,
    postcodeFormat: /^2\d{3}$/,
  },
  'AU-VIC': {
    code: 'AU-VIC',
    name: 'Melbourne, Victoria',
    country: 'Australia',
    countryCode: 'AU',
    defaultTimezone: 'Australia/Melbourne',
    currency: 'AUD',
    distanceUnit: 'km',
    phoneFormat: /^(\+61|0)[2-478]\d{8}$/,
    postcodeFormat: /^3\d{3}$/,
  },
  'AU-QLD': {
    code: 'AU-QLD',
    name: 'Brisbane, Queensland',
    country: 'Australia',
    countryCode: 'AU',
    defaultTimezone: 'Australia/Brisbane',
    currency: 'AUD',
    distanceUnit: 'km',
    phoneFormat: /^(\+61|0)[2-478]\d{8}$/,
    postcodeFormat: /^4\d{3}$/,
  },

  // United States
  'US-CA': {
    code: 'US-CA',
    name: 'California, USA',
    country: 'United States',
    countryCode: 'US',
    defaultTimezone: 'America/Los_Angeles',
    currency: 'USD',
    distanceUnit: 'mi',
    phoneFormat: /^(\+1|1)?[2-9]\d{9}$/,
    postcodeFormat: /^9\d{4}$/,
  },
  'US-NY': {
    code: 'US-NY',
    name: 'New York, USA',
    country: 'United States',
    countryCode: 'US',
    defaultTimezone: 'America/New_York',
    currency: 'USD',
    distanceUnit: 'mi',
    phoneFormat: /^(\+1|1)?[2-9]\d{9}$/,
    postcodeFormat: /^1\d{4}$/,
  },

  // United Kingdom
  'GB-LDN': {
    code: 'GB-LDN',
    name: 'London, UK',
    country: 'United Kingdom',
    countryCode: 'GB',
    defaultTimezone: 'Europe/London',
    currency: 'GBP',
    distanceUnit: 'mi',
    phoneFormat: /^(\+44|0)[1-9]\d{9}$/,
    postcodeFormat: /^[A-Z]{1,2}\d{1,2}[A-Z]?\s?\d[A-Z]{2}$/,
  },

  // Canada
  'CA-ON': {
    code: 'CA-ON',
    name: 'Toronto, Ontario',
    country: 'Canada',
    countryCode: 'CA',
    defaultTimezone: 'America/Toronto',
    currency: 'CAD',
    distanceUnit: 'km',
    phoneFormat: /^(\+1|1)?[2-9]\d{9}$/,
    postcodeFormat: /^[ABCEGHJ-NPRSTVXY]\d[A-Z]\s?\d[A-Z]\d$/,
  },
};

/**
 * Get region config by code
 */
export function getRegionConfig(regionCode: string): RegionConfig | undefined {
  return REGIONS[regionCode];
}

/**
 * Get region by country code
 */
export function getRegionsByCountry(countryCode: string): RegionConfig[] {
  return Object.values(REGIONS).filter(r => r.countryCode === countryCode);
}

/**
 * Detect region from phone number
 */
export function detectRegionFromPhone(phone: string): RegionConfig | undefined {
  const cleaned = phone.replace(/\D/g, '');

  for (const region of Object.values(REGIONS)) {
    if (region.phoneFormat.test(phone)) {
      return region;
    }
  }

  return undefined;
}

/**
 * Detect region from postcode
 */
export function detectRegionFromPostcode(postcode: string): RegionConfig | undefined {
  for (const region of Object.values(REGIONS)) {
    if (region.postcodeFormat.test(postcode)) {
      return region;
    }
  }

  return undefined;
}

/**
 * Format phone number for region
 */
export function formatPhoneNumber(phone: string, regionCode: string): string {
  const region = REGIONS[regionCode];
  if (!region) return phone;

  const cleaned = phone.replace(/\D/g, '');

  switch (region.countryCode) {
    case 'AU':
      // Australian: +61 4XX XXX XXX or +61 X XXXX XXXX
      if (cleaned.startsWith('04') && cleaned.length === 10) {
        return `+61 ${cleaned.substring(1, 4)} ${cleaned.substring(4, 7)} ${cleaned.substring(7)}`;
      }
      if (cleaned.startsWith('0') && cleaned.length === 10) {
        return `+61 ${cleaned.substring(1, 2)} ${cleaned.substring(2, 6)} ${cleaned.substring(6)}`;
      }
      break;

    case 'US':
    case 'CA':
      // North America: +1 (XXX) XXX-XXXX
      if (cleaned.length === 10) {
        return `+1 (${cleaned.substring(0, 3)}) ${cleaned.substring(3, 6)}-${cleaned.substring(6)}`;
      }
      break;

    case 'GB':
      // UK: +44 XXXX XXXXXX
      if (cleaned.length === 11 && cleaned.startsWith('0')) {
        return `+44 ${cleaned.substring(1, 5)} ${cleaned.substring(5)}`;
      }
      break;
  }

  return phone;
}

/**
 * Calculate distance between two coordinates
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
  unit: 'km' | 'mi' = 'km'
): number {
  const R = unit === 'km' ? 6371 : 3959; // Earth radius in km or miles
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Get current time in location's timezone
 */
export function getCurrentTimeInTimezone(timezone: string): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: timezone }));
}

/**
 * Get time of day for greeting
 */
export function getTimeOfDay(timezone: string): 'morning' | 'afternoon' | 'evening' {
  const date = getCurrentTimeInTimezone(timezone);
  const hour = date.getHours();

  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

/**
 * Validate location data
 */
export function validateLocation(location: Partial<Location>): string[] {
  const errors: string[] = [];

  if (!location.name) errors.push('Location name is required');
  if (!location.city) errors.push('City is required');
  if (!location.country) errors.push('Country is required');
  if (!location.countryCode) errors.push('Country code is required');
  if (!location.postcode) errors.push('Postcode is required');
  if (location.lat === undefined || location.lat < -90 || location.lat > 90) {
    errors.push('Valid latitude is required');
  }
  if (location.lng === undefined || location.lng < -180 || location.lng > 180) {
    errors.push('Valid longitude is required');
  }

  return errors;
}

/**
 * Get location by postcode from database
 * This is a placeholder - actual implementation should query Supabase
 */
export async function getLocationByPostcode(postcode: string, city?: string): Promise<any | null> {
  // This function needs Supabase client which creates a circular dependency
  // It should be called from API routes that have access to Supabase
  // For now, return null to prevent build errors
  return null;
}
