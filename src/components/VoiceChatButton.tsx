'use client'

import { useState, useRef, useCallback, useEffect, forwardRef, useImperativeHandle } from 'react'
import { Mic, MicOff, Loader2, Volume2 } from 'lucide-react'
import { cn } from '@/lib/utils'

// Use any for speech recognition to avoid type conflicts with VoiceInput.tsx
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SpeechRecognitionInstance = any

// Premium female voice preferences
const PREMIUM_FEMALE_VOICES = [
  'Google UK English Female',
  'Google US English Female',
  'Microsoft Zira',
  'Samantha',
  'Karen',
]

function selectBestVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null

  for (const preferredName of PREMIUM_FEMALE_VOICES) {
    const match = voices.find(v => v.name.toLowerCase().includes(preferredName.toLowerCase()))
    if (match) return match
  }

  const femaleVoice = voices.find(v => v.name.toLowerCase().includes('female'))
  if (femaleVoice) return femaleVoice

  return voices.find(v => v.lang.startsWith('en')) || voices[0]
}

// Clean text for TTS
function cleanTextForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' code block ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/#{1,6}\s/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[<>]/g, '')
    .replace(/\n+/g, ' ')
    .trim()
}

// Extract complete sentences from buffer
function extractCompleteSentences(buffer: string): { sentences: string[], remaining: string } {
  // Match sentence endings followed by space or end of string
  const sentencePattern = /([^.!?]*[.!?]+)\s*/g
  const sentences: string[] = []
  let lastIndex = 0
  let match

  while ((match = sentencePattern.exec(buffer)) !== null) {
    const sentence = match[1].trim()
    if (sentence) {
      sentences.push(sentence)
    }
    lastIndex = sentencePattern.lastIndex
  }

  const remaining = buffer.slice(lastIndex)
  return { sentences, remaining }
}

type VoiceChatState = 'idle' | 'listening' | 'processing' | 'speaking'

interface VoiceChatButtonProps {
  onSendMessage: (message: string) => void
  isProcessing?: boolean
  lastResponse?: string  // Fallback for non-streaming
  onStateChange?: (state: VoiceChatState) => void
  disabled?: boolean
  className?: string
  autoContinue?: boolean  // Auto-restart listening after speaking
}

// Expose methods to parent via ref
export interface VoiceChatButtonRef {
  queueToken: (token: string) => void
  finishStreaming: () => void
  stopAll: () => void
}

