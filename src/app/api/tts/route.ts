import { NextRequest, NextResponse } from 'next/server'
import { exec } from 'child_process'
import { promisify } from 'util'
import { readFile, unlink } from 'fs/promises'
import { randomUUID } from 'crypto'
import path from 'path'
import os from 'os'

const execAsync = promisify(exec)

// Use Python edge-tts for natural Microsoft Neural voices
// Voices: en-IN-NeerjaNeural (Indian English), hi-IN-SwaraNeural (Hindi)

export async function POST(request: NextRequest) {
  const tempFile = path.join(os.tmpdir(), `tts_${randomUUID()}.mp3`)

  try {
    const { text, lang } = await request.json()

    if (!text || text.length > 1000) {
      return NextResponse.json(
        { error: 'Text required (max 1000 chars)' },
        { status: 400 }
      )
    }

    // Clean text for shell safety
    const cleanText = text
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[<>"'`$\\]/g, '')
      .replace(/\n+/g, '. ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 400)

    if (!cleanText) {
      return NextResponse.json({ error: 'No speakable text' }, { status: 400 })
    }

    // Escape for shell
    const escapedText = cleanText.replace(/'/g, "'\\''")

    // Build command
    const scriptPath = '/opt/fomoa-ai/scripts/tts.py'
    const langArg = lang ? ` '${lang}'` : ''
    const cmd = `python3 '${scriptPath}' '${escapedText}' '${tempFile}'${langArg}`

    console.log(`[TTS] Generating: ${cleanText.slice(0, 50)}...`)

    // Execute TTS script
    await execAsync(cmd, { timeout: 30000 })

    // Read generated audio
    const audioBuffer = await readFile(tempFile)

    // Clean up temp file
    unlink(tempFile).catch(() => {})

    console.log(`[TTS] Generated ${audioBuffer.length} bytes`)

    return new NextResponse(audioBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch (error) {
    console.error('[TTS] Error:', error)

    // Clean up temp file on error
    unlink(tempFile).catch(() => {})

    // Fallback to Google TTS
    try {
      const { text } = await request.json().catch(() => ({ text: '' }))
      if (text) {
        const cleanText = text
          .replace(/```[\s\S]*?```/g, '')
          .replace(/[<>"'`$\\]/g, '')
          .trim()
          .slice(0, 200)

        const encodedText = encodeURIComponent(cleanText)
        const googleUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=en&client=tw-ob&q=${encodedText}`

        const response = await fetch(googleUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0',
            'Referer': 'https://translate.google.com/',
          },
        })

        if (response.ok) {
          const audioBuffer = await response.arrayBuffer()
          return new NextResponse(audioBuffer, {
            headers: { 'Content-Type': 'audio/mpeg' },
          })
        }
      }
    } catch {}

    return NextResponse.json({ error: 'TTS failed' }, { status: 500 })
  }
}
