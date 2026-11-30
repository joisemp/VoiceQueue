import { SPEECH_LANG, type Lang } from '@/i18n/translations'
import { cancelSpeech } from './synthesis'

export type RecognitionHandlers = {
  onResult: (transcript: string, confidence: number) => void
  onStart?: () => void
  onEnd?: () => void
  onError?: (error: string) => void
  onSpeechStart?: () => void
}

type SpeechRecognitionLike = {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  start: () => void
  stop: () => void
  abort: () => void
  onstart: ((ev: Event) => void) | null
  onend: ((ev: Event) => void) | null
  onerror: ((ev: Event & { error?: string }) => void) | null
  onresult: ((ev: Event & { results: SpeechRecognitionResultList }) => void) | null
  onspeechstart: ((ev: Event) => void) | null
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null
  const w = window as Window & {
    SpeechRecognition?: new () => SpeechRecognitionLike
    webkitSpeechRecognition?: new () => SpeechRecognitionLike
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function isSpeechRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null
}

export class VoiceRecognizer {
  private recognition: SpeechRecognitionLike | null = null
  private silenceTimer: ReturnType<typeof setTimeout> | null = null
  private handlers: RecognitionHandlers | null = null
  private active = false

  start(lang: Lang, handlers: RecognitionHandlers, silenceMs = 6000): boolean {
    try {
      this.stop()
      const Ctor = getRecognitionCtor()
      if (!Ctor) {
        handlers.onError?.('unsupported')
        return false
      }
      this.handlers = handlers
      const recognition = new Ctor()
      this.recognition = recognition
      recognition.lang = SPEECH_LANG[lang]
      recognition.continuous = false
      recognition.interimResults = false
      recognition.maxAlternatives = 1

      recognition.onstart = () => {
        this.active = true
        handlers.onStart?.()
        this.armSilence(silenceMs)
      }

      recognition.onspeechstart = () => {
        cancelSpeech()
        handlers.onSpeechStart?.()
        this.clearSilence()
      }

      recognition.onresult = (ev) => {
        this.clearSilence()
        try {
          const result = ev.results[0]?.[0]
          const transcript = result?.transcript?.trim() ?? ''
          const confidence = typeof result?.confidence === 'number' ? result.confidence : 0.85
          handlers.onResult(transcript, confidence)
        } catch {
          handlers.onError?.('result')
        }
      }

      recognition.onerror = (ev) => {
        this.clearSilence()
        this.active = false
        const err = ev.error ?? 'error'
        if (err === 'no-speech' || err === 'aborted') {
          handlers.onError?.(err)
        } else {
          handlers.onError?.(err)
        }
      }

      recognition.onend = () => {
        this.clearSilence()
        this.active = false
        handlers.onEnd?.()
      }

      recognition.start()
      return true
    } catch {
      handlers.onError?.('start-failed')
      return false
    }
  }

  private armSilence(ms: number) {
    this.clearSilence()
    this.silenceTimer = setTimeout(() => {
      try {
        this.recognition?.stop()
      } catch {
        // ignore
      }
      this.handlers?.onError?.('no-speech')
    }, ms)
  }

  private clearSilence() {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer)
      this.silenceTimer = null
    }
  }

  stop() {
    this.clearSilence()
    try {
      this.recognition?.abort()
    } catch {
      // ignore
    }
    this.recognition = null
    this.active = false
  }

  get isActive() {
    return this.active
  }
}
