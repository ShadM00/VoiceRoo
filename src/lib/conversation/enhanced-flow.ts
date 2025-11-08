/**
 * Enhanced Conversation Flow with Perth Intelligence
 * Integrates intent classification, pricing, travel times, and seasonal awareness
 */

import { CallIntent, UrgencyLevel } from '../types/database';
import { classifyIntent, IntentResult } from '../ai/intent';
import { calculatePricingByPostcode, generatePricingMessage } from '../perth/pricing';
import { calculateEmergencyDispatch, generateEmergencyMessage } from '../perth/emergency';
import { getCurrentSeasonalContext, getSeasonalGreeting, adjustUrgencyForSeason } from '../perth/seasonal';
import { normalizeLocation, getTimeBasedGreeting, detectPerthSlang } from '../perth/terminology';
import { getLocationByPostcode } from '../locations';

export interface EnhancedConversationState {
  callSid: string;
  businessId: number;
  phase: ConversationPhase;
  intent?: CallIntent;
  urgency?: UrgencyLevel;
  collectedData: CollectedData;
  transcript: string[];
  startTime: number;

  // Perth intelligence
  perthIntelligence?: {
    customerLocation?: any;
    businessLocation?: any;
    travelTime?: number;
    pricing?: any;
    seasonalContext?: any;
    emergencyDispatch?: any;
    detectedSlang?: string[];
  };

  // Intent classification
  intentAnalysis?: IntentResult;
}

export type ConversationPhase =
  | 'greeting'
  | 'intent_detection'
  | 'information_gathering'
  | 'location_validation'
  | 'emergency_routing'
  | 'booking'
  | 'quote_generation'
  | 'escalation'
  | 'closing';

export interface CollectedData {
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  customerAddress?: string;
  customerSuburb?: string;
  customerPostcode?: string;
  serviceType?: string;
  serviceDescription?: string;
  urgency?: UrgencyLevel;
  preferredDate?: string;
  preferredTime?: string;
  issue?: string;
}

export interface EnhancedConversationResponse {
  text: string;
  nextPhase: ConversationPhase;
  action?: 'book' | 'quote' | 'escalate' | 'hangup' | 'emergency_dispatch';
  data?: Partial<CollectedData>;
  metadata?: {
    pricing?: any;
    travelTime?: number;
    urgency?: UrgencyLevel;
    confidence?: number;
  };
}

export class EnhancedConversationManager {
  private sessions: Map<string, EnhancedConversationState> = new Map();

  /**
   * Initialize new conversation session with business context
   */
  async initSession(
    callSid: string,
    businessId: number,
    businessPhone?: string
  ): Promise<EnhancedConversationState> {
    // Get seasonal context
    const seasonalContext = getCurrentSeasonalContext();

    const session: EnhancedConversationState = {
      callSid,
      businessId,
      phase: 'greeting',
      collectedData: {},
      transcript: [],
      startTime: Date.now(),
      perthIntelligence: {
        seasonalContext,
      },
    };

    this.sessions.set(callSid, session);
    return session;
  }

  /**
   * Get conversation session
   */
  getSession(callSid: string): EnhancedConversationState | undefined {
    return this.sessions.get(callSid);
  }

  /**
   * Update conversation session
   */
  updateSession(callSid: string, updates: Partial<EnhancedConversationState>): void {
    const session = this.sessions.get(callSid);
    if (session) {
      Object.assign(session, updates);
      this.sessions.set(callSid, session);
    }
  }

  /**
   * End conversation session
   */
  endSession(callSid: string): void {
    this.sessions.delete(callSid);
  }

