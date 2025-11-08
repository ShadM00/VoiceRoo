/**
 * Customer Database and History Tracking
 *
 * Features:
 * - Customer profile management
 * - Call history tracking
 * - Appointment history
 * - Customer preferences and notes
 * - Loyalty tracking (repeat customer identification)
 */

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Appointment, Call } from '@/lib/types/database';

// ============================================================================
// Types
// ============================================================================

export interface CustomerProfile {
  phone: string; // Primary identifier
  name: string;
  email?: string;
  addresses: CustomerAddress[];
  preferences?: CustomerPreferences;
  stats: CustomerStats;
  firstContactDate: string;
  lastContactDate: string;
  totalRevenue: number;
  isVIP: boolean;
}

export interface CustomerAddress {
  address: string;
  suburb: string;
  postcode?: string;
  isPrimary: boolean;
  label?: string; // "Home", "Business", etc.
}

export interface CustomerPreferences {
  preferredTimeOfDay?: 'morning' | 'afternoon' | 'evening';
  preferredDays?: string[]; // ["monday", "tuesday"]
  specialInstructions?: string;
  communicationPreference?: 'sms' | 'call' | 'email';
}

export interface CustomerStats {
  totalCalls: number;
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  averageJobValue: number;
  noShowCount: number;
}

export interface CustomerHistory {
  profile: CustomerProfile;
  recentCalls: Call[];
  recentAppointments: Appointment[];
}

// ============================================================================
// Customer Profile Management
// ============================================================================

/**
 * Get or create customer profile
 * Phone number is the primary identifier
 */
