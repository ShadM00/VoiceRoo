/**
 * Redis Voice Cache
 * Caches synthesized voice responses for improved performance
 * Target: 70% cache hit rate
 */

import { createHash } from 'crypto';

export interface CacheEntry {
  audioUrl: string;
  audioBuffer?: Buffer;
  characterCount: number;
  createdAt: number;
  hitCount: number;
}

export interface CacheStats {
  hits: number;
  misses: number;
  hitRate: number;
  totalEntries: number;
  totalSize: number;
}

export class VoiceCache {
  private redis: any; // RedisClient type
  private ttl: number = 7 * 24 * 60 * 60; // 7 days in seconds
  private prefix: string = 'voice:';

  constructor(redisClient?: any) {
    this.redis = redisClient;
  }

  /**
   * Initialize Redis connection
   */
  async connect(url?: string, password?: string) {
    // Import Redis only when needed
    const { createClient } = await import('redis');

    this.redis = createClient({
      url: url || process.env.REDIS_URL,
      password: password || process.env.REDIS_PASSWORD,
    });

    this.redis.on('error', (err: Error) => {
      console.error('Redis error:', err);
    });

    await this.redis.connect();
    console.log('Voice cache connected to Redis');
  }

  /**
   * Generate cache key from text and voice options
   */
  private getCacheKey(text: string, voiceId: string, options?: any): string {
    const hash = createHash('sha256')
      .update(JSON.stringify({ text, voiceId, options }))
      .digest('hex');

    return `${this.prefix}${hash}`;
  }

  /**
   * Get cached voice response
   */
  async get(
    text: string,
    voiceId: string,
    options?: any
  ): Promise<CacheEntry | null> {
    if (!this.redis) {
      console.warn('Redis not connected');
      return null;
    }

    try {
      const key = this.getCacheKey(text, voiceId, options);
      const cached = await this.redis.get(key);

      if (!cached) {
        await this.incrementMisses();
        return null;
      }

      const entry: CacheEntry = JSON.parse(cached);

      // Increment hit count
      entry.hitCount++;
      await this.redis.set(key, JSON.stringify(entry), {
        EX: this.ttl,
      });

      await this.incrementHits();

      return entry;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  /**
   * Set voice response in cache
   */
  async set(
    text: string,
    voiceId: string,
    audioUrl: string,
    characterCount: number,
    options?: any,
    audioBuffer?: Buffer
  ): Promise<void> {
    if (!this.redis) {
      console.warn('Redis not connected');
      return;
    }

    try {
      const key = this.getCacheKey(text, voiceId, options);

      const entry: CacheEntry = {
        audioUrl,
        audioBuffer,
        characterCount,
        createdAt: Date.now(),
        hitCount: 0,
      };

      await this.redis.set(key, JSON.stringify(entry), {
        EX: this.ttl,
      });
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  /**
   * Invalidate cache entry
   */
  async invalidate(text: string, voiceId: string, options?: any): Promise<void> {
    if (!this.redis) return;

    try {
      const key = this.getCacheKey(text, voiceId, options);
      await this.redis.del(key);
    } catch (error) {
      console.error('Cache invalidate error:', error);
    }
  }

  /**
   * Clear all voice cache
   */
  async clear(): Promise<void> {
    if (!this.redis) return;

    try {
      const keys = await this.redis.keys(`${this.prefix}*`);
      if (keys.length > 0) {
        await this.redis.del(keys);
      }
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<CacheStats> {
    if (!this.redis) {
      return {
        hits: 0,
        misses: 0,
        hitRate: 0,
        totalEntries: 0,
        totalSize: 0,
      };
    }

    try {
      const hits = parseInt((await this.redis.get('voice:stats:hits')) || '0');
      const misses = parseInt((await this.redis.get('voice:stats:misses')) || '0');
      const total = hits + misses;
      const hitRate = total > 0 ? hits / total : 0;

      const keys = await this.redis.keys(`${this.prefix}*`);
      const totalEntries = keys.filter((k: string) => !k.includes(':stats:')).length;

      let totalSize = 0;
      for (const key of keys) {
        const entry = await this.redis.get(key);
        if (entry) {
          totalSize += entry.length;
        }
      }

      return {
        hits,
        misses,
        hitRate,
        totalEntries,
        totalSize,
      };
    } catch (error) {
      console.error('Cache stats error:', error);
      return {
        hits: 0,
        misses: 0,
        hitRate: 0,
        totalEntries: 0,
        totalSize: 0,
      };
    }
  }

  /**
   * Reset cache statistics
   */
  async resetStats(): Promise<void> {
    if (!this.redis) return;

    try {
      await this.redis.set('voice:stats:hits', '0');
      await this.redis.set('voice:stats:misses', '0');
    } catch (error) {
      console.error('Reset stats error:', error);
    }
  }

  /**
   * Increment hit counter
   */
  private async incrementHits(): Promise<void> {
    if (!this.redis) return;
    try {
      await this.redis.incr('voice:stats:hits');
    } catch (error) {
      console.error('Increment hits error:', error);
    }
  }

  /**
   * Increment miss counter
   */
  private async incrementMisses(): Promise<void> {
    if (!this.redis) return;
    try {
      await this.redis.incr('voice:stats:misses');
    } catch (error) {
      console.error('Increment misses error:', error);
    }
  }

  /**
   * Disconnect from Redis
   */
  async disconnect(): Promise<void> {
    if (this.redis) {
      await this.redis.quit();
      console.log('Voice cache disconnected from Redis');
    }
  }
}

// Export singleton instance
export const voiceCache = new VoiceCache();

/**
 * Pre-warm cache with common responses
 */
export async function prewarmCache(
  voiceId: string,
  responses: string[]
): Promise<void> {
  // This will be implemented when voice engine is integrated
  console.log('Prewarming cache with common responses...');
  // TODO: Synthesize and cache common responses
}

/**
 * Common responses to pre-cache
 */
export const COMMON_RESPONSES = [
  "G'day! Thanks for calling. How can I help you today?",
  "Can I get your phone number please?",
  "What suburb are you located in?",
  "Is this an emergency or can it wait?",
  "Let me book that in for you.",
  "I'll get someone to call you back shortly.",
  "Thanks for calling, we'll see you soon!",
];
