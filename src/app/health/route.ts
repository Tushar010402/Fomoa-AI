/**
 * Health Check Endpoint
 * Used by load balancers and monitoring systems
 */

import { NextResponse } from 'next/server'
import { getSystemStatus } from '@/lib/rate-limiter'

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434'

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy'
  timestamp: string
  version: string
  uptime: number
  checks: {
    ollama: HealthCheck
    database: HealthCheck
    memory: HealthCheck
    queue: HealthCheck
  }
}

interface HealthCheck {
  status: 'pass' | 'warn' | 'fail'
  message: string
  latency?: number
}

const startTime = Date.now()

export async function GET() {
  const checks = await runHealthChecks()

  // Determine overall status
  const checkValues = Object.values(checks)
  const hasFailure = checkValues.some(c => c.status === 'fail')
  const hasWarning = checkValues.some(c => c.status === 'warn')

  const status: HealthStatus = {
    status: hasFailure ? 'unhealthy' : hasWarning ? 'degraded' : 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    uptime: Math.floor((Date.now() - startTime) / 1000),
    checks,
  }

  const httpStatus = hasFailure ? 503 : 200

  return NextResponse.json(status, {
    status: httpStatus,
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    }
  })
}

async function runHealthChecks(): Promise<HealthStatus['checks']> {
  const [ollama, database, memory, queue] = await Promise.all([
    checkOllama(),
    checkDatabase(),
    checkMemory(),
    checkQueue(),
  ])

  return { ollama, database, memory, queue }
}

async function checkOllama(): Promise<HealthCheck> {
  try {
    const start = Date.now()
    const response = await fetch(`${OLLAMA_HOST}/api/tags`, {
      signal: AbortSignal.timeout(5000),
    })
    const latency = Date.now() - start

    if (!response.ok) {
      return { status: 'fail', message: 'Ollama not responding', latency }
    }

    const data = await response.json()
    const modelLoaded = data.models?.length > 0

    if (!modelLoaded) {
      return { status: 'warn', message: 'No models loaded', latency }
    }

    if (latency > 1000) {
      return { status: 'warn', message: 'Ollama slow response', latency }
    }

    return { status: 'pass', message: 'Ollama healthy', latency }
  } catch (error) {
    return { status: 'fail', message: `Ollama error: ${error instanceof Error ? error.message : 'Unknown'}` }
  }
}

async function checkDatabase(): Promise<HealthCheck> {
  try {
    const start = Date.now()
    // Try to query the database
    const { PrismaClient } = await import('@prisma/client')
    const prisma = new PrismaClient()
    await prisma.$queryRaw`SELECT 1`
    await prisma.$disconnect()
    const latency = Date.now() - start

    return { status: 'pass', message: 'Database accessible', latency }
  } catch (error) {
    return { status: 'fail', message: `Database error: ${error instanceof Error ? error.message : 'Unknown'}` }
  }
}

async function checkMemory(): Promise<HealthCheck> {
  try {
    const used = process.memoryUsage()
    const heapUsedMB = Math.round(used.heapUsed / 1024 / 1024)
    const heapTotalMB = Math.round(used.heapTotal / 1024 / 1024)
    const usagePercent = (used.heapUsed / used.heapTotal) * 100

    if (usagePercent > 90) {
      return { status: 'fail', message: `Memory critical: ${heapUsedMB}MB/${heapTotalMB}MB (${usagePercent.toFixed(1)}%)` }
    }

    if (usagePercent > 75) {
      return { status: 'warn', message: `Memory high: ${heapUsedMB}MB/${heapTotalMB}MB (${usagePercent.toFixed(1)}%)` }
    }

    return { status: 'pass', message: `Memory OK: ${heapUsedMB}MB/${heapTotalMB}MB (${usagePercent.toFixed(1)}%)` }
  } catch (error) {
    return { status: 'warn', message: 'Unable to check memory' }
  }
}

async function checkQueue(): Promise<HealthCheck> {
  try {
    const status = getSystemStatus()

    if (status.circuitState === 'open') {
      return { status: 'fail', message: 'Circuit breaker open' }
    }

    if (status.queueSize > 40) {
      return { status: 'warn', message: `Queue high: ${status.queueSize}/50` }
    }

    if (status.activeRequests >= status.processingSlots) {
      return { status: 'warn', message: `All slots busy: ${status.activeRequests}/${status.processingSlots}` }
    }

    return {
      status: 'pass',
      message: `Queue OK: ${status.queueSize} queued, ${status.activeRequests}/${status.processingSlots} active`
    }
  } catch (error) {
    return { status: 'warn', message: 'Unable to check queue' }
  }
}
