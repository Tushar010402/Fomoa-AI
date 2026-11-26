import { getRedis, isRedisAvailable } from './redis'
import crypto from 'crypto'

// Cache TTL in seconds
const CACHE_TTL = {
  chat: 3600,        // 1 hour for chat responses
  models: 300,       // 5 minutes for model list
  health: 60,        // 1 minute for health checks
}

// Generate cache key from prompt
function generateCacheKey(prefix: string, data: string): string {
  const hash = crypto.createHash('sha256').update(data).digest('hex').substring(0, 16)
  return `fomoa:${prefix}:${hash}`
}

// Get cached response
export async function getCachedResponse(prompt: string, model: string): Promise<string | null> {
  try {
    if (!await isRedisAvailable()) {
      return null
    }

    const key = generateCacheKey('chat', `${model}:${prompt}`)
    const redis = getRedis()
    const cached = await redis.get(key)

    if (cached) {
      console.log(`Cache HIT: ${key}`)
      return cached
    }

    return null
  } catch (error) {
    console.error('Cache get error:', error)
    return null
  }
}

// Set cached response
export async function setCachedResponse(
  prompt: string,
  model: string,
  response: string,
  ttl: number = CACHE_TTL.chat
): Promise<void> {
  try {
    if (!await isRedisAvailable()) {
      return
    }

    const key = generateCacheKey('chat', `${model}:${prompt}`)
    const redis = getRedis()
    await redis.setex(key, ttl, response)
    console.log(`Cache SET: ${key} (TTL: ${ttl}s)`)
  } catch (error) {
    console.error('Cache set error:', error)
  }
}

// Cache model list
export async function getCachedModels(): Promise<string | null> {
  try {
    if (!await isRedisAvailable()) {
      return null
    }

    const redis = getRedis()
    return await redis.get('fomoa:models:list')
  } catch {
    return null
  }
}

export async function setCachedModels(models: string): Promise<void> {
  try {
    if (!await isRedisAvailable()) {
      return
    }

    const redis = getRedis()
    await redis.setex('fomoa:models:list', CACHE_TTL.models, models)
  } catch (error) {
    console.error('Cache models error:', error)
  }
}

// Rate limiting with Redis
export async function checkRateLimit(
  identifier: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number; resetIn: number }> {
  try {
    if (!await isRedisAvailable()) {
      // Fallback: allow if Redis unavailable
      return { allowed: true, remaining: limit, resetIn: 0 }
    }

    const redis = getRedis()
    const key = `fomoa:ratelimit:${identifier}`
    const now = Date.now()
    const windowStart = now - (windowSeconds * 1000)

    // Remove old entries
    await redis.zremrangebyscore(key, 0, windowStart)

    // Count current requests
    const count = await redis.zcard(key)

    if (count >= limit) {
      const oldest = await redis.zrange(key, 0, 0, 'WITHSCORES')
      const resetIn = oldest.length > 1
        ? Math.ceil((parseInt(oldest[1]) + windowSeconds * 1000 - now) / 1000)
        : windowSeconds

      return { allowed: false, remaining: 0, resetIn }
    }

    // Add new request
    await redis.zadd(key, now, `${now}`)
    await redis.expire(key, windowSeconds)

    return {
      allowed: true,
      remaining: limit - count - 1,
      resetIn: windowSeconds
    }
  } catch (error) {
    console.error('Rate limit error:', error)
    return { allowed: true, remaining: limit, resetIn: 0 }
  }
}

// Clear cache for specific prefix
export async function clearCache(prefix: string): Promise<number> {
  try {
    if (!await isRedisAvailable()) {
      return 0
    }

    const redis = getRedis()
    const keys = await redis.keys(`fomoa:${prefix}:*`)

    if (keys.length > 0) {
      await redis.del(...keys)
    }

    return keys.length
  } catch (error) {
    console.error('Clear cache error:', error)
    return 0
  }
}

// Get cache stats
export async function getCacheStats(): Promise<{
  connected: boolean
  keys: number
  memory: string
}> {
  try {
    if (!await isRedisAvailable()) {
      return { connected: false, keys: 0, memory: '0' }
    }

    const redis = getRedis()
    const keys = await redis.keys('fomoa:*')
    const info = await redis.info('memory')
    const memoryMatch = info.match(/used_memory_human:(\S+)/)

    return {
      connected: true,
      keys: keys.length,
      memory: memoryMatch ? memoryMatch[1] : '0'
    }
  } catch {
    return { connected: false, keys: 0, memory: '0' }
  }
}
