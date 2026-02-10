import { NextRequest } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'
import { estimateTokens, calculateCost } from '@/lib/ollama'
import { toInternalModel, toExternalModel, DEFAULT_INTERNAL_MODEL } from '@/lib/models'

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:21434'
// Vision uses L4 server Ollama (via tunnel) - has GPU and qwen2.5vl model
const OLLAMA_VISION_HOST = process.env.OLLAMA_VISION_HOST || 'http://localhost:21434'
const FOMOA4_API = process.env.FOMOA4_API || 'http://localhost:28100'
const FOMOA4_API_KEY = process.env.FOMOA4_API_KEY || ''

// Query type classification for intelligent routing
type QueryType = 'answer' | 'research' | 'chat'

function classifyQuery(message: string): QueryType {
  const lowerMsg = message.toLowerCase().trim()

  // Deep research patterns - complex questions needing multi-hop analysis
  const researchPatterns = [
    /compare.*(?:and|vs|versus|with)/i,
    /(?:analyze|analysis|examine|investigate)\s+(?:the|this|how|why)/i,
    /(?:what|how).*(?:different|difference|better|worse|best|worst)/i,
    /(?:explain|describe).*(?:in detail|thoroughly|comprehensively)/i,
    /(?:pros and cons|advantages and disadvantages)/i,
    /(?:step.?by.?step|detailed guide|complete guide)/i,
    /(?:research|study|report)\s+(?:on|about)/i,
    /(?:comprehensive|thorough|detailed|in-depth)\s+(?:analysis|overview|explanation)/i,
    /(?:timeline|history|evolution)\s+of/i,
    /(?:how does|how do).*(?:work|function|operate)\s*\?/i,
  ]

  // Direct answer patterns - factual queries with specific answers
  const answerPatterns = [
    /^(?:what|who|when|where|which)\s+(?:is|are|was|were|did)\b/i,
    /^(?:how much|how many|how long|how old|how far)/i,
    /(?:capital|population|president|ceo|founder|price|cost|date|time)\s+(?:of|is)/i,
    /(?:latest|current|recent|today|today's)\s+(?:news|update|price|score|weather)/i,
    /(?:meaning|definition|full form)\s+of/i,
    /^(?:is|are|was|were|did|does|do|can|will)\s+/i,
    /(?:weather|temperature|forecast)\s+(?:in|at|for)/i,
    /(?:score|result|winner)\s+(?:of|in)/i,
    /^(?:tell me|give me|show me)\s+(?:the|about)/i,
  ]

  // Check for research queries first (higher priority)
  for (const pattern of researchPatterns) {
    if (pattern.test(lowerMsg)) {
      return 'research'
    }
  }

  // Check for direct answer queries
  for (const pattern of answerPatterns) {
    if (pattern.test(lowerMsg)) {
      return 'answer'
    }
  }

  // Default to chat for conversational/creative queries
  return 'chat'
}

// Vision model priority list - qwen2.5vl first (GPU accelerated on L4 server)
const VISION_MODELS = [
  'qwen2.5vl',      // Qwen vision - GPU accelerated on L4 server
  'qwen2.5-vl',     // Qwen vision (with hyphen)
  'minicpm-v',      // High quality, 7B params
  'llava',          // Standard llava
  'moondream',      // Lightweight 1B model - fallback only
]

// Check which vision models are available on L4 server (via tunnel)
async function getAvailableVisionModel(): Promise<string | null> {
  try {
    const response = await fetch(`${OLLAMA_VISION_HOST}/api/tags`)
    if (!response.ok) return 'qwen2.5vl:latest' // Default to qwen2.5vl

    const data = await response.json()
    const installedModels = data.models?.map((m: { name: string }) => m.name.toLowerCase()) || []

    // Prioritize qwen2.5vl (GPU accelerated on L4 server)
    if (installedModels.some((m: string) => m.includes('qwen2.5vl'))) {
      console.log('[Vision] Using GPU-accelerated qwen2.5vl model')
      return 'qwen2.5vl:latest'
    }

    // Find first available vision model from priority list
    for (const visionModel of VISION_MODELS) {
      const modelBase = visionModel.split(':')[0].toLowerCase()
      if (installedModels.some((m: string) => m.includes(modelBase))) {
        const exactModel = installedModels.find((m: string) => m.includes(modelBase))
        console.log(`[Vision] Using ${exactModel || visionModel}`)
        return exactModel || visionModel
      }
    }

    return 'qwen2.5vl:latest'
  } catch (error) {
    console.error('Error checking vision models:', error)
    return 'qwen2.5vl:latest'
  }
}

// Streaming fetch for fomoa4 - uses new /api/chat/stream endpoint
// Returns an async generator that yields tokens as they arrive
async function* streamFomoa4(message: string): AsyncGenerator<{ content?: string; done?: boolean; brand_info?: any; error?: string }> {
  try {
    const http = await import('http')

    // Get current date for context
    const now = new Date()
    const dateStr = now.toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Kolkata'
    })

    const url = new URL(`${FOMOA4_API}/api/chat/stream`)
    // Prepend date context and language instruction to message
    const messageWithDate = `[Context: Today is ${dateStr}, ${now.getFullYear()}]
[LANGUAGE RULE: Respond in the SAME language the user is using. If user writes in English, respond in English. If user writes in Hindi, respond in Hindi. If user writes in Hinglish (mixed Hindi-English), respond in Hinglish. NEVER respond in Chinese or any other language not used by the user.]

${message}`
    const postData = JSON.stringify({
      message: messageWithDate,
      use_search: true,
      include_recommendations: true,
    })

    const options = {
      hostname: url.hostname,
      port: url.port || 8000,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': FOMOA4_API_KEY,
        'Content-Length': Buffer.byteLength(postData),
      },
      timeout: 30000, // 30 second connection timeout for web search queries
    }

    // Create a promise-based wrapper for the streaming response
    const response = await new Promise<any>((resolve, reject) => {
      const req = http.request(options, (res) => {
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}`))
          return
        }
        resolve(res)
      })

      req.on('error', (e: Error) => {
        console.error('[Fomoa4 Stream] Request error:', e.message)
        reject(e)
      })

      req.on('timeout', () => {
        req.destroy()
        console.error('[Fomoa4 Stream] Connection timeout - falling back to Ollama')
        reject(new Error('Connection timeout'))
      })

      req.write(postData)
      req.end()
    })

    // Parse SSE events from the response stream
    let buffer = ''
    for await (const chunk of response) {
      buffer += chunk.toString()

      // Process complete SSE lines
      const lines = buffer.split('\n')
      buffer = lines.pop() || '' // Keep incomplete line in buffer

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const payload = line.slice(6).trim()

          // Handle [DONE] marker (OpenAI-style stream termination)
          if (payload === '[DONE]') {
            yield { done: true }
            return
          }

          try {
            const data = JSON.parse(payload)
            yield data
            if (data.done) return
          } catch {
            // Skip invalid JSON
          }
        }
      }
    }

    // Process any remaining data in buffer
    if (buffer.startsWith('data: ')) {
      const payload = buffer.slice(6).trim()

      // Handle [DONE] marker
      if (payload === '[DONE]') {
        yield { done: true }
        return
      }

      try {
        const data = JSON.parse(payload)
        yield data
      } catch {
        // Skip invalid JSON - stream ended
      }
    }

    // Stream completed successfully
    yield { done: true }
  } catch (error) {
    console.error('[Fomoa4 Stream] Error:', error)
    yield { error: 'Stream failed' }
  }
}

// Direct answer endpoint - uses RAG for factual queries with citations
async function* streamFomoa4Answer(query: string): AsyncGenerator<{ content?: string; done?: boolean; sources?: any[]; error?: string }> {
  try {
    const http = await import('http')

    const url = new URL(`${FOMOA4_API}/api/answer`)
    const postData = JSON.stringify({
      query,
      max_results: 5,
      include_citations: true,
    })

    const options = {
      hostname: url.hostname,
      port: url.port || 8000,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': FOMOA4_API_KEY,
        'Content-Length': Buffer.byteLength(postData),
      },
      timeout: 45000, // 45s for answer queries (includes search + ranking)
    }

    const response = await new Promise<any>((resolve, reject) => {
      const req = http.request(options, (res) => {
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}`))
          return
        }
        resolve(res)
      })

      req.on('error', (e: Error) => {
        console.error('[Fomoa4 Answer] Request error:', e.message)
        reject(e)
      })

      req.on('timeout', () => {
        req.destroy()
        reject(new Error('Connection timeout'))
      })

      req.write(postData)
      req.end()
    })

    // Check if streaming or JSON response
    let buffer = ''
    for await (const chunk of response) {
      buffer += chunk.toString()

      // Try parsing as SSE
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))
            yield data
            if (data.done) return
          } catch {
            // Skip invalid JSON
          }
        }
      }
    }

    // If no SSE, try parsing entire response as JSON
    if (buffer) {
      try {
        const fullBuffer = buffer.startsWith('data: ') ? buffer.slice(6) : buffer
        const data = JSON.parse(fullBuffer)
        if (data.answer) {
          yield { content: data.answer }
          if (data.sources) {
            yield { sources: data.sources }
          }
          yield { done: true }
        }
      } catch {
        // Yield raw content if not JSON
        yield { content: buffer, done: true }
      }
    }
  } catch (error) {
    console.error('[Fomoa4 Answer] Error:', error)
    yield { error: 'Answer request failed' }
  }
}

