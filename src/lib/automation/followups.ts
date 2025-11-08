/**
 * Follow-up Automation System
 *
 * Automated follow-ups for:
 * - Post-job satisfaction surveys
 * - Quote follow-ups (if no booking)
 * - Missed call callbacks
 * - Review requests
 * - Maintenance reminders
 * - Re-engagement campaigns
 */

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Appointment, Call } from '@/lib/types/database';
import { sendCustomSMS } from '@/lib/communications/sms';

// ============================================================================
// Types
// ============================================================================

export interface FollowUpRule {
  id: string;
  name: string;
  trigger: FollowUpTrigger;
  delay: number; // minutes after trigger
  message: string | ((context: FollowUpContext) => string);
  method: 'sms' | 'email' | 'call';
  enabled: boolean;
}

export type FollowUpTrigger =
  | { type: 'job_completed' }
  | { type: 'quote_sent'; noBookingAfter: number } // minutes
  | { type: 'missed_call' }
  | { type: 'appointment_cancelled' }
  | { type: 'low_confidence_call' }
  | { type: 'periodic_maintenance'; interval: number }; // days

export interface FollowUpContext {
  businessId: number;
  customerId?: number;
  customerPhone: string;
  customerName?: string;
  appointmentId?: number;
  callId?: number;
  serviceType?: string;
  jobValue?: number;
}

export interface FollowUpTask {
  id: number;
  rule_id: string;
  business_id: number;
  customer_phone: string;
  scheduled_at: string;
  status: 'pending' | 'sent' | 'failed';
  context: FollowUpContext;
  created_at: string;
}

// ============================================================================
// Default Follow-Up Rules
// ============================================================================

export const DEFAULT_FOLLOWUP_RULES: FollowUpRule[] = [
  {
    id: 'satisfaction_survey',
    name: 'Post-Job Satisfaction Survey',
    trigger: { type: 'job_completed' },
    delay: 1440, // 24 hours
    message: (ctx) =>
      `Hi ${ctx.customerName || 'there'}! How did we go with your ${ctx.serviceType || 'service'}? Reply with a rating 1-5 (5 being excellent). Your feedback helps us improve!`,
    method: 'sms',
    enabled: true,
  },
  {
    id: 'review_request',
    name: 'Review Request (High Satisfaction)',
    trigger: { type: 'job_completed' },
    delay: 4320, // 3 days
    message: (ctx) =>
      `Thanks for choosing us${ctx.customerName ? `, ${ctx.customerName}` : ''}! If you were happy with our service, we'd love a Google review. It really helps our small business!`,
    method: 'sms',
    enabled: true,
  },
  {
    id: 'quote_followup',
    name: 'Quote Follow-Up',
    trigger: { type: 'quote_sent', noBookingAfter: 2880 }, // 48 hours
    message: (ctx) =>
      `Hi${ctx.customerName ? ` ${ctx.customerName}` : ''}! Just following up on the quote we provided for your ${ctx.serviceType || 'job'}. Any questions? Ready to book?`,
    method: 'sms',
    enabled: true,
  },
  {
    id: 'missed_call_callback',
    name: 'Missed Call Follow-Up',
    trigger: { type: 'missed_call' },
    delay: 30, // 30 minutes
    message: (ctx) =>
      `G'day! We missed your call earlier. We're here to help - give us a call back when you're free, or reply to this message!`,
    method: 'sms',
    enabled: true,
  },
  {
    id: 'cancellation_rebook',
    name: 'Cancellation Re-booking',
    trigger: { type: 'appointment_cancelled' },
    delay: 1440, // 24 hours
    message: (ctx) =>
      `Hi${ctx.customerName ? ` ${ctx.customerName}` : ''}! Sorry we had to cancel your appointment. We'd love to reschedule - what day works best for you?`,
    method: 'sms',
    enabled: true,
  },
  {
    id: 'low_confidence_callback',
    name: 'Low Confidence Call Follow-Up',
    trigger: { type: 'low_confidence_call' },
    delay: 60, // 1 hour
    message: (ctx) =>
      `Thanks for your call earlier. We want to make sure we got everything right - can we call you back to confirm the details?`,
    method: 'sms',
    enabled: true,
  },
  {
    id: 'maintenance_reminder',
    name: 'Annual Maintenance Reminder',
    trigger: { type: 'periodic_maintenance', interval: 365 },
    delay: 0,
    message: (ctx) =>
      `Hi${ctx.customerName ? ` ${ctx.customerName}` : ''}! It's been a year since we serviced your ${ctx.serviceType || 'system'}. Time for a check-up? Book your annual maintenance today!`,
    method: 'sms',
    enabled: true,
  },
];

