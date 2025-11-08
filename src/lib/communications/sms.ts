/**
 * SMS Communication System
 *
 * Features:
 * - Appointment confirmations (Australian format)
 * - Booking reminders (30min before arrival)
 * - Rescheduling notifications
 * - Emergency dispatch notifications
 * - SMS templates with business personalization
 */

import { twilioClient } from '@/lib/twilio/client';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Appointment, Business, Communication } from '@/lib/types/database';
import { formatPhoneNumber } from '@/lib/customers/profiles';
import { toPerthSlang } from '@/lib/perth/terminology';

// ============================================================================
// Types
// ============================================================================

export interface SMSTemplate {
  type: 'confirmation' | 'reminder' | 'reschedule' | 'emergency' | 'cancellation' | 'completion';
  content: string;
}

export interface SMSOptions {
  businessId: number;
  customerPhone: string;
  appointmentId?: number;
  customMessage?: string;
}

// ============================================================================
// SMS Templates
// ============================================================================

/**
 * Generate appointment confirmation SMS
 */
export function generateConfirmationSMS(
  business: Business,
  appointment: Appointment,
  usePerthSlang: boolean = true
): string {
  const date = new Date(appointment.scheduled_date);
  const dateStr = date.toLocaleDateString('en-AU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  const timeStr = appointment.scheduled_time_start;

  let greeting = usePerthSlang ? "G'day" : "Hello";
  let message = `${greeting} ${appointment.customer_name}! Your appointment with ${business.name} is confirmed.

📅 ${dateStr}
⏰ ${timeStr}
📍 ${appointment.customer_address}, ${appointment.customer_suburb}
${appointment.service_type ? `🔧 Service: ${appointment.service_type}` : ''}
${appointment.quoted_price ? `💰 Quoted: $${appointment.quoted_price}` : ''}

`;

  // Add urgency notice for emergency jobs
  if (appointment.urgency === 'emergency') {
    message += `🚨 EMERGENCY SERVICE - We'll be there ASAP!\n\n`;
  }

  // Add business contact
  message += `Questions? Call ${formatPhoneNumber(business.phone)}

Generated with VoiceRoo 🤖`;

  return message;
}

/**
 * Generate reminder SMS (30 minutes before)
 */
export function generateReminderSMS(
  business: Business,
  appointment: Appointment,
  minutesBefore: number = 30
): string {
  const greeting = "G'day";

  let message = `${greeting} ${appointment.customer_name}! Just a reminder:

Our ${business.trade_type} will arrive at your place in approximately ${minutesBefore} minutes.

📍 ${appointment.customer_address}, ${appointment.customer_suburb}
${appointment.service_type ? `🔧 ${appointment.service_type}` : ''}

Please ensure access to the work area. See you soon!

${business.name}
${formatPhoneNumber(business.phone)}`;

  return message;
}

/**
 * Generate reschedule notification SMS
 */
export function generateRescheduleSMS(
  business: Business,
  appointment: Appointment,
  oldDate: string,
  oldTime: string
): string {
  const newDate = new Date(appointment.scheduled_date);
  const dateStr = newDate.toLocaleDateString('en-AU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  return `Hi ${appointment.customer_name}, your appointment has been rescheduled:

OLD: ${oldDate} at ${oldTime}
NEW: ${dateStr} at ${appointment.scheduled_time_start}

📍 ${appointment.customer_address}, ${appointment.customer_suburb}

${business.name}
${formatPhoneNumber(business.phone)}`;
}

/**
 * Generate emergency dispatch SMS
 */
export function generateEmergencySMS(
  business: Business,
  customerName: string,
  customerAddress: string,
  suburb: string,
  eta: number
): string {
  return `🚨 EMERGENCY: ${business.name} dispatching technician NOW

ETA: ${eta} minutes
📍 ${customerAddress}, ${suburb}

Our emergency ${business.trade_type} is on the way. Stay safe!

${formatPhoneNumber(business.phone)}`;
}

/**
 * Generate cancellation SMS
 */
export function generateCancellationSMS(
  business: Business,
  appointment: Appointment,
  reason?: string
): string {
  return `Hi ${appointment.customer_name}, your appointment on ${appointment.scheduled_date} at ${appointment.scheduled_time_start} has been cancelled.

${reason ? `Reason: ${reason}\n\n` : ''}To reschedule, please call ${formatPhoneNumber(business.phone)}

${business.name}`;
}

/**
 * Generate job completion SMS
 */
export function generateCompletionSMS(
  business: Business,
  appointment: Appointment,
  finalPrice?: number
): string {
  const price = finalPrice || appointment.final_price || appointment.quoted_price;

  return `Thanks ${appointment.customer_name}! Your ${appointment.service_type} has been completed.

${price ? `Total: $${price}\n\n` : ''}We appreciate your business! For any follow-up questions, call ${formatPhoneNumber(business.phone)}

${business.name}`;
}

// ============================================================================
// SMS Sending Functions
// ============================================================================

/**
 * Send appointment confirmation SMS
 */
export async function sendConfirmationSMS(
  appointmentId: number
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const supabase = createServerSupabaseClient();

  // Get appointment and business details
  const { data: appointment, error: aptError } = await supabase
    .from('appointments')
    .select('*')
    .eq('id', appointmentId)
    .single();

  if (aptError || !appointment) {
    return { success: false, error: 'Appointment not found' };
  }

  const { data: business, error: bizError } = await supabase
    .from('businesses')
    .select('*')
    .eq('id', appointment.business_id)
    .single();

  if (bizError || !business) {
    return { success: false, error: 'Business not found' };
  }

  // Generate message
  const message = generateConfirmationSMS(business, appointment);

  // Send via Twilio
  try {
    const result = await twilioClient.sendSMS(
      business.phone,
      appointment.customer_phone,
      message
    );

    if (!result.success) {
      return { success: false, error: result.error };
    }

    // Log communication
    await logCommunication({
      appointmentId: appointment.id,
      businessId: business.id,
      type: 'sms',
      direction: 'outbound',
      content: message,
      externalId: result.messageSid
    });

    // Update appointment
    await supabase
      .from('appointments')
      .update({ confirmation_sent_at: new Date().toISOString() })
      .eq('id', appointmentId);

    return {
      success: true,
      messageId: result.messageSid
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Send reminder SMS
 */
export async function sendReminderSMS(
  appointmentId: number,
  minutesBefore: number = 30
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const supabase = createServerSupabaseClient();

  // Get appointment and business details
  const { data: appointment, error: aptError } = await supabase
    .from('appointments')
    .select('*')
    .eq('id', appointmentId)
    .single();

  if (aptError || !appointment) {
    return { success: false, error: 'Appointment not found' };
  }

  const { data: business, error: bizError } = await supabase
    .from('businesses')
    .select('*')
    .eq('id', appointment.business_id)
    .single();

  if (bizError || !business) {
    return { success: false, error: 'Business not found' };
  }

  // Generate message
  const message = generateReminderSMS(business, appointment, minutesBefore);

  // Send via Twilio
  try {
    const result = await twilioClient.sendSMS(
      business.phone,
      appointment.customer_phone,
      message
    );

    if (!result.success) {
      return { success: false, error: result.error };
    }

    // Log communication
    await logCommunication({
      appointmentId: appointment.id,
      businessId: business.id,
      type: 'sms',
      direction: 'outbound',
      content: message,
      externalId: result.messageSid
    });

    // Update appointment
    await supabase
      .from('appointments')
      .update({ reminder_sent_at: new Date().toISOString() })
      .eq('id', appointmentId);

    return {
      success: true,
      messageId: result.messageSid
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Send emergency dispatch SMS
 */
export async function sendEmergencySMS(
  businessId: number,
  customerPhone: string,
  customerName: string,
  customerAddress: string,
  suburb: string,
  eta: number
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const supabase = createServerSupabaseClient();

  const { data: business, error: bizError } = await supabase
    .from('businesses')
    .select('*')
    .eq('id', businessId)
    .single();

  if (bizError || !business) {
    return { success: false, error: 'Business not found' };
  }

  const message = generateEmergencySMS(business, customerName, customerAddress, suburb, eta);

  try {
    const result = await twilioClient.sendSMS(
      business.phone,
      customerPhone,
      message
    );

    if (!result.success) {
      return { success: false, error: result.error };
    }

    // Log communication (without appointment ID for now)
    await logCommunication({
      businessId: business.id,
      type: 'sms',
      direction: 'outbound',
      content: message,
      externalId: result.messageSid
    });

    return {
      success: true,
      messageId: result.messageSid
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Send custom SMS
 */
export async function sendCustomSMS(
  businessId: number,
  customerPhone: string,
  message: string,
  appointmentId?: number
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const supabase = createServerSupabaseClient();

  const { data: business, error: bizError } = await supabase
    .from('businesses')
    .select('*')
    .eq('id', businessId)
    .single();

  if (bizError || !business) {
    return { success: false, error: 'Business not found' };
  }

  try {
    const result = await twilioClient.sendSMS(
      business.phone,
      customerPhone,
      message
    );

    if (!result.success) {
      return { success: false, error: result.error };
    }

    // Log communication
    await logCommunication({
      appointmentId,
      businessId: business.id,
      type: 'sms',
      direction: 'outbound',
      content: message,
      externalId: result.messageSid
    });

    return {
      success: true,
      messageId: result.messageSid
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    };
  }
}

// ============================================================================
// Communication Logging
// ============================================================================

/**
 * Log communication to database
 */
async function logCommunication(data: {
  appointmentId?: number;
  businessId: number;
  type: 'sms' | 'call' | 'email';
  direction: 'inbound' | 'outbound';
  content: string;
  externalId?: string;
}): Promise<void> {
  const supabase = createServerSupabaseClient();

  await supabase.from('communications').insert({
    appointment_id: data.appointmentId || null,
    business_id: data.businessId,
    type: data.type,
    direction: data.direction,
    content: data.content,
    sent_at: new Date().toISOString(),
    external_id: data.externalId
  });
}

// ============================================================================
// Scheduled Reminders
// ============================================================================

/**
 * Get appointments that need reminders sent
 * (30 minutes before scheduled time)
 */
export async function getAppointmentsNeedingReminders(): Promise<Appointment[]> {
  const supabase = createServerSupabaseClient();

  const now = new Date();
  const in30Minutes = new Date(now.getTime() + 30 * 60000);

  // Get today's appointments
  const todayStr = now.toISOString().split('T')[0];

  const { data: appointments } = await supabase
    .from('appointments')
    .select('*')
    .eq('scheduled_date', todayStr)
    .eq('status', 'confirmed')
    .is('reminder_sent_at', null);

  if (!appointments) {
    return [];
  }

  // Filter appointments that are 30-35 minutes away
  const needingReminders = appointments.filter(apt => {
    const aptTime = new Date(`${apt.scheduled_date}T${apt.scheduled_time_start}`);
    const minutesUntil = (aptTime.getTime() - now.getTime()) / 60000;

    return minutesUntil >= 30 && minutesUntil <= 35;
  });

  return needingReminders;
}

/**
 * Process reminder queue (should be run every 5 minutes via cron)
 */
export async function processReminderQueue(): Promise<{
  sent: number;
  failed: number;
  errors: string[];
}> {
  const appointments = await getAppointmentsNeedingReminders();
  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const apt of appointments) {
    const result = await sendReminderSMS(apt.id);

    if (result.success) {
      sent++;
    } else {
      failed++;
      errors.push(`Appointment ${apt.id}: ${result.error}`);
    }
  }

  return { sent, failed, errors };
}