  /**
   * Process user input with Perth intelligence
   */
  async processInput(
    callSid: string,
    userInput: string,
    businessData?: { postcode?: string; lat?: number; lng?: number; zone?: string; tradeType?: string; baseRate?: number }
  ): Promise<EnhancedConversationResponse> {
    const session = this.getSession(callSid);
    if (!session) {
      throw new Error('Session not found');
    }

    // Add to transcript
    session.transcript.push(`User: ${userInput}`);

    // Classify intent using AI
    const intentAnalysis = classifyIntent(userInput);
    session.intentAnalysis = intentAnalysis;

    // Detect Perth slang
    const slangDetection = detectPerthSlang(userInput);
    if (slangDetection.hasSlang) {
      session.perthIntelligence = session.perthIntelligence || {};
      session.perthIntelligence.detectedSlang = slangDetection.terms;
    }

    // Process based on current phase
    let response: EnhancedConversationResponse;

    switch (session.phase) {
      case 'greeting':
        response = await this.handleGreeting(session, userInput);
        break;
      case 'intent_detection':
        response = await this.handleIntentDetection(session, userInput, intentAnalysis);
        break;
      case 'information_gathering':
        response = await this.handleInformationGathering(session, userInput);
        break;
      case 'location_validation':
        response = await this.handleLocationValidation(session, userInput, businessData);
        break;
      case 'emergency_routing':
        response = await this.handleEmergencyRouting(session, userInput, businessData);
        break;
      case 'booking':
        response = await this.handleBooking(session, userInput);
        break;
      case 'quote_generation':
        response = await this.handleQuoteGeneration(session, userInput, businessData);
        break;
      case 'escalation':
        response = this.handleEscalation(session, userInput);
        break;
      case 'closing':
        response = this.handleClosing(session, userInput);
        break;
      default:
        response = {
          text: "Sorry, I didn't catch that. Can you say that again?",
          nextPhase: session.phase,
        };
    }

    // Update session
    session.phase = response.nextPhase;
    session.transcript.push(`AI: ${response.text}`);
    this.updateSession(callSid, session);

    return response;
  }

  /**
   * Handle greeting phase with seasonal awareness
   */
  private async handleGreeting(
    session: EnhancedConversationState,
    userInput: string
  ): Promise<EnhancedConversationResponse> {
    // Use seasonal greeting
    const seasonalGreeting = getSeasonalGreeting(session.perthIntelligence?.seasonalContext);

    // Detect if customer already stated their issue in greeting
    const quickIntent = classifyIntent(userInput);

    if (quickIntent.confidence > 0.7) {
      // Customer already told us what they need
      session.intentAnalysis = quickIntent;

      if (quickIntent.urgency === 'emergency') {
        return {
          text: `${seasonalGreeting} I can hear this is urgent. Let me get your details quickly so we can help you right away. What's your name?`,
          nextPhase: 'information_gathering',
        };
      }

      return {
        text: `${seasonalGreeting} I can help you with that. To get started, can I get your name please?`,
        nextPhase: 'information_gathering',
      };
    }

    // Standard greeting flow
    return {
      text: `${seasonalGreeting} How can I help you today?`,
      nextPhase: 'intent_detection',
    };
  }

  /**
   * Handle intent detection with AI classification
   */
  private async handleIntentDetection(
    session: EnhancedConversationState,
    userInput: string,
    intentAnalysis: IntentResult
  ): Promise<EnhancedConversationResponse> {
    // Map AI intent to call intent
    const intentMap: Record<string, CallIntent> = {
      'emergency': 'emergency',
      'booking': 'booking',
      'quote': 'quote',
      'inquiry': 'inquiry',
      'complaint': 'complaint',
      'cancellation': 'cancellation',
      'reschedule': 'reschedule',
    };

    session.intent = intentMap[intentAnalysis.intent] || 'inquiry';
    session.urgency = intentAnalysis.urgency;

    // Extract entities if available
    if (intentAnalysis.entities.customerName) {
      session.collectedData.customerName = intentAnalysis.entities.customerName;
    }
    if (intentAnalysis.entities.phone) {
      session.collectedData.customerPhone = intentAnalysis.entities.phone;
    }
    if (intentAnalysis.entities.location) {
      session.collectedData.customerSuburb = intentAnalysis.entities.location;
    }
    if (intentAnalysis.entities.serviceType) {
      session.collectedData.serviceType = intentAnalysis.entities.serviceType;
    }
    if (intentAnalysis.entities.issue) {
      session.collectedData.issue = intentAnalysis.entities.issue;
    }

    // Route based on intent
    if (session.intent === 'emergency') {
      return {
        text: "I understand this is an emergency. Let me get your details quickly. What's your phone number and suburb?",
        nextPhase: 'information_gathering',
        metadata: { urgency: 'emergency', confidence: intentAnalysis.confidence },
      };
    }

    if (session.intent === 'booking') {
      return {
        text: session.collectedData.customerName
          ? `Perfect ${session.collectedData.customerName}, I'll help you book that. Can I get your phone number and suburb?`
          : "Great! I'll help you book an appointment. First, what's your name?",
        nextPhase: 'information_gathering',
      };
    }

    if (session.intent === 'quote') {
      return {
        text: "I can help you with a quote. To give you an accurate price, I'll need your suburb and details about the job. What's your name?",
        nextPhase: 'information_gathering',
      };
    }

    // Default to information gathering
    return {
      text: "I can help with that. Let me collect some details. What's your name?",
      nextPhase: 'information_gathering',
    };
  }

