/**
 * Fomoa AI - Industrial Grade Rate Limiter & Queue Management
 * Implements: Token Bucket, Sliding Window, Circuit Breaker
 */

// In-memory stores (use Redis in production for multi-instance)
const rateLimitStore = new Map<string, RateLimitEntry>()
const requestQueue = new Map<string, QueueEntry[]>()
const circuitBreakerState = {
  failures: 0,
  lastFailure: 0,
  state: 'closed' as 'closed' | 'open' | 'half-open',
  nextRetry: 0,
}

interface RateLimitEntry {
  tokens: number
  lastRefill: number
  requestCount: number
  windowStart: number
}

interface QueueEntry {
  id: string
  timestamp: number
  priority: number
  resolve: (value: boolean) => void
  reject: (reason: Error) => void
  timeout: NodeJS.Timeout
}

interface RateLimitConfig {
  maxTokens: number        // Maximum tokens in bucket
  refillRate: number       // Tokens added per second
  windowSize: number       // Sliding window size in ms
  maxRequests: number      // Max requests per window
}

// Configuration per endpoint type
export const RATE_LIMIT_CONFIGS: Record<string, RateLimitConfig> = {
  chat: {
    maxTokens: 5,
    refillRate: 0.5,      // 1 token per 2 seconds
    windowSize: 60000,     // 1 minute window
    maxRequests: 10,       // 10 requests per minute
  },
  api: {
    maxTokens: 20,
    refillRate: 2,         // 2 tokens per second
    windowSize: 60000,
    maxRequests: 60,
  },
  auth: {
    maxTokens: 10,
    refillRate: 1,
    windowSize: 300000,    // 5 minute window
    maxRequests: 20,
  },
}

// Queue configuration
const QUEUE_CONFIG = {
  maxQueueSize: 50,        // Maximum requests in queue
  maxWaitTime: 30000,      // 30 seconds max wait
  processingSlots: 4,      // Concurrent processing slots (matches OLLAMA_NUM_PARALLEL)
}

let activeRequests = 0

/**
 * Token Bucket Rate Limiter
 */
export function checkRateLimit(
  identifier: string,
  configType: keyof typeof RATE_LIMIT_CONFIGS = 'api'
): { allowed: boolean; remaining: number; resetIn: number } {
  const config = RATE_LIMIT_CONFIGS[configType]
  const now = Date.now()

  let entry = rateLimitStore.get(identifier)

  if (!entry) {
    entry = {
      tokens: config.maxTokens,
      lastRefill: now,
      requestCount: 0,
      windowStart: now,
    }
    rateLimitStore.set(identifier, entry)
  }

  // Refill tokens based on time elapsed
  const elapsed = (now - entry.lastRefill) / 1000
  const tokensToAdd = elapsed * config.refillRate
  entry.tokens = Math.min(config.maxTokens, entry.tokens + tokensToAdd)
  entry.lastRefill = now

  // Reset window if needed
  if (now - entry.windowStart > config.windowSize) {
    entry.requestCount = 0
    entry.windowStart = now
  }

  // Check both token bucket and sliding window
  const tokenAllowed = entry.tokens >= 1
  const windowAllowed = entry.requestCount < config.maxRequests

  if (tokenAllowed && windowAllowed) {
    entry.tokens -= 1
    entry.requestCount += 1
    rateLimitStore.set(identifier, entry)

    return {
      allowed: true,
      remaining: Math.floor(entry.tokens),
      resetIn: Math.ceil((config.maxTokens - entry.tokens) / config.refillRate),
    }
  }

  return {
    allowed: false,
    remaining: 0,
    resetIn: Math.ceil((1 - entry.tokens) / config.refillRate),
  }
}

/**
 * Request Queue Management
 */
export async function enqueueRequest(
  identifier: string,
  priority: number = 1
): Promise<boolean> {
  // Check circuit breaker
  if (isCircuitOpen()) {
    throw new Error('Service temporarily unavailable (circuit breaker open)')
  }

  // Check if can process immediately
  if (activeRequests < QUEUE_CONFIG.processingSlots) {
    activeRequests++
    return true
  }

  // Check queue size
  const queue = requestQueue.get(identifier) || []
  let totalQueueSize = 0
  const queueValues = Array.from(requestQueue.values())
  for (let i = 0; i < queueValues.length; i++) {
    totalQueueSize += queueValues[i].length
  }

  if (totalQueueSize >= QUEUE_CONFIG.maxQueueSize) {
    throw new Error('Queue full. Please try again later.')
  }

  // Add to queue with timeout
  return new Promise((resolve, reject) => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    const timeout = setTimeout(() => {
      removeFromQueue(identifier, id)
      reject(new Error('Request timeout in queue'))
    }, QUEUE_CONFIG.maxWaitTime)

    const entry: QueueEntry = {
      id,
      timestamp: Date.now(),
      priority,
      resolve: (value: boolean) => {
        clearTimeout(timeout)
        activeRequests++
        resolve(value)
      },
      reject: (error: Error) => {
        clearTimeout(timeout)
        reject(error)
      },
      timeout,
    }

    queue.push(entry)
    queue.sort((a, b) => b.priority - a.priority) // Higher priority first
    requestQueue.set(identifier, queue)
  })
}

