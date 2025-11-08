/**
 * Twilio Client Wrapper
 * Handles voice calls and SMS for Australian numbers
 */

export interface TwilioConfig {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
  webhookSecret?: string;
}

export interface CallOptions {
  to: string;
  from?: string;
  url?: string;
  statusCallback?: string;
  statusCallbackMethod?: 'GET' | 'POST';
  record?: boolean;
  timeout?: number;
}

export interface SmsOptions {
  to: string;
  from?: string;
  body: string;
  statusCallback?: string;
}

export interface CallStatus {
  sid: string;
  status: string;
  duration: string;
  from: string;
  to: string;
  price: string;
  recordingUrl?: string;
}

export class TwilioClient {
  private config: TwilioConfig;
  private client: any;

  constructor(config?: Partial<TwilioConfig>) {
    this.config = {
      accountSid: config?.accountSid || process.env.TWILIO_ACCOUNT_SID || '',
      authToken: config?.authToken || process.env.TWILIO_AUTH_TOKEN || '',
      phoneNumber: config?.phoneNumber || process.env.TWILIO_PHONE_NUMBER || '',
      webhookSecret: config?.webhookSecret || process.env.TWILIO_WEBHOOK_SECRET,
    };

    if (!this.config.accountSid || !this.config.authToken) {
      console.warn('Twilio credentials not configured');
    }
  }

  /**
   * Initialize Twilio client
   */
  private async getClient() {
    if (!this.client) {
      const twilio = await import('twilio');
      this.client = twilio.default(this.config.accountSid, this.config.authToken);
    }
    return this.client;
  }

  /**
   * Make an outbound call
   */
  async makeCall(options: CallOptions) {
    try {
      const client = await this.getClient();

      const call = await client.calls.create({
        to: this.formatAustralianNumber(options.to),
        from: options.from || this.config.phoneNumber,
        url: options.url,
        statusCallback: options.statusCallback,
        statusCallbackMethod: options.statusCallbackMethod || 'POST',
        record: options.record ?? true,
        timeout: options.timeout || 30,
      });

      console.log('Outbound call initiated:', call.sid);
      return call;
    } catch (error) {
      console.error('Error making call:', error);
      throw error;
    }
  }

  /**
   * Send SMS message
   */
  async sendSms(options: SmsOptions) {
    try {
      const client = await this.getClient();

      const message = await client.messages.create({
        to: this.formatAustralianNumber(options.to),
        from: options.from || this.config.phoneNumber,
        body: options.body,
        statusCallback: options.statusCallback,
      });

      console.log('SMS sent:', message.sid);
      return message;
    } catch (error) {
      console.error('Error sending SMS:', error);
      throw error;
    }
  }

  /**
   * Get call details
   */
  async getCall(callSid: string): Promise<CallStatus> {
    try {
      const client = await this.getClient();
      const call = await client.calls(callSid).fetch();

      return {
        sid: call.sid,
        status: call.status,
        duration: call.duration,
        from: call.from,
        to: call.to,
        price: call.price,
      };
    } catch (error) {
      console.error('Error fetching call:', error);
      throw error;
    }
  }

  /**
   * Get call recording
   */
  async getRecording(callSid: string): Promise<string | null> {
    try {
      const client = await this.getClient();
      const recordings = await client.recordings.list({ callSid, limit: 1 });

      if (recordings.length > 0) {
        const recording = recordings[0];
        return `https://api.twilio.com${recording.uri.replace('.json', '.mp3')}`;
      }

      return null;
    } catch (error) {
      console.error('Error fetching recording:', error);
      return null;
    }
  }

  /**
   * Update call in progress
   */
  async updateCall(callSid: string, twiml: string) {
    try {
      const client = await this.getClient();

      await client.calls(callSid).update({
        twiml,
      });

      console.log('Call updated:', callSid);
    } catch (error) {
      console.error('Error updating call:', error);
      throw error;
    }
  }

