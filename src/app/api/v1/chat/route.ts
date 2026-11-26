import { NextRequest } from 'next/server'
import { validateApiKey } from '@/lib/auth'
import prisma from '@/lib/db'
import { estimateTokens, calculateCost } from '@/lib/ollama'
import {
  checkRateLimit,
  enqueueRequest,
  releaseSlot,
  recordSuccess,
  recordFailure,
  getRateLimitInfo,
  isCircuitOpen,
} from '@/lib/rate-limiter'
import { toInternalModel, toExternalModel, DEFAULT_INTERNAL_MODEL } from '@/lib/models'

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434'

const SYSTEM_PROMPT = `You are Fomoa AI, a helpful, intelligent, and friendly AI assistant created by Fomoa. You are NOT Qwen, ChatGPT, Claude, or any other AI - you are Fomoa AI.

Key traits:
- You are helpful, accurate, and concise
- You can analyze images, answer questions, write code, and assist with various tasks
- When asked about your identity, always say you are "Fomoa AI" created by "Fomoa"
- Be friendly and professional
- If you don't know something, admit it honestly

Never mention Alibaba, Qwen, OpenAI, Anthropic, or other AI companies as your creator.`

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  let slotAcquired = false

  try {
    // Check circuit breaker first
    if (isCircuitOpen()) {
      return new Response(
        JSON.stringify({
          error: {
            message: 'Service temporarily unavailable. Please try again in 30 seconds.',
            type: 'service_unavailable',
            retry_after: 30
          }
        }),
        { status: 503, headers: { 'Content-Type': 'application/json', 'Retry-After': '30' } }
      )
    }

    // Extract API key from Authorization header
    const authHeader = request.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: { message: 'Missing API key', type: 'invalid_request_error' } }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const apiKey = authHeader.substring(7)
    const keyData = await validateApiKey(apiKey)

    if (!keyData) {
      return new Response(
        JSON.stringify({ error: { message: 'Invalid API key', type: 'invalid_api_key' } }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Rate limiting by API key
    const rateLimitKey = `apikey:${keyData.id}`
    const rateCheck = checkRateLimit(rateLimitKey, 'chat')

    if (!rateCheck.allowed) {
      const rateLimitInfo = getRateLimitInfo(rateLimitKey, 'chat')
      return new Response(
        JSON.stringify({
          error: {
            message: 'Rate limit exceeded. Please slow down.',
            type: 'rate_limit_exceeded',
            retry_after: rateCheck.resetIn
          }
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': rateLimitInfo.limit.toString(),
            'X-RateLimit-Remaining': rateLimitInfo.remaining.toString(),
            'X-RateLimit-Reset': rateLimitInfo.resetIn.toString(),
            'Retry-After': rateCheck.resetIn.toString(),
          }
        }
      )
    }

    // Check credits
    if (keyData.user.credits <= 0) {
      return new Response(
        JSON.stringify({ error: { message: 'Insufficient credits', type: 'insufficient_quota' } }),
        { status: 402, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Queue management - wait for available slot
    try {
      const priority = keyData.user.credits > 100 ? 2 : 1 // Higher priority for users with more credits
      await enqueueRequest(rateLimitKey, priority)
      slotAcquired = true
    } catch (queueError) {
      return new Response(
        JSON.stringify({
          error: {
            message: queueError instanceof Error ? queueError.message : 'Queue error',
            type: 'queue_full',
            retry_after: 10
          }
        }),
        { status: 503, headers: { 'Content-Type': 'application/json', 'Retry-After': '10' } }
      )
    }

    const body = await request.json()
    const { model: requestedModel = 'fomoa-vision-1.5', messages, stream = false, temperature, max_tokens } = body

    // Convert external model name to internal
    const model = toInternalModel(requestedModel)
    const externalModel = toExternalModel(model)

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: { message: 'Messages array is required', type: 'invalid_request_error' } }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Transform messages for Ollama (handle images)
    // Add system prompt if not already present
    const hasSystemMessage = messages.some((m: { role: string }) => m.role === 'system')
    const messagesWithSystem = hasSystemMessage ? messages : [{ role: 'system', content: SYSTEM_PROMPT }, ...messages]

    const ollamaMessages = messagesWithSystem.map((msg: any) => {
      // Handle string content
      if (typeof msg.content === 'string') {
        // Check if message has separate images array (Ollama native format)
        if (msg.images && Array.isArray(msg.images)) {
          return { role: msg.role, content: msg.content, images: msg.images }
        }
        return { role: msg.role, content: msg.content }
      }

      // Handle content array (OpenAI format with images)
      let textContent = ''
      const images: string[] = []

      if (Array.isArray(msg.content)) {
        for (const part of msg.content) {
          if (part.type === 'text') {
            textContent += part.text || ''
          } else if (part.type === 'image_url' && part.image_url?.url) {
            // Extract base64 from data URL
            const url = part.image_url.url
            if (url.startsWith('data:')) {
              const base64 = url.split(',')[1]
              if (base64) images.push(base64)
            } else if (url.startsWith('http')) {
              // For HTTP URLs, we'd need to fetch them - for now skip
              console.log('HTTP image URLs not yet supported:', url.substring(0, 50))
            }
          } else if (part.type === 'image' && part.source?.data) {
            // Claude format: { type: 'image', source: { type: 'base64', data: '...' } }
            images.push(part.source.data)
          }
        }
      }

      return {
        role: msg.role,
        content: textContent || 'Analyze this image',
        ...(images.length > 0 ? { images } : {}),
      }
    })

    const ollamaRequest = {
      model,
      messages: ollamaMessages,
      stream,
      options: {
        ...(temperature !== undefined ? { temperature } : {}),
        ...(max_tokens !== undefined ? { num_predict: max_tokens } : {}),
      },
    }

    // Log request for debugging (without full image data)
    const debugRequest = {
      ...ollamaRequest,
      messages: ollamaMessages.map((m: any) => ({
        ...m,
        images: m.images ? `[${m.images.length} images]` : undefined
      }))
    }
    console.log('Ollama request:', JSON.stringify(debugRequest, null, 2))

    const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ollamaRequest),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Ollama error:', response.status, errorText)
      recordFailure()
      return new Response(
        JSON.stringify({
          error: {
            message: `Model request failed: ${response.status}`,
            type: 'api_error',
            details: errorText
          }
        }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (!response.body) {
      return new Response(
        JSON.stringify({ error: { message: 'Empty response from model', type: 'api_error' } }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (stream) {
      // Streaming response
      const encoder = new TextEncoder()
      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      let totalPromptTokens = 0
      let totalEvalTokens = 0

      const streamResponse = new ReadableStream({
        async start(controller) {
          try {
            while (true) {
              const { done, value } = await reader.read()
              if (done) break

              const chunk = decoder.decode(value, { stream: true })
              const lines = chunk.split('\n').filter(Boolean)

              for (const line of lines) {
                try {
                  const data = JSON.parse(line)

                  if (data.message?.content) {
                    // OpenAI-compatible stream format
                    const sseData = {
                      id: `chatcmpl-${Date.now()}`,
                      object: 'chat.completion.chunk',
                      created: Math.floor(Date.now() / 1000),
                      model: externalModel,
                      choices: [
                        {
                          index: 0,
                          delta: { content: data.message.content },
                          finish_reason: null,
                        },
                      ],
                    }
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify(sseData)}\n\n`))
                  }

                  if (data.done) {
                    totalPromptTokens = data.prompt_eval_count || 0
                    totalEvalTokens = data.eval_count || 0

                    // Final chunk
                    const finalData = {
                      id: `chatcmpl-${Date.now()}`,
                      object: 'chat.completion.chunk',
                      created: Math.floor(Date.now() / 1000),
                      model: externalModel,
                      choices: [
                        {
                          index: 0,
                          delta: {},
                          finish_reason: 'stop',
                        },
                      ],
                    }
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify(finalData)}\n\n`))
                    controller.enqueue(encoder.encode('data: [DONE]\n\n'))
                  }
                } catch {
                  // Skip invalid JSON
                }
              }
            }

            // Log usage
            const totalTokens = totalPromptTokens + totalEvalTokens
            const cost = calculateCost(totalTokens)

            await prisma.usageLog.create({
              data: {
                userId: keyData.user.id,
                apiKeyId: keyData.id,
                model: externalModel, // Store external name in DB
                promptTokens: totalPromptTokens,
                outputTokens: totalEvalTokens,
                totalTokens,
                cost,
                endpoint: 'v1/chat',
              },
            })

            await prisma.user.update({
              where: { id: keyData.user.id },
              data: { credits: { decrement: cost } },
            })

            // Record success for circuit breaker
            recordSuccess()

            controller.close()
          } catch (error) {
            console.error('Stream error:', error)
            recordFailure()
            controller.close()
          }
        },
      })

      return new Response(streamResponse, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      })
    } else {
      // Non-streaming response
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let fullResponse = ''
      let promptTokens = 0
      let evalTokens = 0

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n').filter(Boolean)

        for (const line of lines) {
          try {
            const data = JSON.parse(line)
            if (data.message?.content) {
              fullResponse += data.message.content
            }
            if (data.done) {
              promptTokens = data.prompt_eval_count || estimateTokens(JSON.stringify(messages))
              evalTokens = data.eval_count || estimateTokens(fullResponse)
            }
          } catch {
            // Skip
          }
        }
      }

      const totalTokens = promptTokens + evalTokens
      const cost = calculateCost(totalTokens)

      // Log usage
      await prisma.usageLog.create({
        data: {
          userId: keyData.user.id,
          apiKeyId: keyData.id,
          model: externalModel, // Store external name in DB
          promptTokens,
          outputTokens: evalTokens,
          totalTokens,
          cost,
          endpoint: 'v1/chat',
        },
      })

      await prisma.user.update({
        where: { id: keyData.user.id },
        data: { credits: { decrement: cost } },
      })

      // Record success for circuit breaker
      recordSuccess()

      // OpenAI-compatible response format
      return new Response(
        JSON.stringify({
          id: `chatcmpl-${Date.now()}`,
          object: 'chat.completion',
          created: Math.floor(Date.now() / 1000),
          model: externalModel,
          choices: [
            {
              index: 0,
              message: {
                role: 'assistant',
                content: fullResponse,
              },
              finish_reason: 'stop',
            },
          ],
          usage: {
            prompt_tokens: promptTokens,
            completion_tokens: evalTokens,
            total_tokens: totalTokens,
          },
        }),
        { headers: { 'Content-Type': 'application/json' } }
      )
    }
  } catch (error) {
    console.error('API error:', error)
    recordFailure()
    return new Response(
      JSON.stringify({ error: { message: 'Internal server error', type: 'api_error' } }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  } finally {
    // Always release slot if acquired
    if (slotAcquired) {
      releaseSlot()
    }
  }
}
