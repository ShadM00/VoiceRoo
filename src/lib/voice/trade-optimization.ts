/**
 * Voice Quality Optimization for Trade Conversations
 *
 * Optimizations for:
 * - Trade-specific pronunciation (technical terms)
 * - Australian accent fidelity
 * - Professional yet approachable tone
 * - Natural conversation flow
 * - Reduced latency
 */

import { VoiceProfile } from '@/lib/types/database';

// ============================================================================
// Types
// ============================================================================

export interface VoiceOptimization {
  ssml: string; // Speech Synthesis Markup Language
  prosody: ProsodySettings;
  pronunciation: PronunciationRule[];
  emotionalTone: EmotionalTone;
}

export interface ProsodySettings {
  rate: 'x-slow' | 'slow' | 'medium' | 'fast' | 'x-fast';
  pitch: 'x-low' | 'low' | 'medium' | 'high' | 'x-high';
  volume: 'silent' | 'x-soft' | 'soft' | 'medium' | 'loud' | 'x-loud';
}

export interface PronunciationRule {
  word: string;
  phoneme: string; // IPA or X-SAMPA phonetic notation
  context?: string; // When to apply this pronunciation
}

export type EmotionalTone =
  | 'professional' // Standard business tone
  | 'friendly' // Warm and approachable
  | 'urgent' // For emergencies
  | 'empathetic' // For complaints/issues
  | 'enthusiastic'; // For positive interactions

// ============================================================================
// Trade-Specific Pronunciations
// ============================================================================

export const TRADE_PRONUNCIATIONS: PronunciationRule[] = [
  // Electrical terms
  { word: 'HVAC', phoneme: 'eɪtʃ.viː.eɪ.siː' },
  { word: 'kW', phoneme: 'kɪləwɒt' },
  { word: 'RCD', phoneme: 'ɑː.siː.diː' },
  { word: 'LED', phoneme: 'ɛl.iː.diː' },
  { word: 'GPO', phoneme: 'dʒiː.piː.əʊ', context: 'power point' },

  // Plumbing terms
  { word: 'PVC', phoneme: 'piː.viː.siː' },
  { word: 'HWS', phoneme: 'eɪtʃ.dʌbljuː.ɛs', context: 'hot water system' },

  // Perth suburbs (ensure correct pronunciation)
  { word: 'Joondalup', phoneme: 'dʒuːn.də.lʌp' },
  { word: 'Fremantle', phoneme: 'friː.mæn.təl' },
  { word: 'Subiaco', phoneme: 'suː.biː.ɑː.kəʊ' },
  { word: 'Rockingham', phoneme: 'rɒk.ɪŋ.əm' },
  { word: 'Mandurah', phoneme: 'mæn.dʒʊə.rə' },

  // Australian slang
  { word: "G'day", phoneme: 'ɡʊd.deɪ' },
  { word: 'arvo', phoneme: 'ɑː.vəʊ' },
  { word: 'sparky', phoneme: 'spɑː.ki' },
];

// ============================================================================
// SSML Generation
// ============================================================================

/**
 * Convert text to SSML with trade-specific optimizations
 */
export function generateTradeSSML(
  text: string,
  tone: EmotionalTone = 'professional',
  urgency?: 'emergency' | 'urgent' | 'standard'
): string {
  // Apply pronunciation corrections
  let processedText = applyPronunciations(text);

  // Get prosody settings based on tone and urgency
  const prosody = getProsodyForContext(tone, urgency);

  // Build SSML
  let ssml = '<speak>';

  // Add prosody wrapper
  ssml += `<prosody rate="${prosody.rate}" pitch="${prosody.pitch}" volume="${prosody.volume}">`;

  // Add emphasis for important words
  processedText = addEmphasis(processedText, urgency);

  // Add pauses for natural flow
  processedText = addNaturalPauses(processedText);

  ssml += processedText;
  ssml += '</prosody>';
  ssml += '</speak>';

  return ssml;
}

/**
 * Apply pronunciation rules to text
 */
function applyPronunciations(text: string): string {
  let result = text;

  TRADE_PRONUNCIATIONS.forEach((rule) => {
    // Use phoneme tag for ElevenLabs/Google TTS
    const regex = new RegExp(`\\b${rule.word}\\b`, 'gi');
    result = result.replace(regex, (match) => {
      return `<phoneme alphabet="ipa" ph="${rule.phoneme}">${match}</phoneme>`;
    });
  });

  return result;
}

/**
 * Get prosody settings for context
 */
function getProsodyForContext(
  tone: EmotionalTone,
  urgency?: 'emergency' | 'urgent' | 'standard'
): ProsodySettings {
  // Base settings
  let settings: ProsodySettings = {
    rate: 'medium',
    pitch: 'medium',
    volume: 'medium',
  };

  // Adjust for tone
  switch (tone) {
    case 'professional':
      settings.rate = 'medium';
      settings.pitch = 'medium';
      break;

    case 'friendly':
      settings.pitch = 'high';
      settings.rate = 'medium';
      break;

    case 'urgent':
      settings.rate = 'fast';
      settings.pitch = 'high';
      settings.volume = 'loud';
      break;

    case 'empathetic':
      settings.rate = 'slow';
      settings.pitch = 'low';
      settings.volume = 'soft';
      break;

    case 'enthusiastic':
      settings.rate = 'fast';
      settings.pitch = 'high';
      settings.volume = 'loud';
      break;
  }

  // Override for emergencies
  if (urgency === 'emergency') {
    settings.rate = 'fast';
    settings.volume = 'loud';
  }

  return settings;
}

/**
 * Add emphasis to important words
 */
