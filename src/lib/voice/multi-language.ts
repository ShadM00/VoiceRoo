/**
 * Multi-Language Support for Australian Diverse Market
 * Supports Italian, Greek, Mandarin alongside English
 */

export type SupportedLanguage = 'en' | 'it' | 'el' | 'zh';

export interface LanguageConfig {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  elevenLabsVoiceId?: string; // Specific voice for this language
  googleSpeechCode: string; // Google Speech-to-Text language code
}

/**
 * Language configurations
 */
export const SUPPORTED_LANGUAGES: Record<SupportedLanguage, LanguageConfig> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    elevenLabsVoiceId: process.env.ELEVENLABS_VOICE_ID_ADAM, // Australian English
    googleSpeechCode: 'en-AU',
  },
  it: {
    code: 'it',
    name: 'Italian',
    nativeName: 'Italiano',
    elevenLabsVoiceId: process.env.ELEVENLABS_VOICE_ID_ITALIAN,
    googleSpeechCode: 'it-IT',
  },
  el: {
    code: 'el',
    name: 'Greek',
    nativeName: 'Ελληνικά',
    elevenLabsVoiceId: process.env.ELEVENLABS_VOICE_ID_GREEK,
    googleSpeechCode: 'el-GR',
  },
  zh: {
    code: 'zh',
    name: 'Mandarin',
    nativeName: '中文',
    elevenLabsVoiceId: process.env.ELEVENLABS_VOICE_ID_MANDARIN,
    googleSpeechCode: 'zh-CN',
  },
};

/**
 * Trade terminology translations
 */
export const TRADE_TRANSLATIONS: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    'electrician': 'electrician',
    'plumber': 'plumber',
    'emergency': 'emergency',
    'appointment': 'appointment',
    'quote': 'quote',
    'how_can_help': 'How can I help you today?',
    'confirm_booking': 'Your appointment is confirmed',
    'emergency_service': 'This is an emergency service',
  },
  it: {
    'electrician': 'elettricista',
    'plumber': 'idraulico',
    'emergency': 'emergenza',
    'appointment': 'appuntamento',
    'quote': 'preventivo',
    'how_can_help': 'Come posso aiutarla oggi?',
    'confirm_booking': 'Il suo appuntamento è confermato',
    'emergency_service': 'Questo è un servizio di emergenza',
  },
  el: {
    'electrician': 'ηλεκτρολόγος',
    'plumber': 'υδραυλικός',
    'emergency': 'επείγον',
    'appointment': 'ραντεβού',
    'quote': 'προσφορά',
    'how_can_help': 'Πώς μπορώ να σας βοηθήσω σήμερα;',
    'confirm_booking': 'Το ραντεβού σας επιβεβαιώνεται',
    'emergency_service': 'Αυτή είναι υπηρεσία έκτακτης ανάγκης',
  },
  zh: {
    'electrician': '电工',
    'plumber': '水管工',
    'emergency': '紧急',
    'appointment': '预约',
    'quote': '报价',
    'how_can_help': '我今天能为您提供什么帮助?',
    'confirm_booking': '您的预约已确认',
    'emergency_service': '这是紧急服务',
  },
};

/**
 * Greeting phrases by language
 */
export const GREETINGS: Record<SupportedLanguage, string[]> = {
  en: [
    "G'day! Thanks for calling.",
    "Hello! How can I help?",
    "Good day! What can I do for you?",
  ],
  it: [
    "Buongiorno! Grazie per aver chiamato.",
    "Salve! Come posso aiutarla?",
    "Ciao! Cosa posso fare per lei?",
  ],
  el: [
    "Γεια σας! Ευχαριστώ που καλέσατε.",
    "Καλημέρα! Πώς μπορώ να βοηθήσω;",
    "Γεια! Τι μπορώ να κάνω για σας;",
  ],
  zh: [
    "您好！感谢您的来电。",
    "你好！我能帮您什么?",
    "早上好！有什么可以为您效劳的?",
  ],
};

/**
 * Detect language from spoken text (basic detection)
 */
export function detectLanguage(text: string): SupportedLanguage {
  // Check for Greek characters
  if (/[\u0370-\u03FF\u1F00-\u1FFF]/.test(text)) {
    return 'el';
  }

  // Check for Chinese characters
  if (/[\u4E00-\u9FFF]/.test(text)) {
    return 'zh';
  }

  // Check for Italian patterns (very basic)
  const italianWords = ['buongiorno', 'grazie', 'ciao', 'salve', 'elettricista', 'idraulico'];
  if (italianWords.some(word => text.toLowerCase().includes(word))) {
    return 'it';
  }

  // Default to English (Australian)
  return 'en';
}

/**
 * Get translation for a key
 */
export function translate(key: string, language: SupportedLanguage): string {
  return TRADE_TRANSLATIONS[language]?.[key] || TRADE_TRANSLATIONS.en[key] || key;
}

