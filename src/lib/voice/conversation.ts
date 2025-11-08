/**
 * Conversation Flow Framework
 * Manages AI conversation state and flow for trade business calls
 */

import { CallIntent, UrgencyLevel } from '../types/database';

export interface ConversationState {
  callSid: string;
  businessId: number;
  phase: ConversationPhase;
  intent?: CallIntent;
  urgency?: UrgencyLevel;
  collectedData: CollectedData;
  transcript: string[];
  startTime: number;
}

export type ConversationPhase =
  | 'greeting'
  | 'intent_detection'
  | 'information_gathering'
  | 'booking'
  | 'quote'
  | 'escalation'
  | 'closing';

export interface CollectedData {
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  customerAddress?: string;
  customerSuburb?: string;
  serviceType?: string;
  serviceDescription?: string;
  urgency?: UrgencyLevel;
  preferredDate?: string;
  preferredTime?: string;
}

export interface ConversationResponse {
  text: string;
  nextPhase: ConversationPhase;
  action?: 'book' | 'quote' | 'escalate' | 'hangup';
  data?: Partial<CollectedData>;
}

export class ConversationManager {
  private sessions: Map<string, ConversationState> = new Map();

  /**
   * Initialize new conversation session
   */
  initSession(callSid: string, businessId: number): ConversationState {
    const session: ConversationState = {
      callSid,
      businessId,
      phase: 'greeting',
      collectedData: {},
      transcript: [],
      startTime: Date.now(),
    };

    this.sessions.set(callSid, session);
    return session;
  }

  /**
   * Get conversation session
   */
  getSession(callSid: string): ConversationState | undefined {
    return this.sessions.get(callSid);
  }