function addEmphasis(text: string, urgency?: string): string {
  const emphasisWords = ['emergency', 'urgent', 'immediately', 'now', 'asap'];

  let result = text;

  if (urgency === 'emergency') {
    emphasisWords.forEach((word) => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      result = result.replace(regex, (match) => {
        return `<emphasis level="strong">${match}</emphasis>`;
      });
    });
  }

  return result;
}

/**
 * Add natural pauses for better flow
 */
function addNaturalPauses(text: string): string {
  let result = text;

  // Add short pauses after sentences
  result = result.replace(/\.\s+/g, '.<break time="500ms"/> ');

  // Add brief pauses after commas
  result = result.replace(/,\s+/g, ',<break time="200ms"/> ');

  // Add pause after questions
  result = result.replace(/\?\s+/g, '?<break time="700ms"/> ');

  return result;
}

// ============================================================================
// Voice Profile Optimization
// ============================================================================

/**
 * Get optimized voice settings for trade type
 */
export function getTradeVoiceProfile(
  tradeType: 'electrician' | 'plumber' | 'hvac' | 'pool'
): Partial<VoiceProfile> {
  const baseProfile = {
    language: 'en-AU',
    speaking_rate: 1.0,
    pitch: 0,
  };

  const tradeSettings = {
    electrician: {
      voice_id: 'adam', // Professional male voice
      speaking_rate: 1.05, // Slightly faster for technical confidence
      pitch: 0,
    },
    plumber: {
      voice_id: 'adam',
      speaking_rate: 1.0,
      pitch: -2, // Slightly lower for trust
    },
    hvac: {
      voice_id: 'adam',
      speaking_rate: 1.1,
      pitch: 0,
    },
    pool: {
      voice_id: 'bella', // Friendly female voice option
      speaking_rate: 0.95, // Relaxed pace
      pitch: 2, // Slightly higher for approachability
    },
  };

  return {
    ...baseProfile,
    ...tradeSettings[tradeType],
  };
}

// ============================================================================
// Conversation Flow Optimization
// ============================================================================

/**
 * Optimize conversation for reduced latency
 */
export function optimizeForLatency(text: string): {
  chunks: string[];
  streamable: boolean;
} {
  // Break long responses into streamable chunks
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];

  // Group into chunks of max 2 sentences for streaming
  const chunks: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) {
    const chunk = sentences.slice(i, i + 2).join(' ').trim();
    chunks.push(chunk);
  }

  return {
    chunks,
    streamable: chunks.length > 1,
  };
}

/**
 * Pre-generate common phrases for instant playback
 */
export const PREGENERATED_PHRASES = [
  "G'day! Thanks for calling. How can I help you today?",
  'Can you tell me your location?',
  'Is this an emergency?',
  'Let me get you booked in.',
  "I'll send you an SMS confirmation.",
  'Thanks for calling! Have a great day.',
  "We'll be there as soon as possible.",
  'Can I get your name and phone number?',
];

/**
 * Check if phrase should use pre-generated audio
 */
export function shouldUsePregenerated(text: string): string | null {
  const normalized = text.toLowerCase().trim();

  for (const phrase of PREGENERATED_PHRASES) {
    if (normalized === phrase.toLowerCase()) {
      return phrase;
    }
  }

  return null;
}

// ============================================================================
// Quality Metrics
// ============================================================================

export interface VoiceQualityMetrics {
  naturalness: number; // 0-5
  clarity: number; // 0-5
  appropriateness: number; // 0-5
  latency: number; // milliseconds
  overall: number; // 0-5
}

/**
 * Calculate voice quality score
 */
export function calculateVoiceQuality(
  feedback: Partial<VoiceQualityMetrics>
): VoiceQualityMetrics {
  const naturalness = feedback.naturalness || 0;
  const clarity = feedback.clarity || 0;
  const appropriateness = feedback.appropriateness || 0;
  const latency = feedback.latency || 3000;

  // Latency score: <1s=5, <2s=4, <3s=3, <4s=2, >4s=1
  const latencyScore =
    latency < 1000
      ? 5
      : latency < 2000
      ? 4
      : latency < 3000
      ? 3
      : latency < 4000
      ? 2
      : 1;

  const overall =
    (naturalness + clarity + appropriateness + latencyScore) / 4;

  return {
    naturalness,
    clarity,
    appropriateness,
    latency,
    overall: Math.round(overall * 10) / 10,
  };
}

// ============================================================================
// Australian Accent Optimization
// ============================================================================

/**
 * Enhance Australian accent features
 */
export function enhanceAustralianAccent(text: string): string {
  let result = text;

  // Replace formal with casual Australian
  const replacements: Record<string, string> = {
    'Hello': "G'day",
    'Good afternoon': "G'day",
    'this afternoon': 'this arvo',
    'this morning': 'this morning',
    'tomorrow': 'tomoz',
    'definitely': 'definitely', // Keep formal in business context
    'immediately': 'straight away',
    'certainly': 'no worries',
    'you are welcome': "no worries mate",
  };

  Object.entries(replacements).forEach(([formal, casual]) => {
    const regex = new RegExp(`\\b${formal}\\b`, 'gi');
    result = result.replace(regex, casual);
  });

  return result;
}

/**
 * Get optimal voice settings for Perth customers
 */
export function getPerthVoiceSettings(): {
  voice_id: string;
  stability: number;
  similarity_boost: number;
  style: number;
} {
  return {
    voice_id: 'adam', // ElevenLabs Australian voice
    stability: 0.75, // High stability for professional tone
    similarity_boost: 0.8, // Strong accent features
    style: 0.5, // Balanced between expressive and consistent
  };
}
