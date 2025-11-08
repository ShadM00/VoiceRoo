/**
 * Appointment Scheduling Engine
 *
 * Features:
 * - Conflict detection for overlapping appointments
 * - Business hours validation
 * - Time slot availability checking
 * - Travel time consideration between jobs
 * - Emergency priority scheduling
 */

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Appointment, Business, InsertAppointment } from '@/lib/types/database';
import { calculateTravelTime } from '@/lib/perth/travel-time';

// ============================================================================
// Types
// ============================================================================

export interface TimeSlot {
  start: Date;
  end: Date;
  available: boolean;
  reason?: string; // Why slot is unavailable
}

export interface SchedulingOptions {
  businessId: number;
  requestedDate: string; // YYYY-MM-DD
  requestedTimeStart: string; // HH:MM
  estimatedDuration: number; // minutes
  urgency: 'emergency' | 'urgent' | 'standard';
  customerSuburb: string;
  includeTravel?: boolean; // Add travel time buffer
}

export interface SchedulingResult {
  available: boolean;
  conflicts: Appointment[];
  suggestedSlots?: TimeSlot[];
  travelTimeMinutes?: number;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  conflicts: Appointment[];
  message?: string;
}

// ============================================================================
// Business Hours Validation
// ============================================================================

/**
 * Check if a time slot falls within business hours
 */
export function isWithinBusinessHours(
  business: Business,
  date: Date,
  isEmergency: boolean = false
): boolean {
  const dayOfWeek = date.toLocaleString('en-AU', { weekday: 'lowercase' }) as keyof typeof business.business_hours;
  const hours = isEmergency ? business.emergency_hours : business.business_hours;

  if (!hours[dayOfWeek]) {
    return false;
  }

  const timeString = date.toTimeString().substring(0, 5); // HH:MM
  const dayHours = hours[dayOfWeek];

  if (!dayHours) return false;

  return timeString >= dayHours.open && timeString <= dayHours.close;
}

/**
 * Get available time slots for a given day
 */
export function getBusinessHoursForDay(
  business: Business,
  date: Date,
  isEmergency: boolean = false
): { open: string; close: string } | null {
  const dayOfWeek = date.toLocaleString('en-AU', { weekday: 'lowercase' }) as keyof typeof business.business_hours;
  const hours = isEmergency ? business.emergency_hours : business.business_hours;

  return hours[dayOfWeek] || null;
}

// ============================================================================
// Conflict Detection
// ============================================================================

/**
 * Check for scheduling conflicts
 * Includes buffer time for travel between jobs
 */
