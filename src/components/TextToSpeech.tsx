'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Volume2, VolumeX, Pause, Play } from 'lucide-react'

interface TextToSpeechProps {
  text: string
  autoPlay?: boolean
  onStart?: () => void
  onEnd?: () => void
  className?: string
}

// Premium female voice preferences (ordered by quality)
const PREMIUM_FEMALE_VOICES = [
  // Google voices (highest quality)
  'Google UK English Female',
  'Google US English Female',
  'Google UK English Female',
  // Microsoft voices
  'Microsoft Zira',
  'Microsoft Zira Desktop',
  'Microsoft Zira - English (United States)',
  'Zira',
  // macOS voices
  'Samantha',
  'Karen',
  'Moira',
  'Tessa',
  'Fiona',
  // Other quality voices
  'Victoria',
  'Allison',
  'Ava',
  'Susan',
  'Alice',
]

// Find the best female voice from available voices
function selectBestVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null

  // First try to find a premium voice by exact name match
  for (const preferredName of PREMIUM_FEMALE_VOICES) {
    const match = voices.find(v =>
      v.name.toLowerCase().includes(preferredName.toLowerCase())
    )
    if (match) return match
  }

  // Look for any voice with "female" in the name
  const femaleVoice = voices.find(v =>
    v.name.toLowerCase().includes('female')
  )
  if (femaleVoice) return femaleVoice

  // Look for common female voice name patterns
  const femalePatterns = ['zira', 'samantha', 'karen', 'victoria', 'susan', 'alice', 'ava', 'emma', 'jenny', 'aria']
  for (const pattern of femalePatterns) {
    const match = voices.find(v => v.name.toLowerCase().includes(pattern))
    if (match) return match
  }

  // Prefer English voices
  const englishVoice = voices.find(v =>
    v.lang.startsWith('en') && !v.name.toLowerCase().includes('male')
  )
  if (englishVoice) return englishVoice

  // Default to first English voice or any voice
  return voices.find(v => v.lang.startsWith('en')) || voices[0]
}

export default function TextToSpeech({
  text,
  autoPlay = false,
  onStart,
  onEnd,
  className = ''
}: TextToSpeechProps) {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null)
  const [voicesLoaded, setVoicesLoaded] = useState(false)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const supported = 'speechSynthesis' in window
    setIsSupported(supported)

    if (supported) {
      const loadVoices = () => {
        const availableVoices = speechSynthesis.getVoices()
        if (availableVoices.length > 0) {
          const bestVoice = selectBestVoice(availableVoices)
          setSelectedVoice(bestVoice)
          setVoicesLoaded(true)
        }
      }

      // Load voices immediately if available
      loadVoices()

      // Also listen for voice changes (Chrome loads voices async)
      speechSynthesis.onvoiceschanged = loadVoices

      // Fallback timeout for browsers that don't fire onvoiceschanged
      const timeout = setTimeout(loadVoices, 100)

      return () => {
        clearTimeout(timeout)
        speechSynthesis.cancel()
      }
    }
  }, [])

  // Auto-play effect
  useEffect(() => {
    if (autoPlay && text && isSupported && voicesLoaded && !isSpeaking) {
      speak()
    }
  }, [text, autoPlay, isSupported, voicesLoaded])

  const speak = useCallback(() => {
    if (!isSupported || !text) return

    // Cancel any ongoing speech
    speechSynthesis.cancel()

    // Clean text for better speech (remove markdown, code blocks, etc.)
    const cleanText = text
      .replace(/```[\s\S]*?```/g, ' code block ') // Replace code blocks
      .replace(/`([^`]+)`/g, '$1') // Remove inline code marks
      .replace(/\*\*([^*]+)\*\*/g, '$1') // Remove bold marks
      .replace(/\*([^*]+)\*/g, '$1') // Remove italic marks
      .replace(/#{1,6}\s/g, '') // Remove heading marks
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Replace links with text
      .replace(/[<>]/g, '') // Remove angle brackets
      .replace(/\n+/g, '. ') // Replace newlines with pauses
      .trim()

    const utterance = new SpeechSynthesisUtterance(cleanText)

    if (selectedVoice) {
      utterance.voice = selectedVoice
    }

    // Optimized settings for natural, pleasant female voice
    utterance.rate = 0.95 // Slightly slower for clarity
    utterance.pitch = 1.1 // Slightly higher for friendlier tone
    utterance.volume = 1.0

    utterance.onstart = () => {
      setIsSpeaking(true)
      setIsPaused(false)
      onStart?.()
    }

    utterance.onend = () => {
      setIsSpeaking(false)
      setIsPaused(false)
      onEnd?.()
    }

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error)
      setIsSpeaking(false)
      setIsPaused(false)
    }

    utteranceRef.current = utterance
    speechSynthesis.speak(utterance)
  }, [text, isSupported, selectedVoice, onStart, onEnd])

  const stop = useCallback(() => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel()
      setIsSpeaking(false)
      setIsPaused(false)
    }
  }, [])

  const togglePause = useCallback(() => {
    if (!isSpeaking) return

    if (isPaused) {
      speechSynthesis.resume()
      setIsPaused(false)
    } else {
      speechSynthesis.pause()
      setIsPaused(true)
    }
  }, [isSpeaking, isPaused])

  if (!isSupported) {
    return null
  }

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {/* Play/Stop button */}
      <button
        type="button"
        onClick={isSpeaking ? stop : speak}
        className={`
          p-2 rounded-xl transition-all duration-300 min-h-[36px] min-w-[36px] flex items-center justify-center
          ${isSpeaking
            ? 'bg-primary-500/20 text-primary-400 shadow-glow-sm'
            : 'bg-royal-100 text-slate-500 hover:bg-royal-200 hover:text-white border border-royal-200'
          }
        `}
        title={isSpeaking ? 'Stop speaking' : 'Listen'}
      >
        {isSpeaking ? (
          <VolumeX className="w-4 h-4" />
        ) : (
          <Volume2 className="w-4 h-4" />
        )}
      </button>

      {/* Pause/Resume button (only when speaking) */}
      {isSpeaking && (
        <button
          type="button"
          onClick={togglePause}
          className="p-2 rounded-xl bg-royal-100 text-slate-500 hover:bg-royal-200 hover:text-white transition-all duration-300 min-h-[36px] min-w-[36px] flex items-center justify-center border border-royal-200"
          title={isPaused ? 'Resume' : 'Pause'}
        >
          {isPaused ? (
            <Play className="w-4 h-4" />
          ) : (
            <Pause className="w-4 h-4" />
          )}
        </button>
      )}
    </div>
  )
}

// Hook for voice functionality
export function useTextToSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const supported = 'speechSynthesis' in window
    setIsSupported(supported)

    if (supported) {
      const loadVoices = () => {
        const voices = speechSynthesis.getVoices()
        if (voices.length > 0) {
          setSelectedVoice(selectBestVoice(voices))
        }
      }

      loadVoices()
      speechSynthesis.onvoiceschanged = loadVoices
    }
  }, [])

  const speak = useCallback((text: string) => {
    if (!isSupported || !text) return

    speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)

    if (selectedVoice) {
      utterance.voice = selectedVoice
    }

    utterance.rate = 0.95
    utterance.pitch = 1.1
    utterance.volume = 1.0

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    speechSynthesis.speak(utterance)
  }, [isSupported, selectedVoice])

  const stop = useCallback(() => {
    speechSynthesis.cancel()
    setIsSpeaking(false)
  }, [])

  return { speak, stop, isSpeaking, isSupported }
}