/**
 * Get greeting in specified language
 */
export function getGreeting(language: SupportedLanguage): string {
  const greetings = GREETINGS[language] || GREETINGS.en;
  return greetings[Math.floor(Math.random() * greetings.length)];
}

/**
 * Get language config
 */
export function getLanguageConfig(language: SupportedLanguage): LanguageConfig {
  return SUPPORTED_LANGUAGES[language] || SUPPORTED_LANGUAGES.en;
}

/**
 * Check if language is supported
 */
export function isLanguageSupported(language: string): language is SupportedLanguage {
  return ['en', 'it', 'el', 'zh'].includes(language);
}

/**
 * SMS templates by language
 */
export const SMS_TEMPLATES: Record<SupportedLanguage, {
  confirmation: string;
  reminder: string;
  cancellation: string;
}> = {
  en: {
    confirmation: "G'day! Your appointment with {business} is confirmed for {date} at {time}. See you then!",
    reminder: "Reminder: Your appointment with {business} is in 30 minutes at {address}.",
    cancellation: "Your appointment with {business} on {date} has been cancelled. Call us to reschedule.",
  },
  it: {
    confirmation: "Buongiorno! Il suo appuntamento con {business} è confermato per {date} alle {time}. A presto!",
    reminder: "Promemoria: Il suo appuntamento con {business} è tra 30 minuti presso {address}.",
    cancellation: "Il suo appuntamento con {business} del {date} è stato cancellato. Ci chiami per riprogrammare.",
  },
  el: {
    confirmation: "Γεια σας! Το ραντεβού σας με {business} επιβεβαιώνεται για {date} στις {time}. Τα λέμε!",
    reminder: "Υπενθύμιση: Το ραντεβού σας με {business} είναι σε 30 λεπτά στη διεύθυνση {address}.",
    cancellation: "Το ραντεβού σας με {business} στις {date} ακυρώθηκε. Καλέστε μας για αναπρογραμματισμό.",
  },
  zh: {
    confirmation: "您好！您与{business}的预约已确认，时间为{date} {time}。到时见！",
    reminder: "提醒：您与{business}的预约将在30分钟后开始，地址：{address}。",
    cancellation: "您与{business}在{date}的预约已取消。请致电重新预约。",
  },
};

/**
 * Generate SMS in specified language
 */
export function generateSMS(
  template: 'confirmation' | 'reminder' | 'cancellation',
  language: SupportedLanguage,
  variables: Record<string, string>
): string {
  let sms = SMS_TEMPLATES[language][template];

  // Replace variables
  for (const [key, value] of Object.entries(variables)) {
    sms = sms.replace(new RegExp(`{${key}}`, 'g'), value);
  }

  return sms;
}

/**
 * Voice configuration for multilingual TTS
 */
export interface MultilingualVoiceConfig {
  language: SupportedLanguage;
  voiceId: string;
  speed: number; // 0.5 to 2.0
  stability: number; // 0 to 1
  similarityBoost: number; // 0 to 1
}

/**
 * Get voice configuration for language
 */
export function getVoiceConfig(language: SupportedLanguage): MultilingualVoiceConfig {
  const config = SUPPORTED_LANGUAGES[language];

  return {
    language,
    voiceId: config.elevenLabsVoiceId || process.env.ELEVENLABS_VOICE_ID_ADAM || '',
    speed: 1.0,
    stability: 0.75,
    similarityBoost: 0.75,
  };
}

/**
 * Australian multicultural trade phrases
 * Common phrases used by Italian, Greek, and Chinese Australian tradies
 */
export const MULTICULTURAL_PHRASES: Record<SupportedLanguage, string[]> = {
  en: [
    "No worries mate",
    "She'll be right",
    "Too easy",
    "Good onya",
  ],
  it: {
    // Italian-Australians often mix English and Italian
    phrases: [
      "Tutto a posto", // All good
      "Perfetto", // Perfect
      "Va bene", // Okay
    ],
  } as any,
  el: {
    // Greek-Australians
    phrases: [
      "Εντάξει", // Okay
      "Τέλεια", // Perfect
      "Όλα καλά", // All good
    ],
  } as any,
  zh: {
    // Chinese-Australians
    phrases: [
      "没问题", // No problem
      "好的", // Okay
      "明白了", // Understood
    ],
  } as any,
};

/**
 * Bilingual mode: Mix English with native language for second-gen immigrants
 */
export function getBilingualResponse(
  englishText: string,
  language: SupportedLanguage,
  bilingualMode: boolean = false
): string {
  if (!bilingualMode || language === 'en') {
    return englishText;
  }

  // Keep technical terms in English, translate casual phrases
  // This is common for second-generation Italian/Greek/Chinese Australians
  // Example: "G'day! Your elettricista appointment is confirmed"

  return englishText; // In production, implement smart translation
}