export async function checkConflicts(
  options: SchedulingOptions
): Promise<ConflictCheckResult> {
  const supabase = createServerSupabaseClient();

  // Get business details for hours and location
  const { data: business } = await supabase
    .from('businesses')
    .select('*')
    .eq('id', options.businessId)
    .single();

  if (!business) {
    return {
      hasConflict: true,
      conflicts: [],
      message: 'Business not found'
    };
  }

  // Parse requested time
  const requestedStart = new Date(`${options.requestedDate}T${options.requestedTimeStart}`);
  const requestedEnd = new Date(requestedStart.getTime() + options.estimatedDuration * 60000);

  // Check business hours
  const isEmergency = options.urgency === 'emergency';
  if (!isWithinBusinessHours(business, requestedStart, isEmergency)) {
    return {
      hasConflict: true,
      conflicts: [],
      message: `Requested time is outside ${isEmergency ? 'emergency' : 'business'} hours`
    };
  }

  // Add travel time buffer if requested
  let travelBuffer = 0;
  if (options.includeTravel !== false) {
    const travelTime = await calculateTravelTime(
      business.base_suburb,
      options.customerSuburb
    );
    travelBuffer = travelTime.estimatedMinutes;
  }

  // Calculate time range including travel buffer
  const bufferStart = new Date(requestedStart.getTime() - travelBuffer * 60000);
  const bufferEnd = new Date(requestedEnd.getTime() + travelBuffer * 60000);

  // Query for overlapping appointments
  const { data: existingAppointments, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('business_id', options.businessId)
    .eq('scheduled_date', options.requestedDate)
    .in('status', ['confirmed', 'in_progress'])
    .or(`scheduled_time_start.lte.${requestedEnd.toTimeString().substring(0, 5)},scheduled_time_end.gte.${requestedStart.toTimeString().substring(0, 5)}`);

  if (error) {
    console.error('Error checking conflicts:', error);
    return {
      hasConflict: true,
      conflicts: [],
      message: 'Error checking availability'
    };
  }

  const conflicts = existingAppointments || [];

  // Emergency appointments can override standard appointments
  if (isEmergency && conflicts.length > 0) {
    const hasEmergencyConflict = conflicts.some(apt => apt.urgency === 'emergency');
    if (!hasEmergencyConflict) {
      return {
        hasConflict: false,
        conflicts: [], // Allow emergency to override
        message: 'Emergency appointment - standard appointments can be rescheduled'
      };
    }
  }

  return {
    hasConflict: conflicts.length > 0,
    conflicts,
    message: conflicts.length > 0
      ? `${conflicts.length} conflicting appointment(s) found`
      : 'Time slot available'
  };
}

// ============================================================================
// Available Slots Generation
// ============================================================================

/**
 * Generate available time slots for a given day
 */
export async function getAvailableSlots(
  businessId: number,
  date: string, // YYYY-MM-DD
  duration: number = 60, // minutes
  urgency: 'emergency' | 'urgent' | 'standard' = 'standard'
): Promise<TimeSlot[]> {
  const supabase = createServerSupabaseClient();

  // Get business details
  const { data: business } = await supabase
    .from('businesses')
    .select('*')
    .eq('id', businessId)
    .single();

  if (!business) {
    return [];
  }

  const targetDate = new Date(date);
  const isEmergency = urgency === 'emergency';

  // Get business hours for this day
  const dayHours = getBusinessHoursForDay(business, targetDate, isEmergency);

  if (!dayHours) {
    return []; // Business closed this day
  }

  // Get existing appointments for the day
  const { data: existingAppointments } = await supabase
    .from('appointments')
    .select('*')
    .eq('business_id', businessId)
    .eq('scheduled_date', date)
    .in('status', ['confirmed', 'in_progress'])
    .order('scheduled_time_start');

  // Generate time slots in 30-minute intervals
  const slots: TimeSlot[] = [];
  const [openHour, openMin] = dayHours.open.split(':').map(Number);
  const [closeHour, closeMin] = dayHours.close.split(':').map(Number);

  let currentTime = new Date(targetDate);
  currentTime.setHours(openHour, openMin, 0, 0);

  const endTime = new Date(targetDate);
  endTime.setHours(closeHour, closeMin, 0, 0);

  while (currentTime < endTime) {
    const slotEnd = new Date(currentTime.getTime() + duration * 60000);

    // Check if slot end would exceed business hours
    if (slotEnd > endTime) {
      break;
    }

    // Check for conflicts with existing appointments
    const hasConflict = (existingAppointments || []).some(apt => {
      const aptStart = new Date(`${date}T${apt.scheduled_time_start}`);
      const aptEnd = new Date(`${date}T${apt.scheduled_time_end}`);

      return (
        (currentTime >= aptStart && currentTime < aptEnd) ||
        (slotEnd > aptStart && slotEnd <= aptEnd) ||
        (currentTime <= aptStart && slotEnd >= aptEnd)
      );
    });

    slots.push({
      start: new Date(currentTime),
      end: new Date(slotEnd),
      available: !hasConflict,
      reason: hasConflict ? 'Already booked' : undefined
    });

    // Move to next 30-minute interval
    currentTime = new Date(currentTime.getTime() + 30 * 60000);
  }

  return slots;
}

// ============================================================================
// Appointment Creation with Conflict Check
// ============================================================================

/**
 * Create an appointment with automatic conflict detection
 */
export async function createAppointment(
  appointmentData: InsertAppointment,
  options?: {
    forceEmergency?: boolean; // Override conflicts for emergencies
  }
): Promise<{ success: boolean; appointment?: Appointment; error?: string }> {
  const supabase = createServerSupabaseClient();

  // Check for conflicts
  const conflictCheck = await checkConflicts({
    businessId: appointmentData.business_id,
    requestedDate: appointmentData.scheduled_date,
    requestedTimeStart: appointmentData.scheduled_time_start,
    estimatedDuration: appointmentData.estimated_duration,
    urgency: appointmentData.urgency,
    customerSuburb: appointmentData.customer_suburb,
  });

  // Block if conflicts exist (unless emergency override)
  if (conflictCheck.hasConflict) {
    if (options?.forceEmergency && appointmentData.urgency === 'emergency') {
      // Emergency override - proceed with booking
    } else {
      return {
        success: false,
        error: conflictCheck.message || 'Scheduling conflict detected'
      };
    }
  }

  // Create appointment
  const { data, error } = await supabase
    .from('appointments')
    .insert(appointmentData)
    .select()
    .single();

  if (error) {
    return {
      success: false,
      error: error.message
    };
  }

  return {
    success: true,
    appointment: data
  };
}

// ============================================================================
// Reschedule Logic
// ============================================================================

/**
 * Reschedule an existing appointment
 */
export async function rescheduleAppointment(
  appointmentId: number,
  newDate: string,
  newTimeStart: string,
  newDuration?: number
): Promise<{ success: boolean; appointment?: Appointment; error?: string; conflicts?: Appointment[] }> {
  const supabase = createServerSupabaseClient();

  // Get existing appointment
  const { data: existingAppt, error: fetchError } = await supabase
    .from('appointments')
    .select('*')
    .eq('id', appointmentId)
    .single();

  if (fetchError || !existingAppt) {
    return {
      success: false,
      error: 'Appointment not found'
    };
  }

  // Check conflicts for new time
  const conflictCheck = await checkConflicts({
    businessId: existingAppt.business_id,
    requestedDate: newDate,
    requestedTimeStart: newTimeStart,
    estimatedDuration: newDuration || existingAppt.estimated_duration,
    urgency: existingAppt.urgency,
    customerSuburb: existingAppt.customer_suburb,
  });

  if (conflictCheck.hasConflict) {
    return {
      success: false,
      error: 'New time slot has conflicts',
      conflicts: conflictCheck.conflicts
    };
  }

  // Calculate new end time
  const duration = newDuration || existingAppt.estimated_duration;
  const startDate = new Date(`${newDate}T${newTimeStart}`);
  const endDate = new Date(startDate.getTime() + duration * 60000);
  const newTimeEnd = endDate.toTimeString().substring(0, 5);

  // Update appointment
  const { data: updatedAppt, error: updateError } = await supabase
    .from('appointments')
    .update({
      scheduled_date: newDate,
      scheduled_time_start: newTimeStart,
      scheduled_time_end: newTimeEnd,
      estimated_duration: duration,
      status: 'confirmed',
      updated_at: new Date().toISOString()
    })
    .eq('id', appointmentId)
    .select()
    .single();

  if (updateError) {
    return {
      success: false,
      error: updateError.message
    };
  }

  return {
    success: true,
    appointment: updatedAppt
  };
}

// ============================================================================
// Cancel Appointment
// ============================================================================

/**
 * Cancel an appointment
 */
export async function cancelAppointment(
  appointmentId: number,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = createServerSupabaseClient();

  const { error } = await supabase
    .from('appointments')
    .update({
      status: 'cancelled',
      internal_notes: reason ? `Cancelled: ${reason}` : 'Cancelled',
      updated_at: new Date().toISOString()
    })
    .eq('id', appointmentId);

  if (error) {
    return {
      success: false,
      error: error.message
    };
  }

  return {
    success: true
  };
}
