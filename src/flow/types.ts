import type { Centre, Service, Slot } from '@/data'
import type { Lang } from '@/i18n/translations'

export type Step =
  | 'idle'
  | 'greeting'
  | 'request'
  | 'location'
  | 'centreChoice'
  | 'serviceChoice'
  | 'confirm'
  | 'token'
  | 'clarify'
  | 'reschedule'
  | 'confirmReschedule'
  | 'confirmCancel'
  | 'cancelled'

export type MicState = 'idle' | 'listening' | 'thinking' | 'speaking'

export type TranscriptEntry = {
  id: string
  role: 'app' | 'user'
  text: string
}

export type PendingConfirm = 'booking' | 'reschedule' | 'cancel' | null

export type AppState = {
  step: Step
  lang: Lang
  micState: MicState
  transcript: TranscriptEntry[]
  centres: Centre[]
  selectedCentre: Centre | null
  selectedService: Service | null
  token: string | null
  peopleAhead: number
  waitMinutes: number
  initialPeopleAhead: number
  slots: Slot[]
  selectedSlot: Slot | null
  failCount: number
  clarifyAttempts: number
  clarifyGuess: string | null
  pendingConfirm: PendingConfirm
  showTapFallback: boolean
  turnAlertShown: boolean
  lastPrompt: string
  geoDenied: boolean
  area: string | null
  dialogOpen: boolean
  dialogKind: PendingConfirm
  speechSupported: boolean
  demoMode: boolean
  simulateNoise: boolean
}

export type SpeechResult = {
  transcript: string
  confidence: number
}
