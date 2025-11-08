/**
 * ElevenLabs Voice Engine
 * Handles text-to-speech conversion with Australian voice profiles
 */

export interface VoiceOptions {
  voiceId?: string;
  speed?: number;
  stability?: number;
  similarityBoost?: number;
  style?: number;
  useSpeakerBoost?: boolean;
}

export interface VoiceSynthesisResult {
  audioUrl: string;
  audioBuffer?: Buffer;
  durationMs: number;
  characterCount: number;
}

const ELEVENLABS_API_URL = 'https://api.elevenlabs.io/v1';

// Default Australian voice IDs (to be configured)
const DEFAULT_VOICES = {
  adam: process.env.ELEVENLABS_VOICE_ID_ADAM || 'pNInz6obpgDQGcFmaJgB', // Professional male
  bella: process.env.ELEVENLABS_VOICE_ID_BELLA || 'EXAVITQu4vr4xnSDxMaL', // Professional female
};

export class VoiceEngine {
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.ELEVENLABS_API_KEY || '';

    if (!this.apiKey) {
      console.warn('ElevenLabs API key not configured');
    }
  }

  /**
   * Convert text to speech using ElevenLabs
   */
  async synthesize(
    text: string,
    options: VoiceOptions = {}
  ): Promise<VoiceSynthesisResult> {
    const startTime = Date.now();

    try {
      const voiceId = options.voiceId || DEFAULT_VOICES.adam;

      const response = await fetch(
        `${ELEVENLABS_API_URL}/text-to-speech/${voiceId}`,
        {
          method: 'POST',
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': this.apiKey,
          },
          body: JSON.stringify({
            text,
            model_id: 'eleven_monolingual_v1',
            voice_settings: {
              stability: options.stability ?? 0.5,
              similarity_boost: options.similarityBoost ?? 0.75,
              style: options.style ?? 0.0,
              use_speaker_boost: options.useSpeakerBoost ?? true,
            },
          }),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`ElevenLabs API error: ${response.status} ${error}`);
      }

      const audioBuffer = Buffer.from(await response.arrayBuffer());
      const durationMs = Date.now() - startTime;

      // TODO: Upload to storage and get URL
      const audioUrl = ''; // Placeholder

      return {
        audioUrl,
        audioBuffer,
        durationMs,
        characterCount: text.length,
      };
    } catch (error) {
      console.error('Voice synthesis error:', error);
      throw error;
    }
  }

  /**
   * Stream text-to-speech for real-time playback
   */
  async synthesizeStream(
    text: string,
    options: VoiceOptions = {}
  ): Promise<ReadableStream> {
    try {
      const voiceId = options.voiceId || DEFAULT_VOICES.adam;

      const response = await fetch(
        `${ELEVENLABS_API_URL}/text-to-speech/${voiceId}/stream`,
        {
          method: 'POST',
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': this.apiKey,
          },
          body: JSON.stringify({
            text,
            model_id: 'eleven_monolingual_v1',
            voice_settings: {
              stability: options.stability ?? 0.5,
              similarity_boost: options.similarityBoost ?? 0.75,
              style: options.style ?? 0.0,
              use_speaker_boost: options.useSpeakerBoost ?? true,
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`ElevenLabs streaming error: ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No response body received');
      }

      return response.body;
    } catch (error) {
      console.error('Voice synthesis streaming error:', error);
      throw error;
    }
  }

  /**
   * Get available voices
   */
  async getVoices() {
    try {
      const response = await fetch(`${ELEVENLABS_API_URL}/voices`, {
        headers: {
          'xi-api-key': this.apiKey,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch voices: ${response.status}`);
      }

      const data = await response.json();
      return data.voices;
    } catch (error) {
      console.error('Error fetching voices:', error);
      throw error;
    }
  }

  /**
   * Clone a voice (Enterprise feature)
   */
  async cloneVoice(
    name: string,
    audioFiles: File[],
    description?: string
  ) {
    try {
      const formData = new FormData();
      formData.append('name', name);

      audioFiles.forEach((file, index) => {
        formData.append(`files[${index}]`, file);
      });

      if (description) {
        formData.append('description', description);
      }

      const response = await fetch(`${ELEVENLABS_API_URL}/voices/add`, {
        method: 'POST',
        headers: {
          'xi-api-key': this.apiKey,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Voice cloning error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Voice cloning error:', error);
      throw error;
    }
  }

  /**
   * Check API usage and quota
   */
  async getUsage() {
    try {
      const response = await fetch(`${ELEVENLABS_API_URL}/user`, {
        headers: {
          'xi-api-key': this.apiKey,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch usage: ${response.status}`);
      }

      const data = await response.json();
      return {
        characterCount: data.subscription.character_count,
        characterLimit: data.subscription.character_limit,
        canExtendCharacterLimit: data.subscription.can_extend_character_limit,
      };
    } catch (error) {
      console.error('Error fetching usage:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const voiceEngine = new VoiceEngine();

/**
 * Helper function to generate Australian trade-specific greetings
 */
export function generateTradeGreeting(
  tradeName: string,
  businessName: string,
  timeOfDay: 'morning' | 'afternoon' | 'evening'
): string {
  const greetings = {
    morning: "G'day",
    afternoon: "G'day",
    evening: "Good evening",
  };

  return `${greetings[timeOfDay]}, thanks for calling ${businessName}. This is your AI assistant. How can I help you today?`;
}

/**
 * Apply Perth-specific pronunciation adjustments
 */
export function applyPerthPronunciation(text: string): string {
  // Common Perth/Australian pronunciation adjustments
  const replacements: Record<string, string> = {
    'hello': "g'day",
    'you are': "you're",
    'going to': 'gonna',
    'want to': 'wanna',
    // Add phonetic spelling for better Australian accent
    'schedule': 'shedule',
  };

  let adjusted = text;
  for (const [key, value] of Object.entries(replacements)) {
    adjusted = adjusted.replace(new RegExp(key, 'gi'), value);
  }

  return adjusted;
}