  /**
   * Handle information gathering with entity extraction
   */
  private async handleInformationGathering(
    session: EnhancedConversationState,
    userInput: string
  ): Promise<EnhancedConversationResponse> {
    const data = session.collectedData;
    const intent = session.intentAnalysis;

    // Try to extract multiple pieces of information at once
    if (intent?.entities) {
      if (intent.entities.customerName && !data.customerName) {
        data.customerName = intent.entities.customerName;
      }
      if (intent.entities.phone && !data.customerPhone) {
        data.customerPhone = intent.entities.phone;
      }
      if (intent.entities.location && !data.customerSuburb) {
        data.customerSuburb = intent.entities.location;
      }
    }

    // Collect name
    if (!data.customerName) {
      data.customerName = this.extractName(userInput);
      return {
        text: `Thanks ${data.customerName}. What's the best number to reach you?`,
        nextPhase: 'information_gathering',
        data: { customerName: data.customerName },
      };
    }

    // Collect phone
    if (!data.customerPhone) {
      data.customerPhone = this.extractPhone(userInput);
      return {
        text: "Got it. What suburb are you in?",
        nextPhase: 'information_gathering',
        data: { customerPhone: data.customerPhone },
      };
    }

    // Collect suburb - move to location validation
    if (!data.customerSuburb) {
      const rawSuburb = this.extractSuburb(userInput);
      data.customerSuburb = normalizeLocation(rawSuburb);

      return {
        text: `Perfect. And what's the issue you're having?`,
        nextPhase: 'location_validation',
        data: { customerSuburb: data.customerSuburb },
      };
    }

    // Collect service description
    if (!data.serviceDescription) {
      data.serviceDescription = userInput;
      data.serviceType = intent?.entities.serviceType || this.extractServiceType(userInput);

      if (session.intent === 'emergency') {
        return {
          text: "Understood. Let me check how quickly we can get someone to you.",
          nextPhase: 'emergency_routing',
          data: {
            serviceDescription: data.serviceDescription,
            serviceType: data.serviceType,
          },
        };
      } else if (session.intent === 'quote') {
        return {
          text: "Let me calculate a quote for you based on your location.",
          nextPhase: 'quote_generation',
          data: {
            serviceDescription: data.serviceDescription,
            serviceType: data.serviceType,
          },
        };
      } else if (session.intent === 'booking') {
        return {
          text: "When would you like us to come out?",
          nextPhase: 'booking',
          data: {
            serviceDescription: data.serviceDescription,
            serviceType: data.serviceType,
          },
        };
      }
    }

    return {
      text: "Is there anything else you'd like to mention?",
      nextPhase: 'closing',
    };
  }