  /**
   * Hangup call
   */
  async hangupCall(callSid: string) {
    try {
      const client = await this.getClient();

      await client.calls(callSid).update({
        status: 'completed',
      });

      console.log('Call ended:', callSid);
    } catch (error) {
      console.error('Error hanging up call:', error);
      throw error;
    }
  }

  /**
   * Validate Twilio webhook signature
   */
  validateWebhook(signature: string, url: string, params: Record<string, any>): boolean {
    if (!this.config.webhookSecret) {
      console.warn('Webhook secret not configured, skipping validation');
      return true;
    }

    try {
      const twilio = require('twilio');
      return twilio.validateRequest(
        this.config.authToken,
        signature,
        url,
        params
      );
    } catch (error) {
      console.error('Webhook validation error:', error);
      return false;
    }
  }

  /**
   * Format phone number for Australian numbers
   */
  private formatAustralianNumber(number: string): string {
    // Remove all non-digit characters
    let cleaned = number.replace(/\D/g, '');

    // Handle Australian mobile numbers (04xx xxx xxx -> +614xx xxx xxx)
    if (cleaned.startsWith('04') && cleaned.length === 10) {
      cleaned = `61${cleaned.substring(1)}`;
    }

    // Handle landlines (08 xxxx xxxx -> +618 xxxx xxxx)
    if (cleaned.startsWith('0') && cleaned.length === 10) {
      cleaned = `61${cleaned.substring(1)}`;
    }

    // Add + prefix if not present
    if (!cleaned.startsWith('+')) {
      cleaned = `+${cleaned}`;
    }

    return cleaned;
  }

  /**
   * Generate TwiML response
   */
  generateTwiml(actions: Array<{ type: string; [key: string]: any }>): string {
    let twiml = '<?xml version="1.0" encoding="UTF-8"?>\n<Response>\n';

    for (const action of actions) {
      switch (action.type) {
        case 'say':
          twiml += `    <Say voice="${action.voice || 'Polly.Nicole'}">${action.text}</Say>\n`;
          break;
        case 'play':
          twiml += `    <Play>${action.url}</Play>\n`;
          break;
        case 'gather':
          twiml += `    <Gather action="${action.action}" method="${action.method || 'POST'}" timeout="${action.timeout || 5}">\n`;
          if (action.prompt) {
            twiml += `        <Say>${action.prompt}</Say>\n`;
          }
          twiml += '    </Gather>\n';
          break;
        case 'record':
          twiml += `    <Record action="${action.action}" maxLength="${action.maxLength || 60}" />\n`;
          break;
        case 'redirect':
          twiml += `    <Redirect>${action.url}</Redirect>\n`;
          break;
        case 'hangup':
          twiml += '    <Hangup/>\n';
          break;
        case 'pause':
          twiml += `    <Pause length="${action.length || 1}"/>\n`;
          break;
      }
    }

    twiml += '</Response>';
    return twiml;
  }
}

// Export singleton instance
export const twilioClient = new TwilioClient();

/**
 * Australian SMS templates
 */
export const SMS_TEMPLATES = {
  appointmentConfirmation: (businessName: string, date: string, time: string) =>
    `G'day! Your appointment with ${businessName} is confirmed for ${date} at ${time}. We'll see you then!`,

  appointmentReminder: (businessName: string, minutes: number) =>
    `Reminder: Your ${businessName} technician will arrive in approximately ${minutes} minutes.`,

  appointmentCancellation: (businessName: string) =>
    `Your appointment with ${businessName} has been cancelled. Please call to reschedule.`,

  emergencyAcknowledgment: (businessName: string, eta: string) =>
    `${businessName} emergency service: We've received your call and will be there within ${eta}. Stay safe!`,

  quoteReady: (businessName: string, amount: string) =>
    `Your quote from ${businessName} is ready: $${amount}. Reply YES to book or call to discuss.`,
};
