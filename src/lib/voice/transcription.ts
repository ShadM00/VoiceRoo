/**
 * Google Speech-to-Text Integration
 * Handles audio transcription with Australian English optimization
 */

export interface TranscriptionOptions {
  languageCode?: string;
  enableAutomaticPunctuation?: boolean;
  enableWordTimeOffsets?: boolean;
  model?: string;
  useEnhanced?: boolean;
}

export interface TranscriptionResult {
  transcript: string;
  confidence: number;
  words?: Array<{
    word: string;
    startTime: number;
    endTime: number;
    confidence: number;
  }>;
}

export interface TranscriptionAlternative {
  transcript: string;
  confidence: number;
}

const GOOGLE_SPEECH_API_URL = 'https://speech.googleapis.com/v1/speech:recognize';

export class SpeechToText {
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.GOOGLE_SPEECH_API_KEY || '';

    if (!this.apiKey) {
      console.warn('Google Speech API key not configured');
    }
  }

  /**
   * Transcribe audio buffer to text
   */
  async transcribe(
    audioBuffer: Buffer,
    options: TranscriptionOptions = {}
  ): Promise<TranscriptionResult> {
    try {
      // Convert buffer to base64
      const audioContent = audioBuffer.toString('base64');

      const requestBody = {
        config: {
          encoding: 'LINEAR16',
          sampleRateHertz: 16000,
          languageCode: options.languageCode || 'en-AU', // Australian English
          enableAutomaticPunctuation: options.enableAutomaticPunctuation ?? true,
          enableWordTimeOffsets: options.enableWordTimeOffsets ?? false,
          model: options.model || 'phone_call', // Optimized for phone calls
          useEnhanced: options.useEnhanced ?? true,
          // Alternative language codes for better recognition
          alternativeLanguageCodes: ['en-US', 'en-GB'],
        },
        audio: {
          content: audioContent,
        },
      };

      const response = await fetch(
        `${GOOGLE_SPEECH_API_URL}?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Google Speech API error: ${response.status} ${error}`);
      }

      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        return {
          transcript: '',
          confidence: 0,
        };
      }

      const result = data.results[0];
      const alternative = result.alternatives[0];

      // Extract word time offsets if enabled
      let words: TranscriptionResult['words'];
      if (options.enableWordTimeOffsets && alternative.words) {
        words = alternative.words.map((word: any) => ({
          word: word.word,
          startTime: parseFloat(word.startTime?.seconds || 0) +
                     parseFloat(word.startTime?.nanos || 0) / 1e9,
          endTime: parseFloat(word.endTime?.seconds || 0) +
                   parseFloat(word.endTime?.nanos || 0) / 1e9,
          confidence: word.confidence || 0,
        }));
      }

      return {
        transcript: alternative.transcript,
        confidence: alternative.confidence,
        words,
      };
    } catch (error) {
      console.error('Transcription error:', error);
      throw error;
    }
  }

  /**
   * Stream transcription for real-time processing
   */
  async transcribeStream(
    audioStream: ReadableStream,
    options: TranscriptionOptions = {}
  ): Promise<AsyncIterableIterator<TranscriptionResult>> {
    // Google Cloud Streaming API requires gRPC
    // This is a placeholder for future implementation
    throw new Error('Streaming transcription not yet implemented');
  }

  /**
   * Transcribe from audio URL
   */
  async transcribeFromUrl(
    audioUrl: string,
    options: TranscriptionOptions = {}
  ): Promise<TranscriptionResult> {
    try {
      const requestBody = {
        config: {
          encoding: 'LINEAR16',
          sampleRateHertz: 16000,
          languageCode: options.languageCode || 'en-AU',
          enableAutomaticPunctuation: options.enableAutomaticPunctuation ?? true,
          model: options.model || 'phone_call',
          useEnhanced: options.useEnhanced ?? true,
        },
        audio: {
          uri: audioUrl,
        },
      };

      const response = await fetch(
        `${GOOGLE_SPEECH_API_URL}?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        throw new Error(`Google Speech API error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        return {
          transcript: '',
          confidence: 0,
        };
      }

      const alternative = data.results[0].alternatives[0];

      return {
        transcript: alternative.transcript,
        confidence: alternative.confidence,
      };
    } catch (error) {
      console.error('URL transcription error:', error);
      throw error;
    }
  }

  /**
   * Get multiple transcription alternatives
   */
  async getAlternatives(
    audioBuffer: Buffer,
    maxAlternatives: number = 3
  ): Promise<TranscriptionAlternative[]> {
    try {
      const audioContent = audioBuffer.toString('base64');

      const requestBody = {
        config: {
          encoding: 'LINEAR16',
          sampleRateHertz: 16000,
          languageCode: 'en-AU',
          maxAlternatives: maxAlternatives,
          model: 'phone_call',
          useEnhanced: true,
        },
        audio: {
          content: audioContent,
        },
      };

      const response = await fetch(
        `${GOOGLE_SPEECH_API_URL}?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        throw new Error(`Google Speech API error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        return [];
      }

      return data.results[0].alternatives.map((alt: any) => ({
        transcript: alt.transcript,
        confidence: alt.confidence,
      }));
    } catch (error) {
      console.error('Alternatives transcription error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const speechToText = new SpeechToText();

/**
 * Process Perth-specific terminology in transcript
 */
export function processPerthTerminology(transcript: string): string {
  const terminology: Record<string, string> = {
    'HWS': 'hot water system',
    'H.W.S': 'hot water system',
    'aircon': 'air conditioning',
    'air con': 'air conditioning',
    'sparky': 'electrician',
    'sparkie': 'electrician',
  };

  let processed = transcript;
  for (const [slang, formal] of Object.entries(terminology)) {
    const regex = new RegExp(`\\b${slang}\\b`, 'gi');
    processed = processed.replace(regex, formal);
  }

  return processed;
}

/**
 * Extract intent from transcript
 */
export function extractIntent(transcript: string): {
  intent: string;
  confidence: number;
} {
  const lowerTranscript = transcript.toLowerCase();

  // Emergency keywords
  const emergencyKeywords = [
    'emergency',
    'urgent',
    'asap',
    'right now',
    'immediately',
    'flooding',
    'sparking',
    'fire',
    'smoke',
  ];

  // Booking keywords
  const bookingKeywords = [
    'book',
    'appointment',
    'schedule',
    'when can you',
    'available',
    'come out',
  ];

  // Quote keywords
  const quoteKeywords = [
    'quote',
    'how much',
    'cost',
    'price',
    'estimate',
  ];

  // Check for emergency first
  if (emergencyKeywords.some((keyword) => lowerTranscript.includes(keyword))) {
    return { intent: 'emergency', confidence: 0.9 };
  }

  // Check for booking
  if (bookingKeywords.some((keyword) => lowerTranscript.includes(keyword))) {
    return { intent: 'booking', confidence: 0.85 };
  }

  // Check for quote
  if (quoteKeywords.some((keyword) => lowerTranscript.includes(keyword))) {
    return { intent: 'quote', confidence: 0.8 };
  }

  return { intent: 'inquiry', confidence: 0.5 };
}