// ============================================================================
// Follow-Up Scheduling
// ============================================================================

/**
 * Schedule follow-up for a completed job
 */
export async function scheduleJobCompletionFollowUps(
  appointmentId: number
): Promise<{ success: boolean; scheduled: number }> {
  const supabase = createServerSupabaseClient();

  // Get appointment details
  const { data: appointment } = await supabase
    .from('appointments')
    .select('*')
    .eq('id', appointmentId)
    .single();

  if (!appointment) {
    return { success: false, scheduled: 0 };
  }

  const context: FollowUpContext = {
    businessId: appointment.business_id,
    customerPhone: appointment.customer_phone,
    customerName: appointment.customer_name,
    appointmentId: appointment.id,
    serviceType: appointment.service_type,
    jobValue: appointment.final_price || appointment.quoted_price,
  };

  // Schedule relevant follow-ups
  const rules = DEFAULT_FOLLOWUP_RULES.filter(
    (r) => r.enabled && r.trigger.type === 'job_completed'
  );

  let scheduled = 0;

  for (const rule of rules) {
    const success = await scheduleFollowUp(rule, context);
    if (success) scheduled++;
  }

  return { success: true, scheduled };
}

/**
 * Schedule follow-up for a missed call
 */
export async function scheduleMissedCallFollowUp(
  callId: number
): Promise<{ success: boolean }> {
  const supabase = createServerSupabaseClient();

  // Get call details
  const { data: call } = await supabase
    .from('calls')
    .select('*')
    .eq('id', callId)
    .single();

  if (!call) {
    return { success: false };
  }

  const context: FollowUpContext = {
    businessId: call.business_id,
    customerPhone: call.caller_phone,
    callId: call.id,
  };

  // Find missed call rule
  const rule = DEFAULT_FOLLOWUP_RULES.find(
    (r) => r.enabled && r.trigger.type === 'missed_call'
  );

  if (!rule) {
    return { success: false };
  }

  return { success: await scheduleFollowUp(rule, context) };
}

/**
 * Schedule quote follow-up
 */
export async function scheduleQuoteFollowUp(
  businessId: number,
  customerPhone: string,
  serviceType: string,
  quotedPrice?: number
): Promise<{ success: boolean }> {
  const context: FollowUpContext = {
    businessId,
    customerPhone,
    serviceType,
    jobValue: quotedPrice,
  };

  const rule = DEFAULT_FOLLOWUP_RULES.find(
    (r) => r.enabled && r.trigger.type === 'quote_sent'
  );

  if (!rule) {
    return { success: false };
  }

  return { success: await scheduleFollowUp(rule, context) };
}

/**
 * Generic follow-up scheduler
 */
async function scheduleFollowUp(
  rule: FollowUpRule,
  context: FollowUpContext
): Promise<boolean> {
  const supabase = createServerSupabaseClient();

  const scheduledAt = new Date();
  scheduledAt.setMinutes(scheduledAt.getMinutes() + rule.delay);

  try {
    // In production, store in followup_tasks table
    // For now, we'll send immediately if delay is short, or log for later

    if (rule.delay <= 60) {
      // Send immediately for short delays
      await sendFollowUp(rule, context);
    } else {
      // Log for later processing
      console.log(`Follow-up scheduled: ${rule.name} at ${scheduledAt.toISOString()}`);

      // TODO: Insert into followup_tasks table
      // await supabase.from('followup_tasks').insert({
      //   rule_id: rule.id,
      //   business_id: context.businessId,
      //   customer_phone: context.customerPhone,
      //   scheduled_at: scheduledAt.toISOString(),
      //   status: 'pending',
      //   context: JSON.stringify(context),
      // });
    }

    return true;
  } catch (error) {
    console.error('Error scheduling follow-up:', error);
    return false;
  }
}

