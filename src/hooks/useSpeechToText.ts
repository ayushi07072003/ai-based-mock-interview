import { useState, useCallback, useRef, useEffect } from 'react'

interface UseSpeechToTextOptions {
  onResult?: (text: string) => void
  onError?: (error: string) => void
  continuous?: boolean
  interimResults?: boolean
  language?: string
}

interface UseSpeechToTextReturn {
  isListening: boolean
  transcript: string
  isSupported: boolean
  startListening: () => void
  stopListening: () => void
  resetTranscript: () => void
}

export function useSpeechToText(options: UseSpeechToTextOptions = {}): UseSpeechToTextReturn {
  const {
    onResult,
    onError,
    continuous = true,
    interimResults = true,
    language = 'en-US'
  } = options

  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [isSupported, setIsSupported] = useState(false)
  
  // Keep committed final transcript separate so interim updates don't get permanently appended
  const committedRef = useRef<string>('')
  
  const recognitionRef = useRef<any>(null)

  // Check if speech recognition is supported
  const checkSupport = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (SpeechRecognition) {
      setIsSupported(true)
      return SpeechRecognition
    }
    setIsSupported(false)
    return null
  }, [])

  // Initialize speech recognition
  const initializeRecognition = useCallback(() => {
    if (!isSupported) return null

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()

    recognition.continuous = continuous
    recognition.interimResults = interimResults
    recognition.lang = language

    recognition.onstart = () => {
      setIsListening(true)
    }

    recognition.onresult = (event: any) => {
      let finalTranscript = ''
      let interimTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += piece
        } else {
          interimTranscript += piece
        }
      }

      // If we received a final piece, commit it
      if (finalTranscript) {
        committedRef.current = (committedRef.current || '') + finalTranscript
        setTranscript(committedRef.current)
        if (onResult) onResult(committedRef.current)
      } else {
        // Otherwise, show interim result combined with committed finals for real-time display
        const combined = (committedRef.current || '') + interimTranscript
        setTranscript(combined)
        if (onResult) onResult(combined)
      }
    }

    recognition.onerror = (event: any) => {
      setIsListening(false)
      const errorMessage = `Speech recognition error: ${event.error}`
      console.error(errorMessage)
      if (onError) {
        onError(errorMessage)
      }
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    return recognition
  }, [continuous, interimResults, language, onResult, onError, isSupported])

  // Start listening
  const startListening = useCallback(() => {
    if (!isSupported) {
      const SpeechRecognition = checkSupport()
      if (!SpeechRecognition) {
        const errorMessage = 'Speech recognition is not supported in this browser'
        console.error(errorMessage)
        if (onError) {
          onError(errorMessage)
        }
        return
      }
    }

    try {
      const recognition = initializeRecognition()
      if (recognition) {
        recognitionRef.current = recognition
        recognition.start()
      }
    } catch (error) {
      const errorMessage = `Failed to start speech recognition: ${error}`
      console.error(errorMessage)
      if (onError) {
        onError(errorMessage)
      }
    }
  }, [isSupported, checkSupport, initializeRecognition, onError])

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    setIsListening(false)
  }, [])

  // Reset transcript
  const resetTranscript = useCallback(() => {
    setTranscript('')
    committedRef.current = ''
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    setIsListening(false)
  }, [])

  // Initialize support check on mount
  useEffect(() => {
    checkSupport()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    isListening,
    transcript,
    isSupported,
    startListening,
    stopListening,
    resetTranscript
  }
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}
