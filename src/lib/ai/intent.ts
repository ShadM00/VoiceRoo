/**
 * Intent Classification System
 * Analyzes customer messages to determine intent and extract key information
 * Target: >85% accuracy
 */

export interface IntentResult {
  intent: 'booking' | 'emergency' | 'quote' | 'inquiry' | 'complaint' | 'cancellation' | 'reschedule';
  confidence: number; // 0-1
  urgency: 'emergency' | 'urgent' | 'standard';
  urgencyConfidence: number;
  entities: {
    serviceType?: string;
    location?: string;
    datetime?: string;
    issue?: string;
    customerName?: string;
    phone?: string;
  };
  keywords: string[];
  sentiment: 'positive' | 'neutral' | 'negative' | 'angry';
}

// Intent patterns with weights
const INTENT_PATTERNS = {
  emergency: {
    keywords: [
      { term: 'emergency', weight: 1.0 },
      { term: 'urgent', weight: 0.8 },
      { term: 'asap', weight: 0.8 },
      { term: 'now', weight: 0.7 },
      { term: 'immediately', weight: 0.9 },
      { term: 'straight away', weight: 0.9 },
      { term: 'flooding', weight: 1.0 },
      { term: 'water everywhere', weight: 1.0 },
      { term: 'smoke', weight: 1.0 },
      { term: 'sparking', weight: 1.0 },
      { term: 'no power', weight: 0.9 },
      { term: 'burst pipe', weight: 1.0 },
      { term: 'leaking gas', weight: 1.0 },
      { term: 'electrical fire', weight: 1.0 },
    ],
    threshold: 0.7,
  },
  booking: {
    keywords: [
      { term: 'book', weight: 1.0 },
      { term: 'appointment', weight: 1.0 },
      { term: 'schedule', weight: 0.9 },
      { term: 'when can you', weight: 0.8 },
      { term: 'available', weight: 0.7 },
      { term: 'come out', weight: 0.7 },
      { term: 'visit', weight: 0.6 },
      { term: 'tomorrow', weight: 0.6 },
      { term: 'next week', weight: 0.6 },
      { term: 'today', weight: 0.7 },
      { term: 'this week', weight: 0.6 },
    ],
    threshold: 0.6,
  },
  quote: {
    keywords: [
      { term: 'how much', weight: 1.0 },
      { term: 'quote', weight: 1.0 },
      { term: 'cost', weight: 0.9 },
      { term: 'price', weight: 0.9 },
      { term: 'charge', weight: 0.8 },
      { term: 'ballpark', weight: 0.8 },
      { term: 'estimate', weight: 0.9 },
      { term: 'rates', weight: 0.8 },
      { term: 'hourly rate', weight: 0.9 },
      { term: 'callout fee', weight: 0.9 },
    ],
    threshold: 0.6,
  },
  inquiry: {
    keywords: [
      { term: 'do you', weight: 0.7 },
      { term: 'can you', weight: 0.7 },
      { term: 'question', weight: 0.8 },
      { term: 'wondering', weight: 0.7 },
      { term: 'information', weight: 0.8 },
      { term: 'tell me', weight: 0.7 },
      { term: 'what about', weight: 0.6 },
      { term: 'curious', weight: 0.6 },
    ],
    threshold: 0.5,
  },
  complaint: {
    keywords: [
      { term: 'complaint', weight: 1.0 },
      { term: 'unhappy', weight: 0.9 },
      { term: 'disappointed', weight: 0.9 },
      { term: 'poor service', weight: 1.0 },
      { term: 'not happy', weight: 0.9 },
      { term: 'terrible', weight: 0.8 },
      { term: 'worst', weight: 0.8 },
      { term: 'disgrace', weight: 1.0 },
      { term: 'unacceptable', weight: 0.9 },
      { term: 'manager', weight: 0.7 },
    ],
    threshold: 0.7,
  },
  cancellation: {
    keywords: [
      { term: 'cancel', weight: 1.0 },
      { term: 'cancelled', weight: 1.0 },
      { term: 'cancelling', weight: 1.0 },
      { term: "can't make it", weight: 0.9 },
      { term: 'no longer need', weight: 0.8 },
      { term: 'changed my mind', weight: 0.8 },
      { term: 'found someone else', weight: 0.9 },
    ],
    threshold: 0.7,
  },
  reschedule: {
    keywords: [
      { term: 'reschedule', weight: 1.0 },
      { term: 'change appointment', weight: 1.0 },
      { term: 'move appointment', weight: 0.9 },
      { term: 'different time', weight: 0.8 },
      { term: 'different day', weight: 0.8 },
      { term: 'postpone', weight: 0.9 },
    ],
    threshold: 0.7,
  },
};

