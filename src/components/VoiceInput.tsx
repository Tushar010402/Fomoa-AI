'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Mic, MicOff, Loader2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface VoiceInputProps {
  onTranscript: (text: string) => void
  onListeningChange?: (isListening: boolean) => void
  disabled?: boolean
  language?: string
  className?: string
}

// Type declarations for Web Speech API
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
  resultIndex: number
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
  message?: string
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  maxAlternatives: number
  start(): void
  stop(): void
  abort(): void
  onstart: ((this: SpeechRecognition, ev: Event) => void) | null
  onend: ((this: SpeechRecognition, ev: Event) => void) | null
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void) | null
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => void) | null
  onspeechend: ((this: SpeechRecognition, ev: Event) => void) | null
  onnomatch: ((this: SpeechRecognition, ev: Event) => void) | null
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition
    webkitSpeechRecognition: new () => SpeechRecognition
  }
}

export default function VoiceInput({
  onTranscript,
  onListeningChange,
  disabled = false,
  language = 'en-US',
  className = ''
}: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const [interimText, setInterimText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [permissionStatus, setPermissionStatus] = useState<'prompt' | 'granted' | 'denied'>('prompt')
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const isStartingRef = useRef(false)

  // Check for browser support
  useEffect(() => {
    if (typeof window === 'undefined') return

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition
    setIsSupported(!!SpeechRecognitionAPI)

    // Check microphone permission status
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'microphone' as PermissionName })
        .then(result => {
          setPermissionStatus(result.state as 'prompt' | 'granted' | 'denied')
          result.onchange = () => {
            setPermissionStatus(result.state as 'prompt' | 'granted' | 'denied')
          }
        })
        .catch(() => {
          // Permission API not supported, assume prompt
          setPermissionStatus('prompt')
        })
    }
  }, [])

  // Create recognition instance
  const createRecognition = useCallback(() => {
    if (typeof window === 'undefined') return null

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognitionAPI) return null

    const recognition = new SpeechRecognitionAPI()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = language
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      isStartingRef.current = false
      setIsListening(true)
      setError(null)
      onListeningChange?.(true)
    }

    recognition.onend = () => {
      setIsListening(false)
      setInterimText('')
      onListeningChange?.(false)
      isStartingRef.current = false
    }

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = ''
      let interimTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript
        } else {
          interimTranscript += transcript
        }
      }

      setInterimText(interimTranscript)

      if (finalTranscript) {
        onTranscript(finalTranscript.trim())
        setInterimText('')
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error)
      isStartingRef.current = false

      switch (event.error) {
        case 'not-allowed':
          setError('Microphone access denied. Please allow microphone access.')
          setPermissionStatus('denied')
          break
        case 'no-speech':
          // This is common, don't show error
          break
        case 'audio-capture':
          setError('No microphone found. Please connect a microphone.')
          break
        case 'network':
          setError('Network error. Please check your connection.')
          break
        case 'aborted':
          // User aborted, don't show error
          break
        default:
          setError(`Voice input error: ${event.error}`)
      }

      setIsListening(false)
      setInterimText('')
      onListeningChange?.(false)
    }

    recognition.onnomatch = () => {
      setError('Could not understand. Please try again.')
    }

    return recognition
  }, [language, onTranscript, onListeningChange])

  // Request microphone permission
  const requestPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      // Stop the stream immediately, we just needed to request permission
      stream.getTracks().forEach(track => track.stop())
      setPermissionStatus('granted')
      setError(null)
      return true
    } catch (err) {
      console.error('Microphone permission error:', err)
      setPermissionStatus('denied')
      setError('Microphone access denied. Please allow microphone in your browser settings.')
      return false
    }
  }, [])

  const startListening = useCallback(async () => {
    if (disabled || isStartingRef.current) return

    // Check if already listening
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
      return
    }

    isStartingRef.current = true
    setError(null)

    // Request permission if needed
    if (permissionStatus !== 'granted') {
      const granted = await requestPermission()
      if (!granted) {
        isStartingRef.current = false
        return
      }
    }

    // Create new recognition instance
    const recognition = createRecognition()
    if (!recognition) {
      setError('Speech recognition not supported in this browser.')
      isStartingRef.current = false
      return
    }

    // Abort any existing recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort()
      } catch (e) {
        // Ignore
      }
    }

    recognitionRef.current = recognition

    try {
      recognition.start()
    } catch (err) {
      console.error('Failed to start speech recognition:', err)
      setError('Failed to start voice input. Please try again.')
      isStartingRef.current = false
    }
  }, [disabled, isListening, permissionStatus, requestPermission, createRecognition])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch (e) {
        // Ignore
      }
    }
    setIsListening(false)
    setInterimText('')
    onListeningChange?.(false)
  }, [onListeningChange])

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }, [isListening, startListening, stopListening])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch (e) {
          // Ignore
        }
      }
    }
  }, [])

  if (!isSupported) {
    return null // Don't render if not supported
  }

  return (
    <div className={cn('relative', className)}>
      <button
        type="button"
        onClick={toggleListening}
        disabled={disabled}
        className={cn(
          'p-2 sm:p-2.5 rounded-xl transition-all duration-300 min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center',
          isListening
            ? 'bg-red-500/20 text-red-400 shadow-lg shadow-red-500/20 animate-pulse'
            : permissionStatus === 'denied'
              ? 'bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20'
              : 'bg-royal-100 text-slate-500 hover:bg-royal-200 hover:text-white border border-royal-200',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        title={
          isListening
            ? 'Stop listening'
            : permissionStatus === 'denied'
              ? 'Microphone access denied - click to retry'
              : 'Start voice input'
        }
      >
        {isListening ? (
          <div className="relative">
            <MicOff className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
          </div>
        ) : permissionStatus === 'denied' ? (
          <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5" />
        ) : (
          <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
        )}
      </button>

      {/* Interim text indicator */}
      {interimText && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-royal-100/95 backdrop-blur-sm rounded-xl text-sm text-slate-700 whitespace-nowrap max-w-[200px] sm:max-w-xs truncate border border-royal-200 shadow-lg">
          <Loader2 className="w-3 h-3 inline mr-2 animate-spin text-primary-400" />
          {interimText}
        </div>
      )}

      {/* Error message */}
      {error && !isListening && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 whitespace-nowrap max-w-[200px] sm:max-w-xs truncate">
          {error}
        </div>
      )}
    </div>
  )
}
