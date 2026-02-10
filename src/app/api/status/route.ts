/**
 * System Status & Monitoring Endpoint
 * Returns detailed metrics for monitoring dashboards
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSystemStatus, getRateLimitInfo } from '@/lib/rate-limiter'
import prisma from '@/lib/db'

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434'
const startTime = Date.now()

interface SystemMetrics {
  server: ServerMetrics
  ollama: OllamaMetrics
  queue: QueueMetrics
  usage: UsageMetrics
}

interface ServerMetrics {
  uptime: number
  memory: {
    heapUsed: number
    heapTotal: number
    external: number
    rss: number
  }
  nodeVersion: string
  platform: string
}

interface OllamaMetrics {
  status: 'online' | 'offline' | 'busy'
  models: string[]
  runningModels: Array<{
    name: string
    size: number
    vram: number
  }>
  responseTime: number
}

interface QueueMetrics {
  activeRequests: number
  queuedRequests: number
  processingSlots: number
  circuitState: string
  availableSlots: number
}

interface UsageMetrics {
  today: {
    requests: number
    tokens: number
    cost: number
  }
  hour: {
    requests: number
    tokens: number
  }
}

export async function GET(request: NextRequest) {
  // Optional: Require auth for detailed metrics
  const authHeader = request.headers.get('Authorization')
  const isAdmin = authHeader === `Bearer ${process.env.ADMIN_KEY || 'admin-secret'}`

  try {
    const [server, ollama, queue, usage] = await Promise.all([
      getServerMetrics(),
      getOllamaMetrics(),
      getQueueMetrics(),
      isAdmin ? getUsageMetrics() : null,
    ])

    const metrics: Partial<SystemMetrics> = {
      server,
      ollama,
      queue,
    }

    if (usage) {
      metrics.usage = usage
    }

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      metrics,
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 })
  }
}

async function getServerMetrics(): Promise<ServerMetrics> {
  const mem = process.memoryUsage()

  return {
    uptime: Math.floor((Date.now() - startTime) / 1000),
    memory: {
      heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
      heapTotal: Math.round(mem.heapTotal / 1024 / 1024),
      external: Math.round(mem.external / 1024 / 1024),
      rss: Math.round(mem.rss / 1024 / 1024),
    },
    nodeVersion: process.version,
    platform: process.platform,
  }
}

async function getOllamaMetrics(): Promise<OllamaMetrics> {
  try {
    const start = Date.now()

    // Get model list
    const tagsResponse = await fetch(`${OLLAMA_HOST}/api/tags`, {
      signal: AbortSignal.timeout(5000),
    })

    // Get running models
    const psResponse = await fetch(`${OLLAMA_HOST}/api/ps`, {
      signal: AbortSignal.timeout(5000),
    })

    const responseTime = Date.now() - start

    if (!tagsResponse.ok) {
      return {
        status: 'offline',
        models: [],
        runningModels: [],
        responseTime,
      }
    }

    const tagsData = await tagsResponse.json()
    const psData = psResponse.ok ? await psResponse.json() : { models: [] }

    const models = tagsData.models?.map((m: { name: string }) => m.name) || []
    const runningModels = psData.models?.map((m: { name: string; size: number; size_vram: number }) => ({
      name: m.name,
      size: Math.round(m.size / 1024 / 1024 / 1024 * 100) / 100, // GB
      vram: Math.round(m.size_vram / 1024 / 1024 / 1024 * 100) / 100, // GB
    })) || []

    return {
      status: runningModels.length > 0 ? 'online' : 'online',
      models,
      runningModels,
      responseTime,
    }
  } catch (error) {
    return {
      status: 'offline',
      models: [],
      runningModels: [],
      responseTime: -1,
    }
  }
}

async function getQueueMetrics(): Promise<QueueMetrics> {
  const status = getSystemStatus()

  return {
    activeRequests: status.activeRequests,
    queuedRequests: status.queueSize,
    processingSlots: status.processingSlots,
    circuitState: status.circuitState,
    availableSlots: Math.max(0, status.processingSlots - status.activeRequests),
  }
}

async function getUsageMetrics(): Promise<UsageMetrics> {
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const hourAgo = new Date(now.getTime() - 3600000)

  try {
    const [todayStats, hourStats] = await Promise.all([
      prisma.usageLog.aggregate({
        where: {
          createdAt: { gte: todayStart },
        },
        _count: true,
        _sum: {
          totalTokens: true,
          cost: true,
        },
      }),
      prisma.usageLog.aggregate({
        where: {
          createdAt: { gte: hourAgo },
        },
        _count: true,
        _sum: {
          totalTokens: true,
        },
      }),
    ])

    return {
      today: {
        requests: todayStats._count,
        tokens: todayStats._sum.totalTokens || 0,
        cost: todayStats._sum.cost || 0,
      },
      hour: {
        requests: hourStats._count,
        tokens: hourStats._sum.totalTokens || 0,
      },
    }
  } catch (error) {
    return {
      today: { requests: 0, tokens: 0, cost: 0 },
      hour: { requests: 0, tokens: 0 },
    }
  }
}
