'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { X, Mic, MicOff, Loader2, Volume2, VolumeX } from 'lucide-react'
import { cn } from '@/lib/utils'

interface VoiceChatModalProps {
  isOpen: boolean
  onClose: () => void
  onSendMessage: (message: string) => void
  isProcessing: boolean
  aiResponse?: string
  userName?: string
}

type VoiceState = 'greeting' | 'listening' | 'processing' | 'speaking' | 'idle'

// Dynamic greetings - Clean English with Indian warmth
const getGreeting = (userName?: string): string => {
  const hour = new Date().getHours()
  const name = userName?.split(' ')[0] || ''
  const nameGreet = name ? ` ${name}` : ''

  const greetings = {
    morning: [
      `Good morning${nameGreet}! How can I help you today?`,
      `Hello${nameGreet}! Good morning. What would you like to do?`,
      `Morning${nameGreet}! I am ready to assist you.`,
      `Hi${nameGreet}! How may I help you this morning?`,
    ],
    afternoon: [
      `Good afternoon${nameGreet}! How can I assist you?`,
      `Hello${nameGreet}! What can I do for you?`,
      `Hi${nameGreet}! How may I help you today?`,
      `Good afternoon${nameGreet}! Tell me what you need.`,
    ],
    evening: [
      `Good evening${nameGreet}! How can I help you?`,
      `Hello${nameGreet}! What would you like to work on?`,
      `Hi${nameGreet}! How may I assist you this evening?`,
      `Good evening${nameGreet}! I am here to help.`,
    ],
    night: [
      `Hello${nameGreet}! Working late? How can I help?`,
      `Hi${nameGreet}! What can I do for you?`,
      `Hello${nameGreet}! I am ready whenever you are.`,
      `Hi${nameGreet}! How may I assist you?`,
    ]
  }

  let timeGreetings: string[]
  if (hour >= 5 && hour < 12) {
    timeGreetings = greetings.morning
  } else if (hour >= 12 && hour < 17) {
    timeGreetings = greetings.afternoon
  } else if (hour >= 17 && hour < 21) {
    timeGreetings = greetings.evening
  } else {
    timeGreetings = greetings.night
  }

  return timeGreetings[Math.floor(Math.random() * timeGreetings.length)]
}