/**
 * Send follow-up message
 */
async function sendFollowUp(
  rule: FollowUpRule,
  context: FollowUpContext
): Promise<boolean> {
  try {
    const message =
      typeof rule.message === 'function'
        ? rule.message(context)
        : rule.message;

    if (rule.method === 'sms') {
      const result = await sendCustomSMS(
        context.businessId,
        context.customerPhone,
        message,
        context.appointmentId
      );

      return result.success;
    }

    // Email and call methods would be implemented similarly

    return true;
  } catch (error) {
    console.error('Error sending follow-up:', error);
    return false;
  }
}

// ============================================================================
// Follow-Up Processing (Cron Job)
// ============================================================================

/**
 * Process pending follow-ups (run every 5 minutes via cron)
 */
export async function processPendingFollowUps(): Promise<{
  processed: number;
  sent: number;
  failed: number;
}> {
  const supabase = createServerSupabaseClient();

  // In production, query followup_tasks table
  // const { data: tasks } = await supabase
  //   .from('followup_tasks')
  //   .select('*')
  //   .eq('status', 'pending')
  //   .lte('scheduled_at', new Date().toISOString())
  //   .limit(100);

  // For now, return placeholder
  return {
    processed: 0,
    sent: 0,
    failed: 0,
  };
}

// ============================================================================
// Maintenance Reminders
// ============================================================================

/**
 * Schedule maintenance reminders for past customers
 */
export async function scheduleMaintenanceReminders(
  businessId: number,
  serviceType: string,
  intervalDays: number = 365
): Promise<{ scheduled: number }> {
  const supabase = createServerSupabaseClient();

  // Find completed jobs from X days ago
  const reminderDate = new Date();
  reminderDate.setDate(reminderDate.getDate() - intervalDays);

  const { data: appointments } = await supabase
    .from('appointments')
    .select('*')
    .eq('business_id', businessId)
    .eq('service_type', serviceType)
    .eq('status', 'completed')
    .gte('scheduled_date', reminderDate.toISOString().split('T')[0])
    .lte('scheduled_date', reminderDate.toISOString().split('T')[0]);

  if (!appointments || appointments.length === 0) {
    return { scheduled: 0 };
  }

  const rule = DEFAULT_FOLLOWUP_RULES.find(
    (r) => r.id === 'maintenance_reminder'
  );

  if (!rule) {
    return { scheduled: 0 };
  }

  let scheduled = 0;

  for (const appointment of appointments) {
    const context: FollowUpContext = {
      businessId: appointment.business_id,
      customerPhone: appointment.customer_phone,
      customerName: appointment.customer_name,
      serviceType: appointment.service_type,
    };

    const success = await scheduleFollowUp(rule, context);
    if (success) scheduled++;
  }

  return { scheduled };
}

// ============================================================================
// Customer Re-engagement
// ============================================================================

/**
 * Re-engage inactive customers
 */
export async function scheduleReengagementCampaign(
  businessId: number,
  inactiveDays: number = 180
): Promise<{ targeted: number }> {
  const supabase = createServerSupabaseClient();

  // Find customers who haven't interacted in X days
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - inactiveDays);

  const { data: inactiveCustomers } = await supabase
    .from('appointments')
    .select('customer_phone, customer_name, service_type')
    .eq('business_id', businessId)
    .lte('scheduled_date', cutoffDate.toISOString().split('T')[0])
    .order('scheduled_date', { ascending: false })
    .limit(50);

  if (!inactiveCustomers || inactiveCustomers.length === 0) {
    return { targeted: 0 };
  }

  // Group by phone (unique customers)
  const uniqueCustomers = new Map();
  inactiveCustomers.forEach((apt) => {
    if (!uniqueCustomers.has(apt.customer_phone)) {
      uniqueCustomers.set(apt.customer_phone, apt);
    }
  });

  let targeted = 0;

  for (const [phone, customer] of uniqueCustomers) {
    const message = `Hi${customer.customer_name ? ` ${customer.customer_name}` : ''}! It's been a while - we'd love to help with your ${customer.service_type || 'next job'}. Got any upcoming work? Special offer for returning customers!`;

    const result = await sendCustomSMS(businessId, phone, message);

    if (result.success) targeted++;
  }

  return { targeted };
}
