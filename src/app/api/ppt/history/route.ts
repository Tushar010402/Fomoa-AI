import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET /api/ppt/history - List user's presentations
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const sector = searchParams.get('sector')
    const status = searchParams.get('status')

    const where: Record<string, unknown> = { userId: user.id }
    if (sector) where.sector = sector
    if (status) where.status = status

    const [presentations, total] = await Promise.all([
      prisma.presentation.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          topic: true,
          sector: true,
          style: true,
          slideCount: true,
          status: true,
          thumbnail: true,
          createdAt: true,
          updatedAt: true,
        }
      }),
      prisma.presentation.count({ where })
    ])

    return NextResponse.json({
      presentations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('PPT history error:', error)
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 })
  }
}

// POST /api/ppt/history - Create new draft presentation
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { title, topic, sector, style, templateId, content } = body

    if (!title || !topic) {
      return NextResponse.json({ error: 'Title and topic are required' }, { status: 400 })
    }

    const presentation = await prisma.presentation.create({
      data: {
        userId: user.id,
        title,
        topic,
        sector: sector || 'general',
        templateId,
        style: style || 'professional',
        slideCount: content?.slides?.length || 0,
        content: content ? JSON.stringify(content) : '{}',
        status: 'draft',
      }
    })

    return NextResponse.json({ presentation })
  } catch (error) {
    console.error('Create presentation error:', error)
    return NextResponse.json({ error: 'Failed to create presentation' }, { status: 500 })
  }
}
