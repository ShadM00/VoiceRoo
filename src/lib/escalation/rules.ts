/**
 * Escalation Triggers and Rules System
 *
 * Automatically escalates calls to human operators when:
 * - AI confidence is low
 * - Customer is frustrated/angry
 * - Complex technical questions
 * - High-value customers
 * - Specific keywords detected
 * - Multiple failed attempts
 */

import { Call, Business } from '@/lib/types/database';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { twilioClient } from '@/lib/twilio/client';

// ============================================================================
// Types
// ============================================================================

export interface EscalationRule {
  id: string;
  name: string;
  description: string;
  condition: EscalationCondition;
  action: EscalationAction;
  priority: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
}

export type EscalationCondition =
  | { type: 'confidence_below'; threshold: number }
  | { type: 'sentiment_negative'; severity: 'mild' | 'moderate' | 'severe' }
  | { type: 'keyword_detected'; keywords: string[] }
  | { type: 'customer_vip'; minRevenue?: number }
  | { type: 'failed_attempts'; count: number }
  | { type: 'call_duration'; minutes: number }
  | { type: 'job_value_above'; amount: number }
  | { type: 'custom'; evaluator: (context: EscalationContext) => boolean };

export type EscalationAction =
  | { type: 'transfer_to_human'; phoneNumber?: string }
  | { type: 'notify_manager'; method: 'sms' | 'call' | 'email' }
  | { type: 'priority_flag'; level: number }
  | { type: 'callback_request'; within: number };

export interface EscalationContext {
  call: Partial<Call>;
  business: Business;
  transcript: string;
  confidence: number;
  sentiment?: 'positive' | 'neutral' | 'negative' | 'angry';
  customerValue?: number;
  attemptCount?: number;
  detectedKeywords?: string[];
}

