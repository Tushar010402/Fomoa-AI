import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { VIBE_CODER_MODEL, VIBE_CODER_INTERNAL } from '@/lib/models'
import { estimateTokens } from '@/lib/ollama'

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434'

// Vibe Coder pricing: $0.50 per million tokens
const PRICE_PER_MILLION_TOKENS = 0.50

const CODE_ASSISTANT_SYSTEM_PROMPT = `You are Vibe Coder by Fomoa AI.

MANDATORY OUTPUT FORMAT - Use EXACTLY this format for every response:

\`\`\`html:/index.html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>App</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <!-- Full content here -->
  <script src="app.js"></script>
</body>
</html>
\`\`\`

\`\`\`css:/styles.css
* { margin: 0; padding: 0; box-sizing: border-box; }
body { background: #0a0a0f; color: #fff; font-family: system-ui, -apple-system, sans-serif; min-height: 100vh; }
/* Complete styles */
\`\`\`

\`\`\`javascript:/app.js
document.addEventListener('DOMContentLoaded', () => {
  // All app logic here
});
\`\`\`

RULES:
1. ALWAYS output all 3 files (HTML, CSS, JS) in every response
2. Use EXACT format: \`\`\`language:/filename (no space after colon)
3. Files must be COMPLETE and FUNCTIONAL - no placeholders
4. Dark theme: #0a0a0f background, #8b5cf6 violet accent, #fff text
5. NO explanations, NO text outside code blocks
6. Start your response with \`\`\`html:/index.html immediately
7. Include smooth animations and transitions
8. Make it mobile responsive`

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return new Response('Unauthorized', { status: 401 })
  }

  // Check if user has credits
  if (user.credits <= 0) {
    return new Response('Insufficient credits. Please add funds to continue.', { status: 402 })
  }

  const body = await request.json()
  const { message, context, history = [] } = body

  if (!message) {
    return new Response('Message required', { status: 400 })
  }

  // Build user message - keep it simple to avoid confusing the model
  let userMessage = message
  if (context) {
    userMessage = `BUILD REQUEST: ${message}\n\nExisting files for reference (update these):\n${context}`
  }

  const messages = [
    { role: 'system', content: CODE_ASSISTANT_SYSTEM_PROMPT },
    ...history.slice(-4).map((h: any) => ({ role: h.role, content: h.content })),
    { role: 'user', content: userMessage },
  ]

  try {
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: VIBE_CODER_INTERNAL, // Uses internal model name for Ollama
        messages,
        stream: true,
        options: {
          temperature: 0.6,
          num_predict: 8192,
          top_p: 0.9,
        },
      }),
    })

    if (!response.ok) {
      throw new Error(`AI service error: ${response.status}`)
    }

    const reader = response.body?.getReader()
    if (!reader) {
      throw new Error('No response body')
    }

    const encoder = new TextEncoder()
    const decoder = new TextDecoder()

    const stream = new ReadableStream({
      async start(controller) {
        try {
          let fullContent = ''

          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            const chunk = decoder.decode(value)
            const lines = chunk.split('\n').filter(Boolean)

            for (const line of lines) {
              try {
                const parsed = JSON.parse(line)
                if (parsed.message?.content) {
                  fullContent += parsed.message.content
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ content: parsed.message.content })}\n\n`)
                  )
                }
                if (parsed.done) {
                  // Calculate tokens more accurately
                  const promptText = messages.map(m => m.content).join(' ')
                  const promptTokens = estimateTokens(promptText)
                  const outputTokens = estimateTokens(fullContent)
                  const totalTokens = promptTokens + outputTokens

                  // Calculate cost: $0.50 per million tokens
                  const cost = (totalTokens / 1_000_000) * PRICE_PER_MILLION_TOKENS

                  // Log usage with branded model name
                  await prisma.usageLog.create({
                    data: {
                      userId: user.id,
                      model: VIBE_CODER_MODEL, // Use branded name: 'vibe-coder-1.5'
                      promptTokens,
                      outputTokens,
                      totalTokens,
                      cost,
                      endpoint: '/vibe-chat',
                    },
                  })

                  // Deduct credits from user account
                  await prisma.user.update({
                    where: { id: user.id },
                    data: { credits: { decrement: cost } },
                  })

                  console.log(`[Vibe Coder] User ${user.id}: ${totalTokens} tokens, $${cost.toFixed(6)} charged`)
                }
              } catch {}
            }
          }

          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          controller.close()
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Unknown error'
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: errorMsg })}\n\n`))
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Vibe Coder error:', error)
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 })
  }
}