  /**
   * Handle location validation with Perth suburbs
   */
  private async handleLocationValidation(
    session: EnhancedConversationState,
    userInput: string,
    businessData?: any
  ): Promise<EnhancedConversationResponse> {
    const suburb = session.collectedData.customerSuburb;

    if (!suburb) {
      return {
        text: "Can you tell me what suburb you're in?",
        nextPhase: 'information_gathering',
      };
    }

    // Try to find location in database
    try {
      const location = await getLocationByPostcode(suburb, 'Perth');

      if (location) {
        session.perthIntelligence = session.perthIntelligence || {};
        session.perthIntelligence.customerLocation = location;
        session.collectedData.customerPostcode = location.postcode;

        // Continue to appropriate next phase
        if (session.intent === 'emergency') {
          return {
            text: "Let me check how quickly we can get someone to you.",
            nextPhase: 'emergency_routing',
          };
        } else if (session.intent === 'quote') {
          return {
            text: "Perfect. Let me calculate a quote for your area.",
            nextPhase: 'quote_generation',
          };
        } else {
          return {
            text: "Great! What kind of service do you need?",
            nextPhase: 'information_gathering',
          };
        }
      } else {
        // Suburb not found - ask for clarification
        return {
          text: `I didn't catch that suburb. Can you spell it out or give me your postcode?`,
          nextPhase: 'information_gathering',
        };
      }
    } catch (error) {
      console.error('Location validation error:', error);
      return {
        text: "What's the issue you're experiencing?",
        nextPhase: 'information_gathering',
      };
    }
  }

  /**
   * Handle emergency routing with dispatch intelligence
   */
  private async handleEmergencyRouting(
    session: EnhancedConversationState,
    userInput: string,
    businessData?: any
  ): Promise<EnhancedConversationResponse> {
    const customerLocation = session.perthIntelligence?.customerLocation;

    if (!customerLocation || !businessData) {
      return {
        text: "We'll get someone out to you as soon as possible. I'll send you an SMS shortly.",
        nextPhase: 'closing',
        action: 'emergency_dispatch',
      };
    }

    try {
      // Calculate emergency dispatch
      const dispatch = calculateEmergencyDispatch(
        businessData.lat,
        businessData.lng,
        businessData.zone,
        customerLocation.lat,
        customerLocation.lng,
        customerLocation.zone,
        'emergency'
      );

      session.perthIntelligence = session.perthIntelligence || {};
      session.perthIntelligence.emergencyDispatch = dispatch;

      const message = generateEmergencyMessage(dispatch);

      return {
        text: `${message} I'll send you a confirmation SMS with the details.`,
        nextPhase: 'closing',
        action: 'emergency_dispatch',
        metadata: {
          travelTime: dispatch.responseTime,
          urgency: 'emergency',
        },
      };
    } catch (error) {
      console.error('Emergency routing error:', error);
      return {
        text: "We'll dispatch someone to you right away. You'll receive an SMS shortly with the details.",
        nextPhase: 'closing',
        action: 'emergency_dispatch',
      };
    }
  }

  /**
   * Handle quote generation with Perth pricing
   */
  private async handleQuoteGeneration(
    session: EnhancedConversationState,
    userInput: string,
    businessData?: any
  ): Promise<EnhancedConversationResponse> {
    const customerPostcode = session.collectedData.customerPostcode;

    if (!customerPostcode || !businessData) {
      return {
        text: "I'll have our team review this and send you a detailed quote within the hour.",
        nextPhase: 'closing',
        action: 'quote',
      };
    }

    try {
      // Calculate pricing with Perth intelligence
      const pricing = await calculatePricingByPostcode(
        businessData.postcode || '6000',
        customerPostcode,
        businessData.baseRate || 150,
        session.urgency || 'standard',
        businessData.tradeType || 'electrician'
      );

      if (pricing) {
        session.perthIntelligence = session.perthIntelligence || {};
        session.perthIntelligence.pricing = pricing;

        const pricingMessage = generatePricingMessage(pricing, true);

        return {
          text: `${pricingMessage} I'll send this to your phone. Would you like to book a time now?`,
          nextPhase: 'closing',
          action: 'quote',
          metadata: { pricing },
        };
      }
    } catch (error) {
      console.error('Quote generation error:', error);
    }

    return {
      text: "I'll have someone calculate an exact quote and text it to you shortly.",
      nextPhase: 'closing',
      action: 'quote',
    };
  }