// Deep research endpoint - multi-hop analysis for complex queries
async function* streamFomoa4Research(query: string, depth: 'quick' | 'normal' | 'deep' = 'normal'): AsyncGenerator<{ content?: string; done?: boolean; stage?: string; sources?: any[]; error?: string }> {
  try {
    const http = await import('http')

    const url = new URL(`${FOMOA4_API}/api/research`)
    const postData = JSON.stringify({
      query,
      depth,
      include_sources: true,
    })

    const options = {
      hostname: url.hostname,
      port: url.port || 8000,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': FOMOA4_API_KEY,
        'Content-Length': Buffer.byteLength(postData),
      },
      timeout: depth === 'deep' ? 120000 : depth === 'normal' ? 90000 : 60000,
    }

    const response = await new Promise<any>((resolve, reject) => {
      const req = http.request(options, (res) => {
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}`))
          return
        }
        resolve(res)
      })

      req.on('error', (e: Error) => {
        console.error('[Fomoa4 Research] Request error:', e.message)
        reject(e)
      })

      req.on('timeout', () => {
        req.destroy()
        reject(new Error('Research timeout'))
      })

      req.write(postData)
      req.end()
    })

    let buffer = ''
    for await (const chunk of response) {
      buffer += chunk.toString()

      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))
            yield data
            if (data.done) return
          } catch {
            // Skip invalid JSON
          }
        }
      }
    }

    // Handle non-streaming JSON response
    if (buffer) {
      try {
        const fullBuffer = buffer.startsWith('data: ') ? buffer.slice(6) : buffer
        const data = JSON.parse(fullBuffer)
        if (data.report || data.answer) {
          yield { content: data.report || data.answer }
          if (data.sources) {
            yield { sources: data.sources }
          }
          yield { done: true }
        }
      } catch {
        yield { content: buffer, done: true }
      }
    }
  } catch (error) {
    console.error('[Fomoa4 Research] Error:', error)
    yield { error: 'Research request failed' }
  }
}

// Check if text contains Chinese/East Asian characters (excluding Hindi/Devanagari)
function containsChinese(text: string): boolean {
  // Chinese character ranges: CJK Unified Ideographs (Basic + Extension A + punctuation)
  return /[\u4e00-\u9fff\u3400-\u4dbf\u3000-\u303f]/.test(text)
}

// Clean garbage characters from model output (preserving Hindi/English/Hinglish)
function cleanModelOutput(text: string): string {
  // Remove specific known garbage characters
  let cleaned = text
    .replace(/茀/g, '')
    .replace(/＀/g, '')
    .replace(/[\uFE00-\uFE0F]/g, '') // Remove variation selectors
    .replace(/[\u200B-\u200D\uFEFF]/g, '') // Remove zero-width characters
    .replace(/\x00/g, '') // Remove null characters

  // Remove FOMOA4 brand_info garbage that gets appended to content
  // Pattern: **Official Website:** ... **Services:** ...
  cleaned = cleaned.replace(/\n\n\*\*Official Website:\*\*[\s\S]*$/m, '')

  // Remove Chinese characters completely - they should never appear in responses
  // This is a safety net in case the model ignores language instructions
  if (containsChinese(cleaned)) {
    console.warn('[cleanModelOutput] Removing Chinese characters from response')
    // Remove Chinese characters but keep Hindi (Devanagari: \u0900-\u097F) and English
    cleaned = cleaned.replace(/[\u4e00-\u9fff\u3400-\u4dbf\u3000-\u303f]+/g, '')
  }

  return cleaned
}

// Get current date/time for system prompt (prevents date hallucination)
function getCurrentDateTime(): string {
  const now = new Date()
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata', // IST for Indian users
    timeZoneName: 'short'
  }
  return now.toLocaleString('en-IN', options)
}

// Base system prompt - minimal, lets LLM handle most things
function getBaseSystemPrompt(): string {
  const currentDateTime = getCurrentDateTime()
  const currentYear = new Date().getFullYear()

  return `You are Fomoa AI. Today is: ${currentDateTime} (${currentYear})

LANGUAGE RULE: Match the user's language. If they write in English, respond in English. If they write in Hindi, respond in Hindi. If they write in Hinglish (mixed Hindi-English), respond in Hinglish. NEVER respond in Chinese or any East Asian language - this is strictly prohibited.

RULES:
1. ANSWER DIRECTLY - Never ask counter-questions for factual queries
2. For news/current events - use your web search and provide real information with sources
3. Be concise, no unnecessary commentary
4. No emojis unless asked
5. For emails/letters - only ask for missing info if user requests personal task
6. Match the user's language preference (English, Hindi, or Hinglish only)`
}

// Vision-specific system prompt for image analysis
function getVisionSystemPrompt(): string {
  const currentDateTime = getCurrentDateTime()

  return `You are Fomoa AI with advanced vision capabilities. Today is: ${currentDateTime}

LANGUAGE: Respond in the user's language (English, Hindi, or Hinglish). NEVER respond in Chinese or East Asian languages.

You can analyze images in detail. When given an image:

1. DESCRIBE what you see comprehensively:
   - Main subjects and objects
   - Text/writing in the image (OCR)
   - Colors, composition, style
   - Context and setting

2. For TEXT in images:
   - Extract ALL readable text accurately
   - Preserve formatting when possible
   - Note the language if not English

3. For CHARTS/GRAPHS:
   - Identify the chart type
   - Extract data points and values
   - Explain trends and insights

4. For DOCUMENTS:
   - Read and transcribe content
   - Summarize key points
   - Identify document type

5. For SCREENSHOTS:
   - Identify the application/website
   - Describe UI elements
   - Extract visible information

6. For PHOTOS:
   - Describe subjects, actions, setting
   - Note any text or signs
   - Identify objects and context

Always be helpful and thorough. If the user asks specific questions about the image, answer them directly.
If you cannot determine something, say so honestly rather than guessing.`
}

// Function to build context-aware system prompt
function buildSystemPrompt(userProfile: any | null): string {
  let prompt = getBaseSystemPrompt()

  // Add user profile if exists (for personalized emails/letters)
  if (userProfile) {
    const profileParts: string[] = []
    if (userProfile.fullName) profileParts.push(`Name: ${userProfile.fullName}`)
    if (userProfile.jobTitle) profileParts.push(`Title: ${userProfile.jobTitle}`)
    if (userProfile.companyName) profileParts.push(`Company: ${userProfile.companyName}`)
    if (userProfile.managerName) profileParts.push(`Manager: ${userProfile.managerName}`)
    if (userProfile.workEmail) profileParts.push(`Email: ${userProfile.workEmail}`)

    if (profileParts.length > 0) {
      prompt += `\n\nUser Profile: ${profileParts.join(', ')}`
    }
  }

  return prompt
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // Check credits
    if (user.credits <= 0) {
      return new Response(JSON.stringify({ error: 'Insufficient credits' }), {
        status: 402,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const { conversationId, message, image, model: requestedModel = 'fomoa-vision-1.5', forceResearch = false } = await request.json()

    // Convert external model name to internal (hidden from user)
    const model = toInternalModel(requestedModel)
    const externalModel = toExternalModel(model)

    if (!message && !image) {
      return new Response(JSON.stringify({ error: 'Message or image required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // Fetch user profile for context-aware responses
    const userProfile = await prisma.userProfile.findUnique({
      where: { userId: user.id }
    })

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
          model: externalModel, // Store external name in DB
          title: message?.substring(0, 50) || 'Image Analysis',
        },
        include: { messages: true },
      })
    }

    // Build context-aware system prompt
    const systemPrompt = buildSystemPrompt(userProfile)

    // Context length management - keep context under ~8000 tokens (~32000 chars)
    const MAX_CONTEXT_CHARS = 32000
    const KEEP_RECENT_MESSAGES = 10 // Always keep last N messages for coherence

    // Build message history for Ollama with system prompt
    const messageHistory: Array<{role: 'user' | 'assistant' | 'system', content: string, images?: string[]}> = [
      { role: 'system', content: systemPrompt }
    ]

    // Get messages and handle long context
    let messagesToInclude = conversation.messages

    // Calculate total context length
    let totalChars = systemPrompt.length
    const messageChars = conversation.messages.map(m => m.content.length)
    const totalMessageChars = messageChars.reduce((a, b) => a + b, 0)

    // If context is too long, truncate older messages
    if (totalChars + totalMessageChars > MAX_CONTEXT_CHARS) {
      // Keep recent messages
      const recentMessages = conversation.messages.slice(-KEEP_RECENT_MESSAGES)
      let remainingChars = MAX_CONTEXT_CHARS - systemPrompt.length

      // Calculate how many characters recent messages take
      const recentChars = recentMessages.reduce((a, m) => a + m.content.length, 0)

      if (recentChars <= remainingChars) {
        // Recent messages fit, try to add older messages
        const olderMessages = conversation.messages.slice(0, -KEEP_RECENT_MESSAGES)
        const includedOlder: typeof olderMessages = []
        let olderChars = 0

        // Add older messages from newest to oldest until we hit limit
        for (let i = olderMessages.length - 1; i >= 0; i--) {
          if (olderChars + olderMessages[i].content.length <= remainingChars - recentChars) {
            includedOlder.unshift(olderMessages[i])
            olderChars += olderMessages[i].content.length
          } else {
            break
          }
        }

        messagesToInclude = [...includedOlder, ...recentMessages]
      } else {
        // Even recent messages are too long, truncate individual messages
        messagesToInclude = recentMessages.map(m => ({
          ...m,
          content: m.content.length > 3000 ? m.content.slice(0, 3000) + '...[truncated]' : m.content
        }))
      }

      // Add context summary if we truncated
      if (messagesToInclude.length < conversation.messages.length) {
        const skippedCount = conversation.messages.length - messagesToInclude.length
        messageHistory.push({
          role: 'system',
          content: `[Context note: ${skippedCount} earlier messages omitted for context length. Conversation continues from recent messages.]`
        })
      }
    }

    // Helper to strip data URL prefix for Ollama (expects raw base64)
    const stripDataUrlPrefix = (dataUrl: string): string => {
      if (dataUrl.startsWith('data:')) {
        const commaIndex = dataUrl.indexOf(',')
        if (commaIndex !== -1) {
          return dataUrl.slice(commaIndex + 1)
        }
      }
      return dataUrl
    }

    // Add conversation history
    messagesToInclude.forEach((m) => {
      messageHistory.push({
        role: m.role as 'user' | 'assistant' | 'system',
        content: m.content,
        ...(m.imageUrl ? { images: [stripDataUrlPrefix(m.imageUrl)] } : {}),
      })
    })

    // Prepare image for Ollama (strip data URL prefix if present)
    const imageForOllama = image ? stripDataUrlPrefix(image) : undefined

    // Add new user message
    const userMessage = {
      role: 'user' as const,
      content: message || 'What do you see in this image?',
      ...(imageForOllama ? { images: [imageForOllama] } : {}),
    }
    messageHistory.push(userMessage)

    // Save user message to DB
    const savedUserMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: 'user',
        content: userMessage.content,
        imageUrl: image || null,
        tokens: estimateTokens(userMessage.content),
      },
    })

    // Create streaming response
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        // Create assistant message immediately to save partial responses
        let assistantMessageId: string | null = null
        let saveInterval: NodeJS.Timeout | null = null
        let lastSavedContent = ''

        try {
          let fullResponse = ''
          let promptTokens = 0
          let evalTokens = 0

          // Create placeholder assistant message in DB (will be updated during streaming)
          const assistantMessage = await prisma.message.create({
            data: {
              conversationId: conversation.id,
              role: 'assistant',
              content: '', // Start empty, will be updated
              tokens: 0,
              status: 'generating', // Mark as generating for background worker fallback
            },
          })
          assistantMessageId = assistantMessage.id

          // Send message ID to client so it can poll if connection drops
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ messageId: assistantMessage.id })}\n\n`)
          )

          // Save partial response every 500ms to DB (in case user closes tab)
          saveInterval = setInterval(async () => {
            if (fullResponse && fullResponse !== lastSavedContent && assistantMessageId) {
              try {
                await prisma.message.update({
                  where: { id: assistantMessageId },
                  data: { content: fullResponse },
                })
                lastSavedContent = fullResponse
              } catch (e) {
                // Ignore save errors during streaming
              }
            }
          }, 500)

          // Use fomoa4 API for text chat (has web search), Ollama for vision
          const useVision = !!image

          if (useVision) {
            // TWO-STEP VISION PROCESS:
            // Step 1: Fast OCR/extraction with local moondream (1B params)
            // Step 2: Smart response with GCP fomoa2.0 (GPU accelerated)

            const visionModel = await getAvailableVisionModel()
            console.log('[Vision] Step 1: Extracting text with', visionModel)

            // Step 1: Extract text/description from image using local moondream
            const extractionPrompt = `Extract all text from this image. If there's no text, briefly describe what you see. Be concise and accurate.`

            const visionMessages = [
              { role: 'system' as const, content: 'You are an OCR and image analysis assistant. Extract text accurately and describe images concisely.' },
              {
                role: 'user' as const,
                content: extractionPrompt,
                images: [image]
              }
            ]

            // Fast extraction with vision model (with timeout)
            const abortController = new AbortController()
            const timeoutId = setTimeout(() => abortController.abort(), 60000) // 60 second timeout

            let extractedText = 'Could not extract text from image.'
            try {
              const extractResponse = await fetch(`${OLLAMA_VISION_HOST}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  model: visionModel,
                  messages: visionMessages,
                  stream: false,
                  options: {
                    temperature: 0.3,
                    num_predict: 1024,
                  }
                }),
                signal: abortController.signal,
              })
              clearTimeout(timeoutId)

              if (!extractResponse.ok) {
                const errorText = await extractResponse.text()
                console.error('[Vision] Extraction failed:', extractResponse.status, errorText)
                if (errorText.includes('model runner has unexpectedly stopped')) {
                  extractedText = '[Vision service temporarily unavailable. Please try again later or describe the image content manually.]'
                } else {
                  throw new Error(`Vision model request failed: ${extractResponse.status}`)
                }
              } else {
                const extractData = await extractResponse.json()
                if (extractData.error) {
                  console.error('[Vision] Model error:', extractData.error)
                  extractedText = '[Vision processing error. Please try again later.]'
                } else {
                  extractedText = extractData.message?.content || 'Could not extract text from image.'
                }
              }
            } catch (fetchError: any) {
              clearTimeout(timeoutId)
              if (fetchError.name === 'AbortError') {
                console.error('[Vision] Request timed out')
                extractedText = '[Vision request timed out. The service may be busy. Please try again later.]'
              } else {
                console.error('[Vision] Fetch error:', fetchError.message)
                extractedText = '[Vision service error. Please try again later.]'
              }
            }
            console.log('[Vision] Extracted text length:', extractedText.length)

            // Step 2: Send extracted text to GCP text model for smart response
            console.log('[Vision] Step 2: Processing with GCP fomoa2.0')

            const userQuestion = message || 'Please analyze this extracted content and provide insights.'
            const enhancedPrompt = `The user uploaded an image. Here's what was extracted from it:\n\n---\n${extractedText}\n---\n\nUser's request: ${userQuestion}\n\nProvide a helpful, detailed response based on the extracted content.`

            const textMessages = [
              { role: 'system' as const, content: 'You are Fomoa AI, a helpful assistant. The user uploaded an image and you have the extracted text/description from it. Help them with their request.' },
              { role: 'user' as const, content: enhancedPrompt }
            ]

            // Stream response from GCP text model
            const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                model,
                messages: textMessages,
                stream: true,
              }),
            })

            if (!response.ok || !response.body) {
              throw new Error('GCP text model request failed.')
            }

            const reader = response.body.getReader()
            const decoder = new TextDecoder()

            while (true) {
              const { done, value } = await reader.read()
              if (done) break

              const chunk = decoder.decode(value, { stream: true })
              const lines = chunk.split('\n').filter(Boolean)

              for (const line of lines) {
                try {
                  const data = JSON.parse(line)
                  if (data.message?.content) {
                    const cleanContent = cleanModelOutput(data.message.content)
                    fullResponse += cleanContent
                    controller.enqueue(
                      encoder.encode(`data: ${JSON.stringify({ content: cleanContent })}\n\n`)
                    )
                  }
                  if (data.done) {
                    promptTokens = data.prompt_eval_count || estimateTokens(message || '')
                    evalTokens = data.eval_count || estimateTokens(fullResponse)
                  }
                } catch {
                  // Skip invalid JSON lines
                }
              }
            }
          } else {
            // Route all queries through /api/chat/stream
            console.log(`[Chat] Using /api/chat/stream for: ${message?.substring(0, 50)}`)
            let usedFomoa4 = false

            try {
              // Use chat endpoint with web search for all queries
              for await (const chunk of streamFomoa4(message || '')) {
                if (chunk.error) {
                  throw new Error(chunk.error)
                }
                if (chunk.content) {
                  const cleanContent = cleanModelOutput(chunk.content)
                  fullResponse += cleanContent
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ content: cleanContent })}\n\n`)
                  )
                }
                if (chunk.done) {
                  usedFomoa4 = true
                  break
                }
              }

              if (usedFomoa4 && fullResponse.length > 0) {
                console.log(`[Chat] Response complete, length:`, fullResponse.length)
              } else {
                throw new Error('FOMOA4 returned empty response')
              }
            } catch (fomoa4Error) {
              console.log('[Chat] FOMOA4 failed, falling back to Ollama:', fomoa4Error)
              fullResponse = '' // Reset in case partial response

              const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  model,
                  messages: messageHistory,
                  stream: true,
                }),
              })

              if (!response.ok || !response.body) {
                throw new Error('Ollama request failed')
              }

              const reader = response.body.getReader()
              const decoder = new TextDecoder()

              while (true) {
                const { done, value } = await reader.read()
                if (done) break

                const chunk = decoder.decode(value, { stream: true })
                const lines = chunk.split('\n').filter(Boolean)

                for (const line of lines) {
                  try {
                    const data = JSON.parse(line)
                    if (data.message?.content) {
                      const cleanContent = cleanModelOutput(data.message.content)
                      fullResponse += cleanContent
                      controller.enqueue(
                        encoder.encode(`data: ${JSON.stringify({ content: cleanContent })}\n\n`)
                      )
                    }
                    if (data.done) {
                      promptTokens = data.prompt_eval_count || estimateTokens(message || '')
                      evalTokens = data.eval_count || estimateTokens(fullResponse)
                    }
                  } catch {
                    // Skip invalid JSON lines
                  }
                }
              }
            }

            promptTokens = promptTokens || estimateTokens(message || '')
            evalTokens = evalTokens || estimateTokens(fullResponse)
          }

          // Clear the periodic save interval
          if (saveInterval) {
            clearInterval(saveInterval)
            saveInterval = null
          }

          // Update assistant message with final content and token count
          const totalTokens = promptTokens + evalTokens
          const cost = calculateCost(totalTokens)

          if (assistantMessageId) {
            await prisma.message.update({
              where: { id: assistantMessageId },
              data: {
                content: fullResponse,
                tokens: evalTokens,
                status: 'completed', // Mark as done
              },
            })
          }

          // Update conversation title if first message
          if (conversation.messages.length === 0) {
            await prisma.conversation.update({
              where: { id: conversation.id },
              data: {
                title: message?.substring(0, 50) || 'Image Analysis',
                updatedAt: new Date(),
              },
            })
          }

          // Log usage and deduct credits
          await prisma.usageLog.create({
            data: {
              userId: user.id,
              model: externalModel, // Store external name in DB
              promptTokens,
              outputTokens: evalTokens,
              totalTokens,
              cost,
              endpoint: 'chat',
            },
          })

          await prisma.user.update({
            where: { id: user.id },
            data: { credits: { decrement: cost } },
          })

          // Send completion event
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                done: true,
                conversationId: conversation.id,
                messageId: savedUserMessage.id,
                tokens: totalTokens,
                cost,
              })}\n\n`
            )
          )

          controller.close()
        } catch (error) {
          // Clear interval on error
          if (saveInterval) {
            clearInterval(saveInterval)
          }
          console.error('Stream error:', error)

          // Keep status as 'generating' so background worker can pick up and retry
          // The worker will check for stale 'generating' messages and process them

          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: 'Stream failed' })}\n\n`)
          )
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
    console.error('Chat error:', error)
    return new Response(JSON.stringify({ error: 'Chat failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