const VoiceChatButton = forwardRef<VoiceChatButtonRef, VoiceChatButtonProps>(({
  onSendMessage,
  isProcessing = false,
  lastResponse,
  onStateChange,
  disabled = false,
  className = '',
  autoContinue = true
}, ref) => {
  const [state, setState] = useState<VoiceChatState>('idle')
  const [isSupported, setIsSupported] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null)

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const silenceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingMessageRef = useRef<string>('')

  // Streaming TTS state
  const tokenBufferRef = useRef<string>('')
  const ttsQueueRef = useRef<string[]>([])
  const isSpeakingRef = useRef<boolean>(false)
  const isStreamingRef = useRef<boolean>(false)
  const autoContinueRef = useRef<boolean>(autoContinue)

  // Keep autoContinue ref updated
  useEffect(() => {
    autoContinueRef.current = autoContinue
  }, [autoContinue])

  // Update state and notify parent
  const updateState = useCallback((newState: VoiceChatState) => {
    setState(newState)
    onStateChange?.(newState)
  }, [onStateChange])

  // Initialize
  useEffect(() => {
    if (typeof window === 'undefined') return

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition
    const hasTTS = 'speechSynthesis' in window
    setIsSupported(!!SpeechRecognitionAPI && hasTTS)

    // Load TTS voices
    if (hasTTS) {
      const loadVoices = () => {
        const voices = speechSynthesis.getVoices()
        if (voices.length > 0) {
          setSelectedVoice(selectBestVoice(voices))
        }
      }
      loadVoices()
      speechSynthesis.onvoiceschanged = loadVoices
    }

    return () => {
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current)
      }
      speechSynthesis?.cancel()
    }
  }, [])

  // Watch for processing state changes
  useEffect(() => {
    if (isProcessing && state === 'idle') {
      updateState('processing')
      isStreamingRef.current = true
    }
  }, [isProcessing, state, updateState])

  // Fallback: Auto-speak response when it arrives (for non-streaming mode)
  useEffect(() => {
    if (lastResponse && state === 'processing' && !isProcessing && !isStreamingRef.current) {
      speakText(lastResponse)
    }
  }, [lastResponse, state, isProcessing])

  // Speak a single piece of text
  const speakText = useCallback((text: string, onComplete?: () => void) => {
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onComplete?.()
      return
    }

    const cleanText = cleanTextForSpeech(text)
    if (!cleanText) {
      onComplete?.()
      return
    }

    const utterance = new SpeechSynthesisUtterance(cleanText)

    if (selectedVoice) {
      utterance.voice = selectedVoice
    }

    utterance.rate = 1.0  // Slightly faster for streaming
    utterance.pitch = 1.05
    utterance.volume = 1.0

    utterance.onstart = () => {
      isSpeakingRef.current = true
      updateState('speaking')
    }

    utterance.onend = () => {
      isSpeakingRef.current = false
      onComplete?.()
    }

    utterance.onerror = () => {
      isSpeakingRef.current = false
      onComplete?.()
    }

    speechSynthesis.speak(utterance)
  }, [selectedVoice, updateState])

  // Process TTS queue
  const processQueue = useCallback(() => {
    // If already speaking, wait
    if (isSpeakingRef.current) return

    // Get next item from queue
    if (ttsQueueRef.current.length > 0) {
      const nextSentence = ttsQueueRef.current.shift()!
      speakText(nextSentence, () => {
        // After speaking, process next in queue
        processQueue()
      })
      return
    }

    // Queue empty - check if streaming is done
    if (!isStreamingRef.current) {
      // Speak any remaining buffer
      const remaining = tokenBufferRef.current.trim()
      if (remaining) {
        tokenBufferRef.current = ''
        speakText(remaining, () => {
          finishConversationTurn()
        })
      } else {
        finishConversationTurn()
      }
    }
  }, [speakText])

  // Finish conversation turn - auto-continue or go idle
  const finishConversationTurn = useCallback(() => {
    isSpeakingRef.current = false

    if (autoContinueRef.current) {
      // Small delay then restart listening
      updateState('idle')
      setTimeout(() => {
        startListeningInternal()
      }, 400)
    } else {
      updateState('idle')
    }
  }, [updateState])

  // Queue a token from streaming response
  const queueToken = useCallback((token: string) => {
    tokenBufferRef.current += token

    // Check for complete sentences
    const { sentences, remaining } = extractCompleteSentences(tokenBufferRef.current)
    tokenBufferRef.current = remaining

    if (sentences.length > 0) {
      ttsQueueRef.current.push(...sentences)

      // Start processing if not already
      if (!isSpeakingRef.current) {
        processQueue()
      }
    }
  }, [processQueue])

  // Signal that streaming is complete
  const finishStreaming = useCallback(() => {
    isStreamingRef.current = false

    // If not currently speaking, process any remaining buffer
    if (!isSpeakingRef.current) {
      processQueue()
    }
  }, [processQueue])

  // Stop everything
  const stopAll = useCallback(() => {
    speechSynthesis?.cancel()
    ttsQueueRef.current = []
    tokenBufferRef.current = ''
    isStreamingRef.current = false
    isSpeakingRef.current = false
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    updateState('idle')
  }, [updateState])

  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    queueToken,
    finishStreaming,
    stopAll
  }), [queueToken, finishStreaming, stopAll])

  // Internal start listening (doesn't check state)
  const startListeningInternal = useCallback(async () => {
    if (disabled) return

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognitionAPI) return

    // Cancel any ongoing speech
    speechSynthesis?.cancel()
    ttsQueueRef.current = []
    tokenBufferRef.current = ''

    const recognition = new SpeechRecognitionAPI()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      updateState('listening')
      setTranscript('')
      setInterimTranscript('')
      pendingMessageRef.current = ''
    }

    recognition.onend = () => {
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current)
        silenceTimeoutRef.current = null
      }

      const finalMessage = pendingMessageRef.current.trim()

      if (finalMessage) {
        updateState('processing')
        isStreamingRef.current = true
        onSendMessage(finalMessage)
      } else {
        updateState('idle')
      }

      setTranscript('')
      setInterimTranscript('')
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let interim = ''
      let final = ''

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          final += result[0].transcript
        } else {
          interim += result[0].transcript
        }
      }

      if (final) {
        pendingMessageRef.current += final
        setTranscript(pendingMessageRef.current)
      }
      setInterimTranscript(interim)

      // Reset silence timeout
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current)
      }

      // Auto-stop after 2 seconds of silence (faster for better UX)
      silenceTimeoutRef.current = setTimeout(() => {
        if (recognitionRef.current) {
          recognitionRef.current.stop()
        }
      }, 2000)
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error)
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        updateState('idle')
      }
    }

    recognitionRef.current = recognition

    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true })
      recognition.start()
    } catch (err) {
      console.error('Microphone permission error:', err)
      updateState('idle')
    }
  }, [disabled, onSendMessage, updateState])

  const startListening = useCallback(async () => {
    if (state !== 'idle') return
    startListeningInternal()
  }, [state, startListeningInternal])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
  }, [])

  const stopSpeaking = useCallback(() => {
    speechSynthesis?.cancel()
    ttsQueueRef.current = []
    tokenBufferRef.current = ''
    isSpeakingRef.current = false
    isStreamingRef.current = false
    updateState('idle')
  }, [updateState])

  const handleClick = useCallback(() => {
    switch (state) {
      case 'idle':
        startListening()
        break
      case 'listening':
        stopListening()
        break
      case 'speaking':
        stopSpeaking()
        break
      // processing: do nothing
    }
  }, [state, startListening, stopListening, stopSpeaking])

  if (!isSupported) {
    return null
  }

  const displayText = interimTranscript || transcript

  return (
    <div className={cn('flex flex-col items-center', className)}>
      {/* Main Button */}
      <button
        onClick={handleClick}
        disabled={disabled || state === 'processing'}
        className={cn(
          'relative p-6 rounded-full transition-all duration-300 transform',
          state === 'idle' && 'bg-gradient-to-br from-primary-500 to-primary-600 text-white hover:scale-105 shadow-lg hover:shadow-glow-cyan',
          state === 'listening' && 'bg-red-500 text-white scale-110 shadow-xl shadow-red-500/50',
          state === 'processing' && 'bg-amber-500 text-white animate-pulse',
          state === 'speaking' && 'bg-emerald-500 text-white',
          (disabled || state === 'processing') && 'opacity-70 cursor-not-allowed'
        )}
      >
        {state === 'idle' && <Mic className="w-8 h-8" />}
        {state === 'listening' && <MicOff className="w-8 h-8" />}
        {state === 'processing' && <Loader2 className="w-8 h-8 animate-spin" />}
        {state === 'speaking' && <Volume2 className="w-8 h-8" />}

        {/* Pulse rings for listening */}
        {state === 'listening' && (
          <>
            <span className="absolute inset-0 rounded-full animate-ping bg-red-400 opacity-40" />
            <span className="absolute inset-0 rounded-full animate-pulse bg-red-400 opacity-20" style={{ animationDelay: '0.5s' }} />
          </>
        )}
      </button>

      {/* Transcript Display */}
      {(state === 'listening' || (state === 'processing' && displayText)) && displayText && (
        <div className="mt-4 px-4 py-3 bg-slate-800/90 backdrop-blur-sm text-white text-sm rounded-xl max-w-xs text-center shadow-lg">
          <p>{displayText}</p>
          {state === 'listening' && (
            <div className="flex justify-center mt-2 space-x-1">
              <span className="w-2 h-2 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          )}
        </div>
      )}

      {/* State Label */}
      <p className={cn(
        'mt-4 text-sm font-medium transition-colors',
        state === 'idle' && 'text-slate-400',
        state === 'listening' && 'text-red-400',
        state === 'processing' && 'text-amber-400',
        state === 'speaking' && 'text-emerald-400'
      )}>
        {state === 'idle' && (autoContinue ? 'Tap to start conversation' : 'Tap to speak')}
        {state === 'listening' && 'Listening...'}
        {state === 'processing' && 'Thinking...'}
        {state === 'speaking' && 'Speaking... (tap to stop)'}
      </p>

      {/* Auto-continue indicator */}
      {autoContinue && state === 'idle' && (
        <p className="mt-1 text-xs text-slate-500">Continuous conversation mode</p>
      )}
    </div>
  )
})

VoiceChatButton.displayName = 'VoiceChatButton'

export default VoiceChatButton