/**
 * Release a processing slot and process next in queue
 */
export function releaseSlot(): void {
  activeRequests = Math.max(0, activeRequests - 1)
  processNextInQueue()
}

function processNextInQueue(): void {
  if (activeRequests >= QUEUE_CONFIG.processingSlots) return

  // Find highest priority request across all queues
  let highestPriority: QueueEntry | null = null
  let highestPriorityKey: string | null = null

  const entries = Array.from(requestQueue.entries())
  for (let i = 0; i < entries.length; i++) {
    const [key, queue] = entries[i]
    if (queue.length > 0 && (!highestPriority || queue[0].priority > highestPriority.priority)) {
      highestPriority = queue[0]
      highestPriorityKey = key
    }
  }

  if (highestPriority && highestPriorityKey) {
    const queue = requestQueue.get(highestPriorityKey)!
    queue.shift()
    if (queue.length === 0) {
      requestQueue.delete(highestPriorityKey)
    }
    highestPriority.resolve(true)
  }
}

function removeFromQueue(identifier: string, id: string): void {
  const queue = requestQueue.get(identifier)
  if (queue) {
    const index = queue.findIndex(e => e.id === id)
    if (index !== -1) {
      queue.splice(index, 1)
      if (queue.length === 0) {
        requestQueue.delete(identifier)
      }
    }
  }
}

/**
 * Circuit Breaker Pattern
 */
const CIRCUIT_CONFIG = {
  failureThreshold: 5,     // Failures before opening
  resetTimeout: 30000,     // 30 seconds before half-open
  halfOpenRequests: 2,     // Requests to test in half-open
}

export function recordSuccess(): void {
  if (circuitBreakerState.state === 'half-open') {
    circuitBreakerState.state = 'closed'
    circuitBreakerState.failures = 0
  }
}

export function recordFailure(): void {
  circuitBreakerState.failures++
  circuitBreakerState.lastFailure = Date.now()

  if (circuitBreakerState.failures >= CIRCUIT_CONFIG.failureThreshold) {
    circuitBreakerState.state = 'open'
    circuitBreakerState.nextRetry = Date.now() + CIRCUIT_CONFIG.resetTimeout
  }
}

export function isCircuitOpen(): boolean {
  if (circuitBreakerState.state === 'closed') return false

  if (circuitBreakerState.state === 'open') {
    if (Date.now() >= circuitBreakerState.nextRetry) {
      circuitBreakerState.state = 'half-open'
      return false
    }
    return true
  }

  return false
}

/**
 * Get current system status
 */
export function getSystemStatus(): {
  activeRequests: number
  queueSize: number
  circuitState: string
  processingSlots: number
} {
  let totalQueueSize = 0
  const queueValues = Array.from(requestQueue.values())
  for (let i = 0; i < queueValues.length; i++) {
    totalQueueSize += queueValues[i].length
  }

  return {
    activeRequests,
    queueSize: totalQueueSize,
    circuitState: circuitBreakerState.state,
    processingSlots: QUEUE_CONFIG.processingSlots,
  }
}

/**
 * Get rate limit info for a user
 */
export function getRateLimitInfo(identifier: string, configType: keyof typeof RATE_LIMIT_CONFIGS = 'api'): {
  remaining: number
  limit: number
  resetIn: number
} {
  const config = RATE_LIMIT_CONFIGS[configType]
  const entry = rateLimitStore.get(identifier)

  if (!entry) {
    return {
      remaining: config.maxRequests,
      limit: config.maxRequests,
      resetIn: 0,
    }
  }

  return {
    remaining: Math.max(0, config.maxRequests - entry.requestCount),
    limit: config.maxRequests,
    resetIn: Math.max(0, Math.ceil((config.windowSize - (Date.now() - entry.windowStart)) / 1000)),
  }
}

/**
 * Cleanup old entries (run periodically)
 */
export function cleanupStaleEntries(): void {
  const now = Date.now()
  const maxAge = 3600000 // 1 hour

  const entries = Array.from(rateLimitStore.entries())
  for (let i = 0; i < entries.length; i++) {
    const [key, entry] = entries[i]
    if (now - entry.lastRefill > maxAge) {
      rateLimitStore.delete(key)
    }
  }
}

// Run cleanup every 10 minutes
setInterval(cleanupStaleEntries, 600000)
