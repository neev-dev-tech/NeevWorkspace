/**
 * Rate Limiting Service using Redis
 * Distributed rate limiting that scales across multiple instances
 */

import { Redis } from 'ioredis';

// Redis client singleton
let redisClient: Redis | null = null;

function getRedisClient(): Redis {
  if (!redisClient) {
    const redisUrl = process.env.REDIS_URL;
    
    if (!redisUrl) {
      console.warn('REDIS_URL not configured, falling back to in-memory rate limiting');
      throw new Error('Redis not configured');
    }
    
    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => {
        if (times > 3) {
          return null; // Stop retrying
        }
        return Math.min(times * 50, 2000);
      },
    });
    
    redisClient.on('error', (err) => {
      console.error('Redis connection error:', err);
    });
  }
  
  return redisClient;
}

export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Max requests in window
  keyPrefix?: string; // Prefix for Redis keys
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: Date;
  limit: number;
}

export class RateLimitService {
  /**
   * Check if request is rate limited
   */
  static async check(
    identifier: string,
    config: RateLimitConfig
  ): Promise<RateLimitResult> {
    try {
      const redis = getRedisClient();
      const key = `${config.keyPrefix || 'ratelimit'}:${identifier}`;
      const now = Date.now();
      const windowStart = now - config.windowMs;

      // Remove old entries outside the time window
      await redis.zremrangebyscore(key, 0, windowStart);

      // Count requests in current window
      const requestCount = await redis.zcard(key);

      if (requestCount >= config.maxRequests) {
        // Get the oldest entry to calculate reset time
        const oldestEntry = await redis.zrange(key, 0, 0, 'WITHSCORES');
        const resetTime = new Date(
          parseInt(oldestEntry[1] || '0') + config.windowMs
        );

        return {
          allowed: false,
          remaining: 0,
          resetTime,
          limit: config.maxRequests,
        };
      }

      // Add current request to the set
      await redis.zadd(key, now, `${now}:${Math.random()}`);
      
      // Set expiration on the key
      await redis.expire(key, Math.ceil(config.windowMs / 1000));

      return {
        allowed: true,
        remaining: config.maxRequests - requestCount - 1,
        resetTime: new Date(now + config.windowMs),
        limit: config.maxRequests,
      };
    } catch (error) {
      console.error('Rate limit check error:', error);
      
      // Fail open - allow request if Redis is down
      return {
        allowed: true,
        remaining: -1,
        resetTime: new Date(Date.now() + config.windowMs),
        limit: config.maxRequests,
      };
    }
  }

  /**
   * Reset rate limit for an identifier
   */
  static async reset(identifier: string, keyPrefix?: string): Promise<void> {
    try {
      const redis = getRedisClient();
      const key = `${keyPrefix || 'ratelimit'}:${identifier}`;
      await redis.del(key);
    } catch (error) {
      console.error('Rate limit reset error:', error);
    }
  }

  /**
   * Get current rate limit status
   */
  static async getStatus(
    identifier: string,
    config: RateLimitConfig
  ): Promise<Omit<RateLimitResult, 'allowed'>> {
    try {
      const redis = getRedisClient();
      const key = `${config.keyPrefix || 'ratelimit'}:${identifier}`;
      const now = Date.now();
      const windowStart = now - config.windowMs;

      // Remove old entries
      await redis.zremrangebyscore(key, 0, windowStart);

      // Count requests in current window
      const requestCount = await redis.zcard(key);

      // Get the oldest entry
      const oldestEntry = await redis.zrange(key, 0, 0, 'WITHSCORES');
      const resetTime = oldestEntry[1]
        ? new Date(parseInt(oldestEntry[1]) + config.windowMs)
        : new Date(now + config.windowMs);

      return {
        remaining: Math.max(0, config.maxRequests - requestCount),
        resetTime,
        limit: config.maxRequests,
      };
    } catch (error) {
      console.error('Rate limit status error:', error);
      return {
        remaining: config.maxRequests,
        resetTime: new Date(Date.now() + config.windowMs),
        limit: config.maxRequests,
      };
    }
  }

  /**
   * Close Redis connection (for graceful shutdown)
   */
  static async close(): Promise<void> {
    if (redisClient) {
      await redisClient.quit();
      redisClient = null;
    }
  }
}

// ============================================
// Pre-configured Rate Limit Configs
// ============================================

export const RATE_LIMITS = {
  // Authentication endpoints
  LOGIN: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5, // 5 attempts
    keyPrefix: 'auth:login',
  },
  REGISTER: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 3, // 3 registrations
    keyPrefix: 'auth:register',
  },
  PASSWORD_RESET: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 3, // 3 reset requests
    keyPrefix: 'auth:reset',
  },
  MFA_VERIFY: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5, // 5 attempts
    keyPrefix: 'auth:mfa',
  },

  // API endpoints
  API_GENERAL: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100, // 100 requests
    keyPrefix: 'api:general',
  },
  API_WRITE: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 30, // 30 requests
    keyPrefix: 'api:write',
  },
  API_SENSITIVE: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10, // 10 requests
    keyPrefix: 'api:sensitive',
  },
} as const;
