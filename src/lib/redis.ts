import Redis from 'ioredis'

// Redis client singleton
let redis: Redis | null = null

export function getRedis(): Redis {
  if (!redis) {
    redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD || undefined,
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => {
        if (times > 3) {
          console.error('Redis connection failed after 3 retries')
          return null
        }
        return Math.min(times * 200, 1000)
      },
      lazyConnect: true,
    })

    redis.on('error', (err) => {
      console.error('Redis error:', err.message)
    })

    redis.on('connect', () => {
      console.log('Redis connected')
    })
  }
  return redis
}

// Check if Redis is available
export async function isRedisAvailable(): Promise<boolean> {
  try {
    const client = getRedis()
    await client.ping()
    return true
  } catch {
    return false
  }
}

// Graceful shutdown
export async function closeRedis(): Promise<void> {
  if (redis) {
    await redis.quit()
    redis = null
  }
}