  /**
   * Handle booking with availability
   */
  private async handleBooking(
    session: EnhancedConversationState,
    userInput: string
  ): Promise<EnhancedConversationResponse> {
    const data = session.collectedData;

    if (!data.preferredDate) {
      const dateInfo = this.extractDate(userInput);
      data.preferredDate = dateInfo.date;
      data.preferredTime = dateInfo.time;

      // TODO: Check actual availability in database

      return {
        text: `Perfect! I've got you booked in for ${data.preferredDate} ${data.preferredTime}. You'll get a confirmation SMS shortly. Is there anything else?`,
        nextPhase: 'closing',
        action: 'book',
        data: {
          preferredDate: data.preferredDate,
          preferredTime: data.preferredTime,
        },
      };
    }

    return {
      text: "Your appointment is confirmed!",
      nextPhase: 'closing',
    };
  }

  /**
   * Handle escalation
   */
  private handleEscalation(
    session: EnhancedConversationState,
    userInput: string
  ): EnhancedConversationResponse {
    return {
      text: "Let me transfer you to someone who can better assist you. Please hold for a moment.",
      nextPhase: 'closing',
      action: 'escalate',
    };
  }

  /**
   * Handle closing with seasonal sign-off
   */
  private handleClosing(
    session: EnhancedConversationState,
    userInput: string
  ): EnhancedConversationResponse {
    const useCasual = session.perthIntelligence?.detectedSlang &&
                     session.perthIntelligence.detectedSlang.length > 0;

    const closingMessage = useCasual
      ? "No worries! We'll see you soon. Have a ripper day!"
      : "Thanks for calling! We'll be in touch soon. Have a great day!";

    return {
      text: closingMessage,
      nextPhase: 'closing',
      action: 'hangup',
    };
  }

  // ========================================================================
  // HELPER METHODS (Enhanced from original)
  // ========================================================================

  private extractName(input: string): string {
    const match = input.match(/(?:my name is|i'm|this is|it's)\s+([a-z]+(?:\s+[a-z]+)?)/i);
    return match ? match[1] : input.split(' ').filter(w => w.length > 2)[0] || 'there';
  }

  private extractPhone(input: string): string {
    const match = input.match(/(?:04|03|02|07|08)\s?\d{4}\s?\d{4}/);
    return match ? match[0].replace(/\s/g, '') : input.replace(/\D/g, '');
  }

  private extractSuburb(input: string): string {
    return input.replace(/(?:i'm in|located in|from|at)\s+/i, '').trim();
  }

  private extractServiceType(input: string): string {
    const lowerInput = input.toLowerCase();

    // Use terminology mapping
    if (lowerInput.includes('hot water') || lowerInput.includes('hws')) return 'Hot Water';
    if (lowerInput.includes('aircon') || lowerInput.includes('ac')) return 'AC/Cooling';
    if (lowerInput.includes('pool')) return 'Pool';
    if (lowerInput.includes('electrical') || lowerInput.includes('power')) return 'Electrical';
    if (lowerInput.includes('plumb') || lowerInput.includes('leak')) return 'Plumbing';
    if (lowerInput.includes('heat')) return 'Heating';

    return 'General Service';
  }

  private extractDate(input: string): { date: string; time: string } {
    const lowerInput = input.toLowerCase();

    if (lowerInput.includes('today')) return { date: 'today', time: 'this afternoon' };
    if (lowerInput.includes('tomorrow')) return { date: 'tomorrow', time: 'in the morning' };
    if (lowerInput.includes('monday')) return { date: 'Monday', time: 'morning' };
    if (lowerInput.includes('tuesday')) return { date: 'Tuesday', time: 'morning' };
    if (lowerInput.includes('wednesday')) return { date: 'Wednesday', time: 'morning' };
    if (lowerInput.includes('thursday')) return { date: 'Thursday', time: 'morning' };
    if (lowerInput.includes('friday')) return { date: 'Friday', time: 'morning' };

    let time = 'in the morning';
    if (lowerInput.includes('afternoon') || lowerInput.includes('arvo')) time = 'in the afternoon';
    if (lowerInput.includes('evening')) time = 'in the evening';

    return { date: 'tomorrow', time };
  }
}

// Export singleton instance
export const enhancedConversationManager = new EnhancedConversationManager();