// North Indian Hindi voice selection - prioritize Hindi for natural sound
const selectBestVoice = (voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null => {
  if (!voices.length) return null

  // Log available voices for debugging
  console.log('[Voice] Available voices:', voices.map(v => `${v.name} (${v.lang})`).join(', '))

  // Priority 1: Hindi voices (best for Hinglish/North Indian)
  const hindiVoices = voices.filter(v =>
    v.lang === 'hi-IN' ||
    v.lang === 'hi' ||
    v.name.toLowerCase().includes('hindi') ||
    v.name.includes('हिन्दी')
  )
  if (hindiVoices.length > 0) {
    console.log('[Voice] Using Hindi voice:', hindiVoices[0].name)
    return hindiVoices[0]
  }

  // Priority 2: Indian English voices
  const indianEnglishVoices = voices.filter(v =>
    v.lang === 'en-IN' ||
    v.name.toLowerCase().includes('india')
  )
  if (indianEnglishVoices.length > 0) {
    console.log('[Voice] Using Indian English voice:', indianEnglishVoices[0].name)
    return indianEnglishVoices[0]
  }

  // Priority 3: Specific Indian voice names
  const indianVoiceNames = [
    'Google हिन्दी',
    'Microsoft Swara',
    'Microsoft Heera',
    'Lekha',
    'Neerja',
    'Aditi',
    'Raveena',
  ]

  for (const name of indianVoiceNames) {
    const match = voices.find(v => v.name.includes(name))
    if (match) {
      console.log('[Voice] Using named Indian voice:', match.name)
      return match
    }
  }

  // Priority 4: Any voice that can handle Hindi text
  const fallback = voices.find(v => v.lang.startsWith('en')) || voices[0]
  console.log('[Voice] Using fallback voice:', fallback?.name)
  return fallback
}

export default function VoiceChatModal({
  isOpen,
  onClose,
  onSendMessage,
  isProcessing,
  aiResponse,
  userName
}: VoiceChatModalProps) {
  const [state, setState] = useState<VoiceState>('idle')
  const [isMuted, setIsMuted] = useState(false)
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null)
  const [currentText, setCurrentText] = useState('')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null)
  const silenceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const autoRestartRef = useRef<boolean>(true)
  const transcriptRef = useRef<string>('')
  const lastResponseRef = useRef<string>('')
  const hasGreetedRef = useRef<boolean>(false)

  // Load TTS voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

    const loadVoices = () => {
      const voices = speechSynthesis.getVoices()
      if (voices.length > 0) {
        setSelectedVoice(selectBestVoice(voices))
      }
    }

    loadVoices()
    speechSynthesis.onvoiceschanged = loadVoices
  }, [])

  // Audio element for cloud TTS
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Speak text with Cloud TTS (Hindi voice)
  const speak = useCallback(async (text: string, onComplete?: () => void) => {
    if (!text || isMuted || typeof window === 'undefined') {
      onComplete?.()
      return
    }

    // Stop any ongoing audio
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }

    const cleanText = text
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[<>]/g, '')
      .replace(/\n+/g, ' ')
      .trim()
      .slice(0, 200) // Limit for better TTS

    if (!cleanText) {
      onComplete?.()
      return
    }

    setCurrentText(cleanText.slice(0, 80) + (cleanText.length > 80 ? '...' : ''))
    setState('speaking')

    try {
      // Use cloud TTS API with auto language detection
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText }), // Auto-detect language
      })

      if (!response.ok) throw new Error('TTS failed')

      const audioBlob = await response.blob()
      const audioUrl = URL.createObjectURL(audioBlob)

      const audio = new Audio(audioUrl)
      audioRef.current = audio

      audio.onended = () => {
        setCurrentText('')
        URL.revokeObjectURL(audioUrl)
        onComplete?.()
      }

      audio.onerror = () => {
        setCurrentText('')
        URL.revokeObjectURL(audioUrl)
        // Fallback to browser TTS if cloud fails
        fallbackSpeak(cleanText, onComplete)
      }

      await audio.play()
    } catch (error) {
      console.error('Cloud TTS error:', error)
      // Fallback to browser TTS
      fallbackSpeak(cleanText, onComplete)
    }
  }, [isMuted])

  // Fallback browser TTS
  const fallbackSpeak = useCallback((text: string, onComplete?: () => void) => {
    if (!('speechSynthesis' in window)) {
      onComplete?.()
      return
    }

    speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    if (selectedVoice) utterance.voice = selectedVoice
    utterance.rate = 0.85
    utterance.pitch = 1.0

    utterance.onend = () => {
      setCurrentText('')
      onComplete?.()
    }
    utterance.onerror = () => {
      setCurrentText('')
      onComplete?.()
    }

    speechSynthesis.speak(utterance)
  }, [selectedVoice])

  // Start listening
  const startListening = useCallback(async () => {
    if (typeof window === 'undefined') return

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognitionAPI) return

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true })

      const recognition = new SpeechRecognitionAPI()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = 'en-US'

      recognition.onstart = () => {
        setState('listening')
        transcriptRef.current = ''
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        let finalTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript
          }
        }

        if (finalTranscript) {
          transcriptRef.current += (transcriptRef.current ? ' ' : '') + finalTranscript
        }

        // Reset silence timeout
        if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current)

        // Auto-send after 1.5 seconds of silence
        silenceTimeoutRef.current = setTimeout(() => {
          if (transcriptRef.current.trim()) {
            recognition.stop()
          }
        }, 1500)
      }

      recognition.onend = () => {
        const message = transcriptRef.current.trim()

        if (message && autoRestartRef.current) {
          setState('processing')
          onSendMessage(message)
          transcriptRef.current = ''
        } else if (autoRestartRef.current && isOpen) {
          // Restart listening if no message
          setTimeout(() => {
            if (autoRestartRef.current) startListening()
          }, 300)
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onerror = (event: any) => {
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          if (autoRestartRef.current && isOpen) {
            setTimeout(() => startListening(), 500)
          }
        }
      }

      recognitionRef.current = recognition
      recognition.start()
    } catch (err) {
      console.error('Microphone error:', err)
    }
  }, [onSendMessage, isOpen])

  // Stop everything
  const stopAll = useCallback(() => {
    autoRestartRef.current = false
    speechSynthesis?.cancel()
    // Stop cloud TTS audio
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current)
    }
    setState('idle')
  }, [])

  // Handle AI response - speak it and continue
  useEffect(() => {
    if (aiResponse && aiResponse !== lastResponseRef.current && !isProcessing) {
      lastResponseRef.current = aiResponse
      speak(aiResponse, () => {
        // After speaking, restart listening
        if (autoRestartRef.current && isOpen) {
          setTimeout(() => startListening(), 500)
        }
      })
    }
  }, [aiResponse, isProcessing, speak, startListening, isOpen])

  // Handle processing state
  useEffect(() => {
    if (isProcessing) {
      setState('processing')
    }
  }, [isProcessing])

  // Initialize on open
  useEffect(() => {
    if (isOpen && !hasGreetedRef.current) {
      hasGreetedRef.current = true
      autoRestartRef.current = true
      transcriptRef.current = ''
      lastResponseRef.current = ''

      // Speak greeting then start listening
      setState('greeting')
      const greeting = getGreeting(userName)
      speak(greeting, () => {
        if (autoRestartRef.current) {
          startListening()
        }
      })
    }

    if (!isOpen) {
      hasGreetedRef.current = false
      stopAll()
    }

    return () => {
      if (!isOpen) {
        autoRestartRef.current = false
        speechSynthesis?.cancel()
        if (recognitionRef.current) recognitionRef.current.stop()
      }
    }
  }, [isOpen, userName, speak, startListening, stopAll])

  const handleClose = () => {
    stopAll()
    onClose()
  }

  const toggleMute = () => {
    if (!isMuted) {
      speechSynthesis?.cancel()
      // Stop cloud TTS audio
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
    setIsMuted(!isMuted)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Top controls */}
      <div className="absolute top-4 left-4 right-4 flex justify-between z-10">
        <button
          onClick={toggleMute}
          className={cn(
            'p-3 rounded-full transition-all',
            isMuted ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/60 hover:text-white hover:bg-white/20'
          )}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <button
          onClick={handleClose}
          className="p-3 text-white/60 hover:text-white hover:bg-white/10 rounded-full transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Main content - centered visualization */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {/* Animated visualization */}
        <div className="relative mb-12">
          {/* Outer glow rings */}
          {(state === 'listening' || state === 'speaking' || state === 'greeting') && (
            <>
              <div className={cn(
                'absolute -inset-8 rounded-full animate-pulse',
                state === 'listening' && 'bg-red-500/20',
                (state === 'speaking' || state === 'greeting') && 'bg-emerald-500/20'
              )} />
              <div className={cn(
                'absolute -inset-16 rounded-full animate-pulse opacity-50',
                state === 'listening' && 'bg-red-500/10',
                (state === 'speaking' || state === 'greeting') && 'bg-emerald-500/10'
              )} style={{ animationDelay: '0.5s' }} />
            </>
          )}

          {/* Main orb */}
          <div
            className={cn(
              'relative w-40 h-40 rounded-full flex items-center justify-center transition-all duration-700',
              state === 'greeting' && 'bg-gradient-to-br from-blue-500 to-cyan-500 shadow-[0_0_80px_rgba(6,182,212,0.5)]',
              state === 'listening' && 'bg-gradient-to-br from-red-500 to-rose-600 shadow-[0_0_80px_rgba(239,68,68,0.5)] animate-pulse',
              state === 'processing' && 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-[0_0_80px_rgba(245,158,11,0.5)]',
              state === 'speaking' && 'bg-gradient-to-br from-emerald-500 to-green-600 shadow-[0_0_80px_rgba(16,185,129,0.5)]',
              state === 'idle' && 'bg-gradient-to-br from-slate-600 to-slate-700'
            )}
          >
            {state === 'greeting' && <Volume2 className="w-16 h-16 text-white animate-pulse" />}
            {state === 'listening' && <Mic className="w-16 h-16 text-white" />}
            {state === 'processing' && <Loader2 className="w-16 h-16 text-white animate-spin" />}
            {state === 'speaking' && <Volume2 className="w-16 h-16 text-white" />}
            {state === 'idle' && <MicOff className="w-16 h-16 text-white/60" />}

            {/* Pulse effect for listening */}
            {state === 'listening' && (
              <div className="absolute inset-0 rounded-full bg-red-400/50 animate-ping" />
            )}
          </div>
        </div>

        {/* Voice waveform bars */}
        {(state === 'listening' || state === 'speaking' || state === 'greeting') && (
          <div className="flex items-center justify-center gap-1.5 mb-8 h-16">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className={cn(
                  'w-1.5 rounded-full transition-all',
                  state === 'listening' && 'bg-red-400',
                  (state === 'speaking' || state === 'greeting') && 'bg-emerald-400'
                )}
                style={{
                  height: `${16 + Math.sin(Date.now() / 200 + i) * 20}px`,
                  animation: 'voiceWave 0.6s ease-in-out infinite',
                  animationDelay: `${i * 0.08}s`
                }}
              />
            ))}
          </div>
        )}

        {/* Status text */}
        <p className={cn(
          'text-2xl font-medium mb-4 transition-colors',
          state === 'greeting' && 'text-cyan-400',
          state === 'listening' && 'text-red-400',
          state === 'processing' && 'text-amber-400',
          state === 'speaking' && 'text-emerald-400',
          state === 'idle' && 'text-slate-400'
        )}>
          {state === 'greeting' && 'Hello!'}
          {state === 'listening' && 'Listening...'}
          {state === 'processing' && 'Thinking...'}
          {state === 'speaking' && 'Speaking...'}
          {state === 'idle' && 'Tap to start'}
        </p>

        {/* Currently speaking text preview */}
        {currentText && state === 'speaking' && (
          <div className="max-w-md mx-auto px-6 py-3 bg-white/5 rounded-2xl border border-white/10">
            <p className="text-white/80 text-center text-sm italic">
              "{currentText}"
            </p>
          </div>
        )}

        {/* Manual start button */}
        {state === 'idle' && (
          <button
            onClick={() => {
              autoRestartRef.current = true
              hasGreetedRef.current = true
              const greeting = getGreeting(userName)
              setState('greeting')
              speak(greeting, () => startListening())
            }}
            className="mt-8 px-10 py-4 bg-white text-slate-900 rounded-full font-semibold text-lg hover:bg-slate-100 transition-all hover:scale-105"
          >
            Start Conversation
          </button>
        )}
      </div>

      {/* Bottom hint */}
      <div className="p-8 text-center">
        <p className="text-slate-500 text-sm">
          {state === 'listening' && 'Speak naturally. I\'ll respond when you pause.'}
          {state === 'processing' && 'Processing your request...'}
          {state === 'speaking' && 'Listen to the response. Tap mute to skip.'}
          {state === 'greeting' && 'Getting ready...'}
          {state === 'idle' && 'Tap the button to begin voice conversation'}
        </p>
        <p className="text-slate-600 text-xs mt-2">
          Your conversation appears in the chat behind
        </p>
      </div>
    </div>
  )
}