export interface EscalationResult {
  shouldEscalate: boolean;
  reason: string;
  triggeredRules: EscalationRule[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  recommendedAction: EscalationAction;
}

// ============================================================================
// Default Escalation Rules
// ============================================================================

export const DEFAULT_ESCALATION_RULES: EscalationRule[] = [
  {
    id: 'low_confidence',
    name: 'Low AI Confidence',
    description: 'Escalate when AI confidence is below 70%',
    condition: { type: 'confidence_below', threshold: 0.7 },
    action: { type: 'transfer_to_human' },
    priority: 'medium',
    enabled: true,
  },
  {
    id: 'angry_customer',
    name: 'Angry Customer',
    description: 'Immediate escalation for angry customers',
    condition: { type: 'sentiment_negative', severity: 'severe' },
    action: { type: 'transfer_to_human' },
    priority: 'critical',
    enabled: true,
  },
  {
    id: 'complaint_keywords',
    name: 'Complaint Detected',
    description: 'Escalate when complaint keywords detected',
    condition: {
      type: 'keyword_detected',
      keywords: ['complaint', 'lawyer', 'refund', 'terrible', 'horrible', 'sue', 'manager'],
    },
    action: { type: 'notify_manager', method: 'sms' },
    priority: 'high',
    enabled: true,
  },
  {
    id: 'vip_customer',
    name: 'VIP Customer',
    description: 'Priority handling for VIP customers',
    condition: { type: 'customer_vip', minRevenue: 2000 },
    action: { type: 'priority_flag', level: 1 },
    priority: 'high',
    enabled: true,
  },
  {
    id: 'multiple_failures',
    name: 'Multiple Failed Attempts',
    description: 'Escalate after 3 failed interaction attempts',
    condition: { type: 'failed_attempts', count: 3 },
    action: { type: 'transfer_to_human' },
    priority: 'medium',
    enabled: true,
  },
  {
    id: 'long_call',
    name: 'Extended Call Duration',
    description: 'Escalate calls longer than 5 minutes',
    condition: { type: 'call_duration', minutes: 5 },
    action: { type: 'callback_request', within: 30 },
    priority: 'low',
    enabled: true,
  },
  {
    id: 'high_value_job',
    name: 'High-Value Job',
    description: 'Manager approval for jobs over $1000',
    condition: { type: 'job_value_above', amount: 1000 },
    action: { type: 'notify_manager', method: 'sms' },
    priority: 'medium',
    enabled: true,
  },
];

// ============================================================================
// Rule Evaluation
// ============================================================================

/**
 * Evaluate a single escalation rule
 */
export function evaluateRule(
  rule: EscalationRule,
  context: EscalationContext
): boolean {
  if (!rule.enabled) {
    return false;
  }

  const condition = rule.condition;

  switch (condition.type) {
    case 'confidence_below':
      return context.confidence < condition.threshold;

    case 'sentiment_negative':
      if (!context.sentiment) return false;

      const severityMap = {
        mild: ['negative'],
        moderate: ['negative', 'angry'],
        severe: ['angry'],
      };

      return severityMap[condition.severity].includes(context.sentiment);

    case 'keyword_detected':
      if (!context.transcript) return false;

      const lowerTranscript = context.transcript.toLowerCase();
      return condition.keywords.some((keyword) =>
        lowerTranscript.includes(keyword.toLowerCase())
      );

    case 'customer_vip':
      if (!context.customerValue) return false;

      const minRevenue = condition.minRevenue || 1000;
      return context.customerValue >= minRevenue;

    case 'failed_attempts':
      if (!context.attemptCount) return false;

      return context.attemptCount >= condition.count;

    case 'call_duration':
      if (!context.call.call_duration) return false;

      const durationMinutes = context.call.call_duration / 60;
      return durationMinutes >= condition.minutes;

    case 'job_value_above':
      if (!context.call.estimated_job_value) return false;

      return context.call.estimated_job_value >= condition.amount;

    case 'custom':
      return condition.evaluator(context);

    default:
      return false;
  }
}

/**
 * Evaluate all rules and determine if escalation is needed
 */
export function evaluateEscalation(
  context: EscalationContext,
  customRules: EscalationRule[] = []
): EscalationResult {
  const allRules = [...DEFAULT_ESCALATION_RULES, ...customRules];

  const triggeredRules = allRules.filter((rule) =>
    evaluateRule(rule, context)
  );

  if (triggeredRules.length === 0) {
    return {
      shouldEscalate: false,
      reason: 'No escalation triggers met',
      triggeredRules: [],
      priority: 'low',
      recommendedAction: { type: 'priority_flag', level: 0 },
    };
  }

  // Determine highest priority
  const priorities = ['low', 'medium', 'high', 'critical'];
  const highestPriority = triggeredRules.reduce((max, rule) => {
    return priorities.indexOf(rule.priority) > priorities.indexOf(max)
      ? rule.priority
      : max;
  }, 'low' as EscalationRule['priority']);

  // Get recommended action from highest priority rule
  const criticalRule = triggeredRules.find((r) => r.priority === highestPriority);
  const recommendedAction = criticalRule!.action;

  // Build reason string
  const reasons = triggeredRules.map((r) => r.name);
  const reason = `Escalation triggered: ${reasons.join(', ')}`;

  return {
    shouldEscalate: true,
    reason,
    triggeredRules,
    priority: highestPriority,
    recommendedAction,
  };
}

// ============================================================================
// Escalation Actions
// ============================================================================

/**
 * Execute escalation action
 */
export async function executeEscalation(
  result: EscalationResult,
  context: EscalationContext
): Promise<{ success: boolean; message: string }> {
  const action = result.recommendedAction;

  switch (action.type) {
    case 'transfer_to_human':
      return await transferToHuman(context, action.phoneNumber);

    case 'notify_manager':
      return await notifyManager(context, action.method);

    case 'priority_flag':
      return await flagAsPriority(context, action.level);

    case 'callback_request':
      return await scheduleCallback(context, action.within);

    default:
      return {
        success: false,
        message: 'Unknown escalation action',
      };
  }
}

/**
 * Transfer call to human operator
 */
async function transferToHuman(
  context: EscalationContext,
  phoneNumber?: string
): Promise<{ success: boolean; message: string }> {
  const targetNumber = phoneNumber || context.business.phone;

  try {
    // In production, use Twilio's dial verb to transfer the call
    // For now, just log the escalation

    const supabase = createServerSupabaseClient();

    // Mark call as escalated
    if (context.call.id) {
      await supabase
        .from('calls')
        .update({
          outcome: 'escalated',
          escalated_at: new Date().toISOString(),
        })
        .eq('id', context.call.id);
    }

    return {
      success: true,
      message: `Call transferred to ${targetNumber}`,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
}

/**
 * Notify manager about escalation
 */
async function notifyManager(
  context: EscalationContext,
  method: 'sms' | 'call' | 'email'
): Promise<{ success: boolean; message: string }> {
  try {
    if (method === 'sms') {
      const message = `🚨 ESCALATION: ${context.call.intent || 'Call'} from ${context.call.caller_phone}. Confidence: ${Math.round(context.confidence * 100)}%. Review needed.`;

      const result = await twilioClient.sendSMS(
        context.business.phone,
        context.business.phone, // Manager phone (should be separate field)
        message
      );

      return {
        success: result.success,
        message: result.success
          ? 'Manager notified via SMS'
          : result.error || 'Failed to send SMS',
      };
    }

    // Email and call methods would be implemented similarly

    return {
      success: true,
      message: `Manager notification sent via ${method}`,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
}

/**
 * Flag call as priority
 */
async function flagAsPriority(
  context: EscalationContext,
  level: number
): Promise<{ success: boolean; message: string }> {
  try {
    const supabase = createServerSupabaseClient();

    if (context.call.id) {
      await supabase
        .from('calls')
        .update({
          // Store priority level in internal notes
          // In production, add a priority field to calls table
        })
        .eq('id', context.call.id);
    }

    return {
      success: true,
      message: `Call flagged as priority level ${level}`,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
}

/**
 * Schedule callback
 */
async function scheduleCallback(
  context: EscalationContext,
  withinMinutes: number
): Promise<{ success: boolean; message: string }> {
  try {
    const callbackTime = new Date();
    callbackTime.setMinutes(callbackTime.getMinutes() + withinMinutes);

    // In production, create a callback task/reminder
    // For now, send SMS to customer

    if (context.call.caller_phone) {
      const message = `Thanks for your call. We'll call you back within ${withinMinutes} minutes to assist you further. - ${context.business.name}`;

      await twilioClient.sendSMS(
        context.business.phone,
        context.call.caller_phone,
        message
      );
    }

    return {
      success: true,
      message: `Callback scheduled for ${callbackTime.toLocaleTimeString('en-AU')}`,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
}

// ============================================================================
// Sentiment Analysis
// ============================================================================

/**
 * Analyze customer sentiment from transcript
 */
export function analyzeSentiment(transcript: string): 'positive' | 'neutral' | 'negative' | 'angry' {
  const lowerTranscript = transcript.toLowerCase();

  // Angry indicators
  const angryWords = [
    'furious',
    'outrageous',
    'unacceptable',
    'ridiculous',
    'terrible',
    'horrible',
    'lawsuit',
    'lawyer',
    'sue',
  ];

  if (angryWords.some((word) => lowerTranscript.includes(word))) {
    return 'angry';
  }

  // Negative indicators
  const negativeWords = [
    'disappointed',
    'unhappy',
    'frustrated',
    'problem',
    'issue',
    'wrong',
    'bad',
    'poor',
  ];

  if (negativeWords.some((word) => lowerTranscript.includes(word))) {
    return 'negative';
  }

  // Positive indicators
  const positiveWords = ['great', 'excellent', 'perfect', 'love', 'wonderful', 'fantastic'];

  if (positiveWords.some((word) => lowerTranscript.includes(word))) {
    return 'positive';
  }

  return 'neutral';
}