  /**
   * Update conversation session
   */
  updateSession(callSid: string, updates: Partial<ConversationState>): void {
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
   * Process user input and generate response
   */
  async processInput(
    callSid: string,
    userInput: string
  ): Promise<ConversationResponse> {
    const session = this.getSession(callSid);
    if (!session) {
      throw new Error('Session not found');
    }

    // Add to transcript
    session.transcript.push(`User: ${userInput}`);

    // Process based on current phase
    let response: ConversationResponse;

    switch (session.phase) {
      case 'greeting':
        response = this.handleGreeting(session, userInput);
        break;
      case 'intent_detection':
        response = this.handleIntentDetection(session, userInput);
        break;
      case 'information_gathering':
        response = await this.handleInformationGathering(session, userInput);
        break;
      case 'booking':
        response = await this.handleBooking(session, userInput);
        break;
      case 'quote':
        response = this.handleQuote(session, userInput);
        break;
      case 'escalation':
        response = this.handleEscalation(session, userInput);
        break;
      case 'closing':
        response = this.handleClosing(session, userInput);
        break;
      default:
        response = {
          text: "Sorry, I didn't understand that. Can you please repeat?",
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
   * Handle greeting phase
   */
  private handleGreeting(
    session: ConversationState,
    userInput: string
  ): ConversationResponse {
    // After greeting, move to intent detection
    return {
      text: "How can I help you today? Are you looking to book a service, get a quote, or is this an emergency?",
      nextPhase: 'intent_detection',
    };
  }

  /**
   * Handle intent detection
   */
  private handleIntentDetection(
    session: ConversationState,
    userInput: string
  ): ConversationResponse {
    const lowerInput = userInput.toLowerCase();

    // Emergency detection
    if (this.isEmergency(lowerInput)) {
      session.urgency = 'emergency';
      session.intent = 'emergency';
      return {
        text: "I understand this is an emergency. Let me get your details quickly so we can send someone out right away. What's your phone number?",
        nextPhase: 'information_gathering',
      };
    }

    // Booking intent
    if (this.isBookingIntent(lowerInput)) {
      session.intent = 'booking';
      return {
        text: "Great! I'll help you book an appointment. First, can I get your name please?",
        nextPhase: 'information_gathering',
      };
    }

    // Quote intent
    if (this.isQuoteIntent(lowerInput)) {
      session.intent = 'quote';
      return {
        text: "I can help you with a quote. Can you tell me what service you need and where you're located?",
        nextPhase: 'information_gathering',
      };
    }

    // If unclear, ask again
    return {
      text: "I can help you with booking an appointment, getting a quote, or handle an emergency. Which would you like?",
      nextPhase: 'intent_detection',
    };
  }

  /**
   * Handle information gathering
   */
  private async handleInformationGathering(
    session: ConversationState,
    userInput: string
  ): Promise<ConversationResponse> {
    const data = session.collectedData;

    // Collect name
    if (!data.customerName) {
      data.customerName = this.extractName(userInput);
      return {
        text: `Thanks ${data.customerName}. What's the best phone number to reach you?`,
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

    // Collect suburb
    if (!data.customerSuburb) {
      data.customerSuburb = this.extractSuburb(userInput);
      // TODO: Validate Perth suburb
      return {
        text: `Perfect. What kind of service do you need? ${session.intent === 'emergency' ? 'What's the problem?' : ''}`,
        nextPhase: 'information_gathering',
        data: { customerSuburb: data.customerSuburb },
      };
    }

    // Collect service description
    if (!data.serviceDescription) {
      data.serviceDescription = userInput;
      data.serviceType = this.extractServiceType(userInput);

      if (session.intent === 'booking') {
        return {
          text: "When would you like us to come out?",
          nextPhase: 'booking',
          data: {
            serviceDescription: data.serviceDescription,
            serviceType: data.serviceType,
          },
        };
      } else if (session.intent === 'quote') {
        return {
          text: "Let me prepare a quote for you. I'll send that to your phone shortly.",
          nextPhase: 'quote',
          data: {
            serviceDescription: data.serviceDescription,
            serviceType: data.serviceType,
          },
        };
      }
    }

    return {
      text: "Is there anything else you'd like to add?",
      nextPhase: 'closing',
    };
  }

  /**
   * Handle booking
   */
  private async handleBooking(
    session: ConversationState,
    userInput: string
  ): Promise<ConversationResponse> {
    const data = session.collectedData;

    if (!data.preferredDate) {
      const dateInfo = this.extractDate(userInput);
      data.preferredDate = dateInfo.date;
      data.preferredTime = dateInfo.time;

      // TODO: Check availability in database

      return {
        text: `I've got you down for ${data.preferredDate} at ${data.preferredTime}. I'll send you a confirmation SMS. Is there anything else?`,
        nextPhase: 'closing',
        action: 'book',
        data: {
          preferredDate: data.preferredDate,
          preferredTime: data.preferredTime,
        },
      };
    }

    return {
      text: "Your booking is confirmed!",
      nextPhase: 'closing',
    };
  }

  /**
   * Handle quote request
   */
  private handleQuote(
    session: ConversationState,
    userInput: string
  ): ConversationResponse {
    // TODO: Calculate quote based on service type, suburb, urgency
    return {
      text: "I'll have someone review this and send you a detailed quote within the hour. We'll text it to your phone.",
      nextPhase: 'closing',
      action: 'quote',
    };
  }

  /**
   * Handle escalation
   */
  private handleEscalation(
    session: ConversationState,
    userInput: string
  ): ConversationResponse {
    return {
      text: "I'm connecting you with someone who can better help you. Please hold.",
      nextPhase: 'closing',
      action: 'escalate',
    };
  }

  /**
   * Handle closing
   */
  private handleClosing(
    session: ConversationState,
    userInput: string
  ): ConversationResponse {
    return {
      text: "Thanks for calling! We'll see you soon. Have a great day!",
      nextPhase: 'closing',
      action: 'hangup',
    };
  }

  // ========================================================================
  // HELPER METHODS
  // ========================================================================

  private isEmergency(input: string): boolean {
    const emergencyKeywords = [
      'emergency',
      'urgent',
      'asap',
      'now',
      'immediately',
      'flooding',
      'sparking',
      'smoke',
      'fire',
      'leak',
    ];
    return emergencyKeywords.some((keyword) => input.includes(keyword));
  }

  private isBookingIntent(input: string): boolean {
    const bookingKeywords = ['book', 'appointment', 'schedule', 'visit', 'come out'];
    return bookingKeywords.some((keyword) => input.includes(keyword));
  }

  private isQuoteIntent(input: string): boolean {
    const quoteKeywords = ['quote', 'how much', 'cost', 'price', 'estimate'];
    return quoteKeywords.some((keyword) => input.includes(keyword));
  }

  private extractName(input: string): string {
    // Simple name extraction - can be enhanced with NLP
    const match = input.match(/(?:my name is|i'm|this is)\s+([a-z]+(?:\s+[a-z]+)?)/i);
    return match ? match[1] : input.split(' ')[0];
  }

  private extractPhone(input: string): string {
    // Extract Australian phone number
    const match = input.match(/(?:04|03|02|07|08)\s?\d{4}\s?\d{4}/);
    return match ? match[0].replace(/\s/g, '') : input.replace(/\D/g, '');
  }

  private extractSuburb(input: string): string {
    // Extract suburb name - can be enhanced with Perth suburbs validation
    return input.replace(/(?:i'm in|located in|from)\s+/i, '').trim();
  }

  private extractServiceType(input: string): string {
    const serviceMap: Record<string, string> = {
      'hot water': 'Hot Water System',
      'hws': 'Hot Water System',
      'aircon': 'Air Conditioning',
      'air conditioning': 'Air Conditioning',
      'pool': 'Pool Service',
      'electrical': 'Electrical',
      'plumbing': 'Plumbing',
      'leak': 'Plumbing',
      'drain': 'Plumbing',
      'power': 'Electrical',
      'light': 'Electrical',
    };

    const lowerInput = input.toLowerCase();
    for (const [key, value] of Object.entries(serviceMap)) {
      if (lowerInput.includes(key)) {
        return value;
      }
    }

    return 'General Service';
  }

  private extractDate(input: string): { date: string; time: string } {
    const lowerInput = input.toLowerCase();

    // Handle relative dates
    if (lowerInput.includes('today')) {
      return { date: 'today', time: 'afternoon' };
    }
    if (lowerInput.includes('tomorrow')) {
      return { date: 'tomorrow', time: 'morning' };
    }

    // Extract time
    let time = 'morning';
    if (lowerInput.includes('afternoon')) time = 'afternoon';
    if (lowerInput.includes('evening')) time = 'evening';

    return { date: 'tomorrow', time };
  }
}

// Export singleton instance
export const conversationManager = new ConversationManager();
