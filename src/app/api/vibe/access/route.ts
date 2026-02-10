import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'

// GET - Check user's Vibe access status
export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Admins always have access
    if (user.role === 'admin') {
      return NextResponse.json({
        hasAccess: true,
        status: 'approved',
        isAdmin: true
      })
    }

    const accessRequest = await prisma.vibeAccessRequest.findUnique({
      where: { userId: user.id }
    })

    if (!accessRequest) {
      return NextResponse.json({
        hasAccess: false,
        status: 'none',
        canRequest: true
      })
    }

    return NextResponse.json({
      hasAccess: accessRequest.status === 'approved',
      status: accessRequest.status,
      requestedAt: accessRequest.createdAt,
      reviewedAt: accessRequest.reviewedAt
    })
  } catch (error) {
    console.error('Error checking Vibe access:', error)
    return NextResponse.json({ error: 'Failed to check access' }, { status: 500 })
  }
}

// POST - Submit access request
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if already requested
    const existing = await prisma.vibeAccessRequest.findUnique({
      where: { userId: user.id }
    })

    if (existing) {
      return NextResponse.json({
        error: 'You have already submitted a request',
        status: existing.status
      }, { status: 400 })
    }

    const body = await request.json()
    const { reason } = body

    const accessRequest = await prisma.vibeAccessRequest.create({
      data: {
        userId: user.id,
        email: user.email,
        name: user.name,
        reason: reason || null
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Request submitted successfully',
      request: accessRequest
    })
  } catch (error) {
    console.error('Error submitting Vibe access request:', error)
    return NextResponse.json({ error: 'Failed to submit request' }, { status: 500 })
  }
}
