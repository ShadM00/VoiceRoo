/**
 * Custom Business Responses Framework
 *
 * Allows businesses to customize AI responses for:
 * - Greetings and brand voice
 * - Service-specific responses
 * - FAQ answers
 * - Promotional messages
 * - Seasonal campaigns
 */

import { Business } from '@/lib/types/database';

// ============================================================================
// Types
// ============================================================================

export interface CustomResponse {
  id: string;
  trigger: ResponseTrigger;
  response: string | string[]; // String or array for variations
  condition?: ResponseCondition;
  priority: number; // Higher = more important
  enabled: boolean;
}

export type ResponseTrigger =
  | { type: 'greeting'; time?: 'morning' | 'afternoon' | 'evening' }
  | { type: 'service_inquiry'; serviceType: string }
  | { type: 'pricing_question'; serviceType?: string }
  | { type: 'availability_check' }
  | { type: 'emergency' }
  | { type: 'keyword'; keywords: string[] }
  | { type: 'faq'; question: string }
  | { type: 'promotion'; campaign?: string };

export type ResponseCondition =
  | { type: 'always' }
  | { type: 'time_range'; start: string; end: string } // HH:MM
  | { type: 'day_of_week'; days: string[] }
  | { type: 'season'; seasons: string[] }
  | { type: 'customer_type'; types: ('new' | 'returning' | 'vip')[] };

export interface ResponseContext {
  userInput: string;
  intent?: string;
  urgency?: string;
  customerType?: 'new' | 'returning' | 'vip';
  currentTime: Date;
  business: Business;
}

// ============================================================================
// Default Response Templates
// ============================================================================

export const DEFAULT_RESPONSES: CustomResponse[] = [
  {
    id: 'greeting_morning',
    trigger: { type: 'greeting', time: 'morning' },
    response: [
      "G'day! Beautiful morning in Perth. How can we help you today?",
      "Good morning! Thanks for calling. What can we do for you?",
    ],
    condition: { type: 'time_range', start: '06:00', end: '12:00' },
    priority: 5,
    enabled: true,
  },
  {
    id: 'greeting_afternoon',
    trigger: { type: 'greeting', time: 'afternoon' },
    response: [
      "G'day! Thanks for calling. How can we help this afternoon?",
      "Good afternoon! What can we assist you with today?",
    ],
    condition: { type: 'time_range', start: '12:00', end: '17:00' },
    priority: 5,
    enabled: true,
  },
  {
    id: 'greeting_evening',
    trigger: { type: 'greeting', time: 'evening' },
    response: [
      "Good evening! We're still here to help. What's going on?",
      "Evening! Thanks for calling. How can we assist you?",
    ],
    condition: { type: 'time_range', start: '17:00', end: '22:00' },
    priority: 5,
    enabled: true,
  },
  {
    id: 'emergency_response',
    trigger: { type: 'emergency' },
    response:
      "I understand this is an emergency. Let me get you help right away. Can you tell me your location?",
    condition: { type: 'always' },
    priority: 10,
    enabled: true,
  },
  {
    id: 'pricing_general',
    trigger: { type: 'pricing_question' },
    response:
      "Our pricing depends on the specific job and your location. I can provide a free quote - can you tell me more about what you need?",
    condition: { type: 'always' },
    priority: 3,
    enabled: true,
  },
  {
    id: 'availability_check',
    trigger: { type: 'availability_check' },
    response:
      "Let me check our schedule for you. What day were you hoping to book, and is this urgent?",
    condition: { type: 'always' },
    priority: 4,
    enabled: true,
  },
  {
    id: 'faq_hours',
    trigger: { type: 'faq', question: 'hours' },
    response:
      "We're open Monday to Friday 8am-5pm, and Saturday 9am-1pm. For emergencies, we're available 24/7.",
    condition: { type: 'always' },
    priority: 2,
    enabled: true,
  },
  {
    id: 'faq_payment',
    trigger: { type: 'faq', question: 'payment' },
    response:
      "We accept cash, card, and bank transfer. Payment is due on completion of the job.",
    condition: { type: 'always' },
    priority: 2,
    enabled: true,
  },
];

// ============================================================================
// Response Matching
// ============================================================================

/**
 * Find matching custom response based on context
 */
export function findMatchingResponse(
  context: ResponseContext,
  customResponses: CustomResponse[] = []
): CustomResponse | null {
  const allResponses = [...DEFAULT_RESPONSES, ...customResponses];

  // Filter enabled responses
  const enabledResponses = allResponses.filter((r) => r.enabled);

  // Filter by matching trigger
  const matchedByTrigger = enabledResponses.filter((r) =>
    matchesTrigger(r.trigger, context)
  );

  if (matchedByTrigger.length === 0) {
    return null;
  }

  // Filter by condition
  const matchedByCondition = matchedByTrigger.filter((r) =>
    matchesCondition(r.condition, context)
  );

  if (matchedByCondition.length === 0) {
    return null;
  }

  // Return highest priority match
  return matchedByCondition.reduce((max, r) =>
    r.priority > max.priority ? r : max
  );
}

/**
 * Check if trigger matches context
 */
