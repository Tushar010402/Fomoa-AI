import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { generatePresentation, parseAIResponse, getSystemPrompt } from '@/lib/ppt-generator'
import { prisma } from '@/lib/db'

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_DEFAULT_MODEL || 'fomoa2.0:latest'
const MAX_RETRIES = 3
const RETRY_DELAY = 1000

// Sleep helper
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Helper to perform web search for real data
async function searchWebForData(topic: string, sector?: string): Promise<string | null> {
  try {
    const searchQuery = sector
      ? `${topic} ${sector} statistics data facts 2024 2025`
      : `${topic} statistics data facts 2024 2025`

    // Use the AI to search for relevant data
    const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          {
            role: 'system',
            content: `You are a research assistant. Find real, factual data about the given topic.
Return ONLY factual information including:
- Real statistics and percentages
- Actual company names and products
- Recent market data and trends
- Industry benchmarks

Format as bullet points. Be specific and accurate. Maximum 500 words.`
          },
          {
            role: 'user',
            content: `Research real data about: "${topic}"${sector ? ` in ${sector}` : ''}`
          }
        ],
        stream: false,
        options: { temperature: 0.3, num_predict: 800 }
      }),
    })

    if (response.ok) {
      const data = await response.json()
      return data.message?.content || null
    }
    return null
  } catch (error) {
    console.error('[PPT] Web search error:', error)
    return null
  }
}

// Generate presentation content with retry logic
async function generatePresentationContent(
  prompt: string,
  systemPrompt: string,
  retryCount = 0
): Promise<{ content: string; parsed: any } | null> {
  try {
    console.log(`[PPT] Generation attempt ${retryCount + 1}/${MAX_RETRIES}`)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 120000) // 2 minutes

    const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        stream: false,
        options: {
          temperature: 0.5,
          num_predict: 3000,
        }
      }),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      throw new Error(`AI request failed: ${response.status}`)
    }

    const aiResponse = await response.json()
    const content = aiResponse.message?.content || ''

    if (!content || content.length < 50) {
      throw new Error('AI response too short')
    }

    console.log(`[PPT] Raw response length: ${content.length}`)

    // Try to parse the response
    const parsed = parseAIResponse(content)

    if (!parsed || !parsed.slides || parsed.slides.length === 0) {
      throw new Error('Failed to parse presentation content')
    }

    console.log(`[PPT] Successfully parsed ${parsed.slides.length} slides`)
    return { content, parsed }

  } catch (error: any) {
    console.error(`[PPT] Generation attempt ${retryCount + 1} failed:`, error.message)

    if (retryCount < MAX_RETRIES - 1) {
      // Exponential backoff
      const delay = RETRY_DELAY * Math.pow(2, retryCount)
      console.log(`[PPT] Retrying in ${delay}ms...`)
      await sleep(delay)
      return generatePresentationContent(prompt, systemPrompt, retryCount + 1)
    }

    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      topic,
      slideCount = 5,
      style = 'professional',
      sector,
      audience,
      purpose,
      templateId,
      saveToHistory = true
    } = body

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 })
    }

    if (slideCount < 3 || slideCount > 20) {
      return NextResponse.json({ error: 'Slide count must be between 3 and 20' }, { status: 400 })
    }

    console.log(`[PPT] Starting generation for topic: ${topic}, slides: ${slideCount}`)

    // Search for real data before generating (with timeout)
    let webData: string | null = null
    try {
      const webDataPromise = searchWebForData(topic, sector)
      webData = await Promise.race([
        webDataPromise,
        sleep(15000).then(() => null) // 15 second timeout for research
      ])
    } catch {
      console.log('[PPT] Web search skipped')
    }

    // Generate slide content using AI with sector-specific prompt
    const systemPrompt = getSystemPrompt(style, sector, webData || undefined, audience, purpose)

    const prompt = `Create exactly ${slideCount} slides about: "${topic}"

Use these layout types for variety:
- title (first slide)
- agenda (if 5+ slides)
- content (bullet points)
- stats (big numbers)
- chart-bar or chart-pie (data visualization)
- process or timeline (show steps)
- conclusion (last slide)

Output ONLY valid JSON with "title" and "slides" array.`

    // Use retry logic for generation
    const result = await generatePresentationContent(prompt, systemPrompt)

    if (!result) {
      console.error('[PPT] All generation attempts failed')
      return NextResponse.json(
        { error: 'Failed to generate presentation content after multiple attempts' },
        { status: 500 }
      )
    }

    const presentationData = result.parsed

    // Generate PowerPoint file with sector and template
    console.log('[PPT] Generating PowerPoint file...')
    const pptBuffer = await generatePresentation({
      ...presentationData,
      style: style,
      sector: sector,
      templateId: templateId,
      author: user.name || user.email,
    })

    // Save to database if requested
    if (saveToHistory) {
      try {
        await prisma.presentation.create({
          data: {
            userId: user.id,
            title: presentationData.title,
            topic: topic,
            sector: sector || 'general',
            templateId: templateId,
            style: style,
            slideCount: presentationData.slides.length,
            content: JSON.stringify(presentationData),
            status: 'completed',
          }
        })
        console.log('[PPT] Saved to history')
      } catch (dbError) {
        console.error('[PPT] Failed to save to history:', dbError)
        // Don't fail the request, just log the error
      }
    }

    // Return as downloadable file
    const filename = `${topic.replace(/[^a-z0-9]/gi, '_').substring(0, 50)}_presentation.pptx`
    console.log(`[PPT] Generation complete: ${filename}, ${pptBuffer.length} bytes`)

    return new NextResponse(new Uint8Array(pptBuffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': pptBuffer.length.toString(),
      },
    })
  } catch (error: any) {
    console.error('[PPT] Generation error:', error.message || error)
    return NextResponse.json(
      { error: 'Failed to generate presentation' },
      { status: 500 }
    )
  }
}

// Get presentation preview (JSON content only)
export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      topic,
      slideCount = 5,
      style = 'professional',
      sector,
      audience,
      purpose,
      templateId
    } = body

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 })
    }

    console.log(`[PPT Preview] Starting for topic: ${topic}`)

    // Search for real data with timeout
    let webData: string | null = null
    try {
      const webDataPromise = searchWebForData(topic, sector)
      webData = await Promise.race([
        webDataPromise,
        sleep(15000).then(() => null)
      ])
    } catch {
      console.log('[PPT Preview] Web search skipped')
    }

    // Use sector-specific system prompt
    const systemPrompt = getSystemPrompt(style, sector, webData || undefined, audience, purpose)

    const prompt = `Create exactly ${slideCount} slides about: "${topic}"

Use these layout types for variety:
- title (first slide)
- agenda (if 5+ slides)
- content (bullet points)
- stats (big numbers)
- chart-bar or chart-pie (data visualization)
- process or timeline (show steps)
- conclusion (last slide)

Output ONLY valid JSON with "title" and "slides" array.`

    // Use retry logic
    const result = await generatePresentationContent(prompt, systemPrompt)

    if (!result) {
      console.error('[PPT Preview] All attempts failed')
      return NextResponse.json(
        { error: 'Failed to generate preview after multiple attempts' },
        { status: 500 }
      )
    }

    console.log(`[PPT Preview] Success: ${result.parsed.slides.length} slides`)

    return NextResponse.json({
      preview: {
        ...result.parsed,
        style,
        sector,
        templateId
      }
    })
  } catch (error: any) {
    console.error('[PPT Preview] Error:', error.message || error)
    return NextResponse.json({ error: 'Failed to generate preview' }, { status: 500 })
  }
}
