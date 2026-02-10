import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { generatePresentation } from '@/lib/ppt-generator'

// GET /api/ppt/[id] - Get specific presentation
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const presentation = await prisma.presentation.findFirst({
      where: {
        id: params.id,
        userId: user.id
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' }
        }
      }
    })

    if (!presentation) {
      return NextResponse.json({ error: 'Presentation not found' }, { status: 404 })
    }

    // Parse content JSON
    const content = typeof presentation.content === 'string'
      ? JSON.parse(presentation.content)
      : presentation.content

    return NextResponse.json({
      presentation: {
        ...presentation,
        content
      }
    })
  } catch (error) {
    console.error('Get presentation error:', error)
    return NextResponse.json({ error: 'Failed to fetch presentation' }, { status: 500 })
  }
}

// PUT /api/ppt/[id] - Update presentation
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { title, content, status } = body

    // Verify ownership
    const existing = await prisma.presentation.findFirst({
      where: { id: params.id, userId: user.id }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Presentation not found' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {}
    if (title) updateData.title = title
    if (status) updateData.status = status
    if (content) {
      updateData.content = JSON.stringify(content)
      updateData.slideCount = content.slides?.length || existing.slideCount
    }

    const presentation = await prisma.presentation.update({
      where: { id: params.id },
      data: updateData
    })

    return NextResponse.json({ presentation })
  } catch (error) {
    console.error('Update presentation error:', error)
    return NextResponse.json({ error: 'Failed to update presentation' }, { status: 500 })
  }
}

// DELETE /api/ppt/[id] - Delete presentation
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify ownership
    const existing = await prisma.presentation.findFirst({
      where: { id: params.id, userId: user.id }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Presentation not found' }, { status: 404 })
    }

    await prisma.presentation.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete presentation error:', error)
    return NextResponse.json({ error: 'Failed to delete presentation' }, { status: 500 })
  }
}

// POST /api/ppt/[id] - Regenerate/Download PPTX
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const presentation = await prisma.presentation.findFirst({
      where: { id: params.id, userId: user.id }
    })

    if (!presentation) {
      return NextResponse.json({ error: 'Presentation not found' }, { status: 404 })
    }

    // Parse content
    const content = typeof presentation.content === 'string'
      ? JSON.parse(presentation.content)
      : presentation.content

    // Generate PPTX
    const pptBuffer = await generatePresentation({
      ...content,
      style: presentation.style,
      sector: presentation.sector,
      templateId: presentation.templateId || undefined,
      author: user.name || user.email,
    })

    const filename = `${presentation.title.replace(/[^a-z0-9]/gi, '_').substring(0, 50)}.pptx`

    return new NextResponse(new Uint8Array(pptBuffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': pptBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error('Download presentation error:', error)
    return NextResponse.json({ error: 'Failed to download presentation' }, { status: 500 })
  }
}
