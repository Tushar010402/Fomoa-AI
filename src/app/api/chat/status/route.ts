import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'

export async function GET(request: NextRequest) {
  const user = await getCurrentUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const messageId = searchParams.get('messageId')
  const conversationId = searchParams.get('conversationId')

  if (!messageId && !conversationId) {
    return NextResponse.json(
      { error: 'messageId or conversationId required' },
      { status: 400 }
    )
  }

  try {

    // If messageId provided, get specific message
    if (messageId) {
      const message = await prisma.message.findUnique({
        where: { id: messageId },
        include: {
          conversation: {
            select: { userId: true },
          },
        },
      })

      if (!message) {
        return NextResponse.json({ error: 'Message not found' }, { status: 404 })
      }

      // Verify ownership
      if (message.conversation.userId !== user.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
      }

      return NextResponse.json({
        id: message.id,
        content: message.content,
        status: message.status,
        role: message.role,
        tokens: message.tokens,
        createdAt: message.createdAt,
      })
    }

    // If conversationId provided, get all messages with their status
    if (conversationId) {
      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
          },
        },
      })

      if (!conversation) {
        return NextResponse.json(
          { error: 'Conversation not found' },
          { status: 404 }
        )
      }

      // Verify ownership
      if (conversation.userId !== user.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
      }

      // Find any pending/generating messages
      const pendingMessages = conversation.messages.filter(
        m => m.status === 'pending' || m.status === 'generating'
      )

      return NextResponse.json({
        conversationId: conversation.id,
        messages: conversation.messages.map(m => ({
          id: m.id,
          content: m.content,
          status: m.status,
          role: m.role,
          tokens: m.tokens,
          createdAt: m.createdAt,
        })),
        pendingMessages: pendingMessages.map(m => ({
          id: m.id,
          content: m.content,
          status: m.status,
          role: m.role,
        })),
        isGenerating: pendingMessages.length > 0,
      })
    }
  } catch (error) {
    console.error('Status check error:', error)
    return NextResponse.json(
      { error: 'Failed to check status' },
      { status: 500 }
    )
  }
}