function matchesTrigger(
  trigger: ResponseTrigger,
  context: ResponseContext
): boolean {
  switch (trigger.type) {
    case 'greeting':
      if (!context.intent?.includes('greeting')) return false;

      if (trigger.time) {
        const timeOfDay = getTimeOfDay(context.currentTime);
        return timeOfDay === trigger.time;
      }

      return true;

    case 'service_inquiry':
      return (
        context.intent === 'service_inquiry' &&
        context.userInput.toLowerCase().includes(trigger.serviceType.toLowerCase())
      );

    case 'pricing_question':
      if (!context.userInput.toLowerCase().includes('price') &&
          !context.userInput.toLowerCase().includes('cost') &&
          !context.userInput.toLowerCase().includes('charge')) {
        return false;
      }

      if (trigger.serviceType) {
        return context.userInput.toLowerCase().includes(trigger.serviceType.toLowerCase());
      }

      return true;

    case 'availability_check':
      return (
        context.userInput.toLowerCase().includes('available') ||
        context.userInput.toLowerCase().includes('when can') ||
        context.userInput.toLowerCase().includes('schedule')
      );

    case 'emergency':
      return context.urgency === 'emergency' || context.intent === 'emergency';

    case 'keyword':
      return trigger.keywords.some((keyword) =>
        context.userInput.toLowerCase().includes(keyword.toLowerCase())
      );

    case 'faq':
      return context.userInput.toLowerCase().includes(trigger.question.toLowerCase());

    case 'promotion':
      // Check if promotional campaign is active
      return false; // Placeholder - implement campaign logic

    default:
      return false;
  }
}

/**
 * Check if condition is met
 */
function matchesCondition(
  condition: ResponseCondition | undefined,
  context: ResponseContext
): boolean {
  if (!condition) {
    return true;
  }

  switch (condition.type) {
    case 'always':
      return true;

    case 'time_range':
      const currentTime = context.currentTime.toTimeString().substring(0, 5);
      return currentTime >= condition.start && currentTime <= condition.end;

    case 'day_of_week':
      const dayOfWeek = context.currentTime
        .toLocaleString('en-AU', { weekday: 'lowercase' });
      return condition.days.includes(dayOfWeek);

    case 'season':
      const month = context.currentTime.getMonth();
      const season = getSeasonFromMonth(month);
      return condition.seasons.includes(season);

    case 'customer_type':
      if (!context.customerType) return false;
      return condition.types.includes(context.customerType);

    default:
      return false;
  }
}

// ============================================================================
// Response Generation
// ============================================================================

/**
 * Generate response text (handles string arrays for variations)
 */
export function generateResponse(
  customResponse: CustomResponse
): string {
  const response = customResponse.response;

  if (Array.isArray(response)) {
    // Pick random variation
    const index = Math.floor(Math.random() * response.length);
    return response[index];
  }

  return response;
}

/**
 * Generate response with business context
 */
export function generateBusinessResponse(
  context: ResponseContext,
  customResponses: CustomResponse[] = []
): string | null {
  const matchedResponse = findMatchingResponse(context, customResponses);

  if (!matchedResponse) {
    return null;
  }

  let response = generateResponse(matchedResponse);

  // Replace placeholders
  response = response.replace(/{business_name}/g, context.business.name);
  response = response.replace(/{trade_type}/g, context.business.trade_type);

  return response;
}

// ============================================================================
// Response Templates Builder
// ============================================================================

/**
 * Create custom response from template
 */
export function createCustomResponse(
  template: Partial<CustomResponse>
): CustomResponse {
  return {
    id: template.id || `custom_${Date.now()}`,
    trigger: template.trigger || { type: 'keyword', keywords: [] },
    response: template.response || '',
    condition: template.condition,
    priority: template.priority || 1,
    enabled: template.enabled !== false,
  };
}

/**
 * Create service-specific responses
 */
export function createServiceResponses(
  serviceType: string,
  description: string,
  pricing: { min: number; max: number }
): CustomResponse[] {
  return [
    createCustomResponse({
      id: `service_${serviceType}`,
      trigger: { type: 'service_inquiry', serviceType },
      response: `We specialize in ${description}. Typical pricing ranges from $${pricing.min} to $${pricing.max} depending on the scope.`,
      priority: 5,
    }),
    createCustomResponse({
      id: `pricing_${serviceType}`,
      trigger: { type: 'pricing_question', serviceType },
      response: `For ${serviceType}, we charge between $${pricing.min} and $${pricing.max}. I can provide a more accurate quote if you tell me more about your specific needs.`,
      priority: 6,
    }),
  ];
}

/**
 * Create seasonal promotional responses
 */
export function createSeasonalPromotion(
  season: string,
  discount: number,
  serviceTypes: string[]
): CustomResponse {
  return createCustomResponse({
    id: `promo_${season}`,
    trigger: { type: 'promotion', campaign: season },
    response: `Great timing! We're offering ${discount}% off ${serviceTypes.join(', ')} services this ${season}. Let's get you booked in!`,
    condition: { type: 'season', seasons: [season] },
    priority: 8,
  });
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Get time of day
 */
function getTimeOfDay(date: Date): 'morning' | 'afternoon' | 'evening' {
  const hour = date.getHours();

  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  return 'evening';
}

/**
 * Get season from month
 */
function getSeasonFromMonth(month: number): string {
  // Australian seasons
  if (month >= 11 || month <= 1) return 'summer';
  if (month >= 2 && month <= 4) return 'autumn';
  if (month >= 5 && month <= 7) return 'winter';
  return 'spring';
}

/**
 * Merge custom responses with defaults
 */
export function mergeResponses(
  customResponses: CustomResponse[]
): CustomResponse[] {
  const merged = [...DEFAULT_RESPONSES];

  // Override defaults with custom responses that have same ID
  customResponses.forEach((custom) => {
    const index = merged.findIndex((r) => r.id === custom.id);
    if (index >= 0) {
      merged[index] = custom;
    } else {
      merged.push(custom);
    }
  });

  return merged;
}
