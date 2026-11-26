import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'
import { estimateTokens } from '@/lib/ollama'
import { toInternalModel, toExternalModel } from '@/lib/models'

/**
 * Queue a message for background processing
 *
 * This endpoint creates a user message and a pending assistant message,
 * then returns immediately. The background worker picks up the pending
 * message and generates the response.
 *
 * This allows generation to continue even if the user closes their browser.
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check credits
    if (user.credits <= 0) {
      return NextResponse.json({ error: 'Insufficient credits' }, { status: 402 })
    }

    const {
      conversationId,
      message,
      image,
      model: requestedModel = 'fomoa-vision-1.5',
    } = await request.json()

    // Convert external model name to internal
    const model = toInternalModel(requestedModel)
    const externalModel = toExternalModel(model)

    if (!message && !image) {
      return NextResponse.json(
        { error: 'Message or image required' },
        { status: 400 }
      )
    }

    // Get or create conversation
    let conversation
    if (conversationId) {
      conversation = await prisma.conversation.findUnique({
        where: { id: conversationId, userId: user.id },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      })
    }

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          userId: user.id,
          model: externalModel,
          title: message?.substring(0, 50) || 'Image Analysis',
        },
        include: { messages: true },
      })
    }

    // Save user message
    const userMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: 'user',
        content: message || 'What do you see in this image?',
        imageUrl: image || null,
        tokens: estimateTokens(message || ''),
        status: 'completed',
      },
    })

    // Create pending assistant message (will be processed by worker)
    const assistantMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: 'assistant',
        content: '', // Will be filled by worker
        tokens: 0,
        status: 'pending', // Worker will pick this up
      },
    })

    // Return immediately - worker will process
    return NextResponse.json({
      success: true,
      conversationId: conversation.id,
      userMessageId: userMessage.id,
      assistantMessageId: assistantMessage.id,
      status: 'queued',
    })
  } catch (error) {
    console.error('Queue error:', error)
    return NextResponse.json(
      { error: 'Failed to queue message' },
      { status: 500 }
    )
  }
}