export async function getCustomerProfile(
  businessId: number,
  phone: string
): Promise<CustomerProfile | null> {
  const supabase = createServerSupabaseClient();

  // Normalize phone number
  const normalizedPhone = normalizePhoneNumber(phone);

  // Get all calls from this customer
  const { data: calls } = await supabase
    .from('calls')
    .select('*')
    .eq('business_id', businessId)
    .eq('caller_phone', normalizedPhone)
    .order('call_timestamp', { ascending: false });

  // Get all appointments from this customer
  const { data: appointments } = await supabase
    .from('appointments')
    .select('*')
    .eq('business_id', businessId)
    .eq('customer_phone', normalizedPhone)
    .order('created_at', { ascending: false });

  if (!calls?.length && !appointments?.length) {
    return null; // New customer
  }

  // Build profile from historical data
  const allContacts = [
    ...(calls || []).map(c => ({ date: c.call_timestamp, name: '', email: '' })),
    ...(appointments || []).map(a => ({
      date: a.created_at,
      name: a.customer_name,
      email: a.customer_email || ''
    }))
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const firstContact = allContacts[0];
  const lastContact = allContacts[allContacts.length - 1];

  // Extract customer name and email from most recent appointment
  const latestAppointment = appointments?.[0];
  const customerName = latestAppointment?.customer_name ||
    appointments?.find(a => a.customer_name)?.customer_name ||
    'Unknown';
  const customerEmail = latestAppointment?.customer_email ||
    appointments?.find(a => a.customer_email)?.customer_email;

  // Extract unique addresses
  const addresses: CustomerAddress[] = [];
  const addressMap = new Map<string, boolean>();

  appointments?.forEach((apt, index) => {
    if (apt.customer_address && !addressMap.has(apt.customer_address)) {
      addresses.push({
        address: apt.customer_address,
        suburb: apt.customer_suburb,
        isPrimary: index === 0, // Most recent is primary
        label: index === 0 ? 'Primary' : undefined
      });
      addressMap.set(apt.customer_address, true);
    }
  });

  // Calculate stats
  const completedApts = appointments?.filter(a => a.status === 'completed') || [];
  const cancelledApts = appointments?.filter(a => a.status === 'cancelled') || [];

  const totalRevenue = completedApts.reduce((sum, apt) =>
    sum + (apt.final_price || apt.quoted_price || 0), 0
  );

  const averageJobValue = completedApts.length > 0
    ? totalRevenue / completedApts.length
    : 0;

  const stats: CustomerStats = {
    totalCalls: calls?.length || 0,
    totalAppointments: appointments?.length || 0,
    completedAppointments: completedApts.length,
    cancelledAppointments: cancelledApts.length,
    averageJobValue,
    noShowCount: 0 // TODO: Track no-shows separately
  };

  // VIP status: 3+ completed appointments or $2000+ revenue
  const isVIP = completedApts.length >= 3 || totalRevenue >= 2000;

  return {
    phone: normalizedPhone,
    name: customerName,
    email: customerEmail,
    addresses,
    stats,
    firstContactDate: firstContact.date,
    lastContactDate: lastContact.date,
    totalRevenue,
    isVIP
  };
}

/**
 * Get full customer history (profile + recent activity)
 */
export async function getCustomerHistory(
  businessId: number,
  phone: string,
  limit: number = 10
): Promise<CustomerHistory | null> {
  const supabase = createServerSupabaseClient();
  const normalizedPhone = normalizePhoneNumber(phone);

  // Get profile
  const profile = await getCustomerProfile(businessId, normalizedPhone);

  if (!profile) {
    return null;
  }

  // Get recent calls
  const { data: recentCalls } = await supabase
    .from('calls')
    .select('*')
    .eq('business_id', businessId)
    .eq('caller_phone', normalizedPhone)
    .order('call_timestamp', { ascending: false })
    .limit(limit);

  // Get recent appointments
  const { data: recentAppointments } = await supabase
    .from('appointments')
    .select('*')
    .eq('business_id', businessId)
    .eq('customer_phone', normalizedPhone)
    .order('created_at', { ascending: false })
    .limit(limit);

  return {
    profile,
    recentCalls: recentCalls || [],
    recentAppointments: recentAppointments || []
  };
}

/**
 * Update customer preferences
 */
export async function updateCustomerPreferences(
  businessId: number,
  phone: string,
  preferences: Partial<CustomerPreferences>
): Promise<boolean> {
  // For now, store preferences in the most recent appointment's notes
  // In production, you'd want a dedicated customer_profiles table
  const supabase = createServerSupabaseClient();
  const normalizedPhone = normalizePhoneNumber(phone);

  const { data: latestApt } = await supabase
    .from('appointments')
    .select('*')
    .eq('business_id', businessId)
    .eq('customer_phone', normalizedPhone)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (!latestApt) {
    return false;
  }

  const prefsString = JSON.stringify(preferences);
  const updatedNotes = latestApt.internal_notes
    ? `${latestApt.internal_notes}\n[Preferences: ${prefsString}]`
    : `[Preferences: ${prefsString}]`;

  const { error } = await supabase
    .from('appointments')
    .update({ internal_notes: updatedNotes })
    .eq('id', latestApt.id);

  return !error;
}

// ============================================================================
// Customer Search and Lookup
// ============================================================================

/**
 * Search customers by name, phone, or address
 */
export async function searchCustomers(
  businessId: number,
  query: string
): Promise<CustomerProfile[]> {
  const supabase = createServerSupabaseClient();

  // Search in appointments table
  const { data: appointments } = await supabase
    .from('appointments')
    .select('*')
    .eq('business_id', businessId)
    .or(`customer_name.ilike.%${query}%,customer_phone.ilike.%${query}%,customer_address.ilike.%${query}%`)
    .order('created_at', { ascending: false })
    .limit(20);

  if (!appointments || appointments.length === 0) {
    return [];
  }

  // Group by phone number (unique customers)
  const customerMap = new Map<string, any>();

  for (const apt of appointments) {
    const normalizedPhone = normalizePhoneNumber(apt.customer_phone);
    if (!customerMap.has(normalizedPhone)) {
      customerMap.set(normalizedPhone, apt);
    }
  }

  // Get full profiles for each unique customer
  const profiles: CustomerProfile[] = [];

  for (const phone of customerMap.keys()) {
    const profile = await getCustomerProfile(businessId, phone);
    if (profile) {
      profiles.push(profile);
    }
  }

  return profiles;
}

/**
 * Get list of recent customers
 */
export async function getRecentCustomers(
  businessId: number,
  limit: number = 20
): Promise<CustomerProfile[]> {
  const supabase = createServerSupabaseClient();

  // Get recent appointments
  const { data: appointments } = await supabase
    .from('appointments')
    .select('customer_phone')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (!appointments || appointments.length === 0) {
    return [];
  }

  // Get unique phone numbers
  const uniquePhones = Array.from(
    new Set(appointments.map(a => normalizePhoneNumber(a.customer_phone)))
  );

  // Get profiles
  const profiles: CustomerProfile[] = [];

  for (const phone of uniquePhones) {
    const profile = await getCustomerProfile(businessId, phone);
    if (profile) {
      profiles.push(profile);
    }
  }

  return profiles;
}

/**
 * Get VIP customers (high value repeat customers)
 */
export async function getVIPCustomers(
  businessId: number
): Promise<CustomerProfile[]> {
  const supabase = createServerSupabaseClient();

  // Get all customers with 3+ appointments
  const { data: appointments } = await supabase
    .from('appointments')
    .select('customer_phone')
    .eq('business_id', businessId)
    .eq('status', 'completed');

  if (!appointments || appointments.length === 0) {
    return [];
  }

  // Count appointments per customer
  const phoneCount = new Map<string, number>();

  appointments.forEach(apt => {
    const phone = normalizePhoneNumber(apt.customer_phone);
    phoneCount.set(phone, (phoneCount.get(phone) || 0) + 1);
  });

  // Filter customers with 3+ appointments
  const vipPhones = Array.from(phoneCount.entries())
    .filter(([_, count]) => count >= 3)
    .map(([phone]) => phone);

  // Get full profiles
  const profiles: CustomerProfile[] = [];

  for (const phone of vipPhones) {
    const profile = await getCustomerProfile(businessId, phone);
    if (profile) {
      profiles.push(profile);
    }
  }

  // Sort by total revenue
  return profiles.sort((a, b) => b.totalRevenue - a.totalRevenue);
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Normalize phone number to standard format
 * Australian: +61412345678
 */
export function normalizePhoneNumber(phone: string): string {
  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, '');

  // Handle Australian numbers
  if (cleaned.startsWith('61')) {
    // Already has country code
    return `+${cleaned}`;
  } else if (cleaned.startsWith('0')) {
    // Remove leading 0 and add +61
    return `+61${cleaned.substring(1)}`;
  } else {
    // Assume it's missing country code
    return `+61${cleaned}`;
  }
}

/**
 * Format phone number for display
 * +61412345678 -> 0412 345 678
 */
export function formatPhoneNumber(phone: string): string {
  const normalized = normalizePhoneNumber(phone);

  // Australian format: 0412 345 678
  if (normalized.startsWith('+61')) {
    const local = '0' + normalized.substring(3);
    return local.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
  }

  return phone; // Return as-is for other formats
}