// Urgency patterns
const URGENCY_PATTERNS = {
  emergency: [
    'emergency',
    'flooding',
    'water everywhere',
    'smoke',
    'sparking',
    'fire',
    'gas leak',
    'electrical shock',
    'burst pipe',
    'no power',
  ],
  urgent: [
    'urgent',
    'asap',
    'today',
    'now',
    'immediately',
    'straight away',
    'this morning',
    'this afternoon',
    'tonight',
  ],
  standard: [
    'when can',
    'next week',
    'sometime',
    'whenever',
    'not urgent',
    'no rush',
    'at your convenience',
  ],
};

// Service type patterns
const SERVICE_PATTERNS = {
  'AC/Cooling': ['aircon', 'air con', 'ac', 'cooling', 'split system', 'ducted', 'evap'],
  'Hot Water': ['hot water', 'hws', 'water heater', 'no hot water', 'cold water'],
  'Electrical': ['power', 'electrical', 'sparky', 'wiring', 'lights', 'switchboard', 'power point'],
  'Plumbing': ['leak', 'pipe', 'tap', 'toilet', 'drain', 'blocked', 'plumbing'],
  'Pool': ['pool', 'pump', 'filter', 'chlorinator', 'pool equipment'],
  'Heating': ['heater', 'heating', 'gas heater', 'ducted heating', 'heat pump'],
};

/**
 * Classify intent from customer message
 */
export function classifyIntent(message: string): IntentResult {
  const messageLower = message.toLowerCase();
  const words = messageLower.split(/\s+/);

  // Calculate scores for each intent
  const scores: Record<string, number> = {};
  const foundKeywords: string[] = [];

  for (const [intent, config] of Object.entries(INTENT_PATTERNS)) {
    let score = 0;
    let matchCount = 0;

    for (const { term, weight } of config.keywords) {
      if (messageLower.includes(term)) {
        score += weight;
        matchCount++;
        if (!foundKeywords.includes(term)) {
          foundKeywords.push(term);
        }
      }
    }

    // Normalize score by number of keywords matched (to avoid long messages getting high scores)
    scores[intent] = matchCount > 0 ? score / matchCount : 0;
  }

  // Find highest scoring intent
  let primaryIntent: IntentResult['intent'] = 'inquiry';
  let maxScore = 0;

  for (const [intent, score] of Object.entries(scores)) {
    const threshold = INTENT_PATTERNS[intent as keyof typeof INTENT_PATTERNS].threshold;
    if (score >= threshold && score > maxScore) {
      maxScore = score;
      primaryIntent = intent as IntentResult['intent'];
    }
  }

  // Calculate confidence (0-1)
  const confidence = Math.min(maxScore, 1.0);

  // Determine urgency
  const { urgency, urgencyConfidence } = determineUrgency(messageLower);

  // Extract entities
  const entities = extractEntities(message);

  // Determine sentiment
  const sentiment = determineSentiment(messageLower, foundKeywords);

  return {
    intent: primaryIntent,
    confidence,
    urgency,
    urgencyConfidence,
    entities,
    keywords: foundKeywords,
    sentiment,
  };
}

/**
 * Determine urgency level
 */
function determineUrgency(message: string): {
  urgency: 'emergency' | 'urgent' | 'standard';
  urgencyConfidence: number;
} {
  let emergencyScore = 0;
  let urgentScore = 0;
  let standardScore = 0;

  for (const pattern of URGENCY_PATTERNS.emergency) {
    if (message.includes(pattern)) {
      emergencyScore += 1;
    }
  }

  for (const pattern of URGENCY_PATTERNS.urgent) {
    if (message.includes(pattern)) {
      urgentScore += 1;
    }
  }

  for (const pattern of URGENCY_PATTERNS.standard) {
    if (message.includes(pattern)) {
      standardScore += 1;
    }
  }

  // Determine urgency
  if (emergencyScore > 0) {
    return {
      urgency: 'emergency',
      urgencyConfidence: Math.min(emergencyScore / 2, 1.0),
    };
  } else if (urgentScore > 0 && standardScore === 0) {
    return {
      urgency: 'urgent',
      urgencyConfidence: Math.min(urgentScore / 2, 1.0),
    };
  } else {
    return {
      urgency: 'standard',
      urgencyConfidence: standardScore > 0 ? 0.8 : 0.5,
    };
  }
}

/**
 * Extract entities from message
 */
