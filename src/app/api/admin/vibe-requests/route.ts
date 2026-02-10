import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'

// GET - List all Vibe access requests (admin only)
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') // pending, approved, rejected, or null for all

    const where = status ? { status } : {}

    const requests = await prisma.vibeAccessRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            createdAt: true
          }
        }
      }
    })

    const counts = await prisma.vibeAccessRequest.groupBy({
      by: ['status'],
      _count: true
    })

    return NextResponse.json({
      requests,
      counts: counts.reduce((acc, c) => ({ ...acc, [c.status]: c._count }), {
        pending: 0,
        approved: 0,
        rejected: 0
      })
    })
  } catch (error) {
    console.error('Error fetching Vibe requests:', error)
    return NextResponse.json({ error: 'Failed to fetch requests' }, { status: 500 })
  }
}

// PATCH - Approve or reject a request (admin only)
export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { requestId, action } = body

    if (!requestId || !['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    const accessRequest = await prisma.vibeAccessRequest.update({
      where: { id: requestId },
      data: {
        status: action === 'approve' ? 'approved' : 'rejected',
        reviewedBy: user.id,
        reviewedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      request: accessRequest
    })
  } catch (error) {
    console.error('Error updating Vibe request:', error)
    return NextResponse.json({ error: 'Failed to update request' }, { status: 500 })
  }
}
