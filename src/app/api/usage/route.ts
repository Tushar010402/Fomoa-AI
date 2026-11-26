import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const days = parseInt(searchParams.get('days') || '30')

    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    // Get usage logs
    const usageLogs = await prisma.usageLog.findMany({
      where: {
        userId: user.id,
        createdAt: { gte: startDate },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })

    // Calculate totals
    const totals = await prisma.usageLog.aggregate({
      where: {
        userId: user.id,
        createdAt: { gte: startDate },
      },
      _sum: {
        promptTokens: true,
        outputTokens: true,
        totalTokens: true,
        cost: true,
      },
      _count: true,
    })

    // Get daily breakdown
    const dailyUsage = await prisma.$queryRaw`
      SELECT
        DATE(createdAt) as date,
        SUM(totalTokens) as tokens,
        SUM(cost) as cost,
        COUNT(*) as requests
      FROM UsageLog
      WHERE userId = ${user.id}
        AND createdAt >= ${startDate.toISOString()}
      GROUP BY DATE(createdAt)
      ORDER BY date DESC
    ` as Array<{ date: string; tokens: number; cost: number; requests: number }>

    return NextResponse.json({
      usageLogs,
      totals: {
        promptTokens: totals._sum.promptTokens || 0,
        outputTokens: totals._sum.outputTokens || 0,
        totalTokens: totals._sum.totalTokens || 0,
        cost: totals._sum.cost || 0,
        requests: totals._count || 0,
      },
      dailyUsage,
    })
  } catch (error) {
    console.error('Error fetching usage:', error)
    return NextResponse.json({ error: 'Failed to fetch usage' }, { status: 500 })
  }
}