function extractEntities(message: string): IntentResult['entities'] {
  const entities: IntentResult['entities'] = {};

  // Extract service type
  for (const [service, patterns] of Object.entries(SERVICE_PATTERNS)) {
    for (const pattern of patterns) {
      if (message.toLowerCase().includes(pattern)) {
        entities.serviceType = service;
        break;
      }
    }
    if (entities.serviceType) break;
  }

  // Extract phone number (Australian format)
  const phoneRegex = /(?:\+61|0)(?:\s?[2-478](?:\s?\d){8}|\s?4(?:\s?\d){8})/g;
  const phoneMatch = message.match(phoneRegex);
  if (phoneMatch) {
    entities.phone = phoneMatch[0].replace(/\s/g, '');
  }

  // Extract customer name (basic - looks for "my name is" or "I'm")
  const namePatterns = [
    /my name is ([A-Z][a-z]+(?: [A-Z][a-z]+)?)/i,
    /i'm ([A-Z][a-z]+(?: [A-Z][a-z]+)?)/i,
    /this is ([A-Z][a-z]+(?: [A-Z][a-z]+)?)/i,
  ];

  for (const pattern of namePatterns) {
    const match = message.match(pattern);
    if (match) {
      entities.customerName = match[1];
      break;
    }
  }

  // Extract location (Perth suburbs)
  const locationPatterns = [
    /in ([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/,
    /at ([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/,
    /from ([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/,
  ];

  for (const pattern of locationPatterns) {
    const match = message.match(pattern);
    if (match) {
      entities.location = match[1];
      break;
    }
  }

  // Extract datetime references
  const datetimePatterns = [
    'today',
    'tomorrow',
    'this morning',
    'this afternoon',
    'tonight',
    'next week',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
  ];

  for (const pattern of datetimePatterns) {
    if (message.toLowerCase().includes(pattern)) {
      entities.datetime = pattern;
      break;
    }
  }

  // Extract issue description (everything after "have a" or "got a")
  const issuePatterns = [
    /(?:have a|got a|having a) (.+?)(?:\.|$)/i,
    /(?:problem with|issue with) (.+?)(?:\.|$)/i,
  ];

  for (const pattern of issuePatterns) {
    const match = message.match(pattern);
    if (match) {
      entities.issue = match[1].trim();
      break;
    }
  }

  return entities;
}

/**
 * Determine sentiment
 */
function determineSentiment(
  message: string,
  keywords: string[]
): 'positive' | 'neutral' | 'negative' | 'angry' {
  const positiveWords = ['thanks', 'thank you', 'great', 'excellent', 'appreciate', 'helpful'];
  const negativeWords = ['bad', 'poor', 'terrible', 'awful', 'worst', 'useless'];
  const angryWords = ['disgrace', 'unacceptable', 'furious', 'angry', 'livid', 'disgusted'];

  let positiveScore = 0;
  let negativeScore = 0;
  let angryScore = 0;

  for (const word of positiveWords) {
    if (message.includes(word)) positiveScore++;
  }

  for (const word of negativeWords) {
    if (message.includes(word)) negativeScore++;
  }

  for (const word of angryWords) {
    if (message.includes(word)) angryScore++;
  }

  // Check for exclamation marks and capitals (anger indicators)
  const exclamationCount = (message.match(/!/g) || []).length;
  const capsWords = message.split(' ').filter(w => w === w.toUpperCase() && w.length > 2).length;

  if (exclamationCount > 2 || capsWords > 3) {
    angryScore += 1;
  }

  // Determine sentiment
  if (angryScore > 0) return 'angry';
  if (negativeScore > positiveScore) return 'negative';
  if (positiveScore > 0) return 'positive';
  return 'neutral';
}

/**
 * Batch classify multiple messages
 */
export function batchClassifyIntents(messages: string[]): IntentResult[] {
  return messages.map(msg => classifyIntent(msg));
}

/**
 * Calculate classification accuracy (for testing)
 */
export function calculateAccuracy(
  predictions: IntentResult[],
  actual: Array<{ intent: string; urgency: string }>
): {
  intentAccuracy: number;
  urgencyAccuracy: number;
  overallAccuracy: number;
} {
  let intentCorrect = 0;
  let urgencyCorrect = 0;

  for (let i = 0; i < predictions.length; i++) {
    if (predictions[i].intent === actual[i].intent) {
      intentCorrect++;
    }
    if (predictions[i].urgency === actual[i].urgency) {
      urgencyCorrect++;
    }
  }

  const intentAccuracy = intentCorrect / predictions.length;
  const urgencyAccuracy = urgencyCorrect / predictions.length;
  const overallAccuracy = (intentCorrect + urgencyCorrect) / (predictions.length * 2);

  return {
    intentAccuracy,
    urgencyAccuracy,
    overallAccuracy,
  };
}
