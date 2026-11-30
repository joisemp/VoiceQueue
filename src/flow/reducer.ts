import { centres as allCentres, getNearestCentres, services, slots, type Centre } from '@/data'
import { detectLanguage, detectLanguageSwitch } from '@/i18n/detectLanguage'
import { centreListSpeech, t, type Lang } from '@/i18n/translations'
import { evaluateConfidence, shouldShowTapFallback } from './confidence'
import { topFuzzyMatches } from './fuzzy'
import {
  extractServiceType,
  isOrdinalFirst,
  isOrdinalSecond,
  isOrdinalThird,
  parseIntent,
  parseYesNo,
} from './intents'
import type { AppState, MicState, TranscriptEntry } from './types'

let idCounter = 0
function nextId() {
  idCounter += 1
  return `msg-${idCounter}`
}

function addTranscript(state: AppState, role: 'app' | 'user', text: string): TranscriptEntry[] {
  return [...state.transcript, { id: nextId(), role, text }]
}

function makeToken(): string {
  const letter = String.fromCharCode(65 + Math.floor(Math.random() * 3))
  const num = 10 + Math.floor(Math.random() * 40)
  return `${letter}-${num}`
}

export function createInitialState(speechSupported: boolean): AppState {
  return {
    step: 'idle',
    lang: 'en',
    micState: 'idle',
    transcript: [],
    centres: getNearestCentres(3),
    selectedCentre: null,
    selectedService: null,
    token: null,
    peopleAhead: 0,
    waitMinutes: 0,
    initialPeopleAhead: 0,
    slots,
    selectedSlot: null,
    failCount: 0,
    clarifyAttempts: 0,
    clarifyGuess: null,
    pendingConfirm: null,
    showTapFallback: false,
    turnAlertShown: false,
    lastPrompt: '',
    geoDenied: false,
    area: null,
    dialogOpen: false,
    dialogKind: null,
    speechSupported,
    demoMode: false,
    simulateNoise: false,
  }
}

export type Action =
  | { type: 'SET_MIC'; micState: MicState }
  | { type: 'SET_DEMO'; demoMode: boolean }
  | { type: 'SET_SIMULATE_NOISE'; value: boolean }
  | { type: 'SET_SPEECH_SUPPORTED'; value: boolean }
  | { type: 'START_GREETING' }
  | { type: 'APP_SPOKE'; text: string }
  | { type: 'SILENCE_TIMEOUT' }
  | { type: 'USER_INPUT'; transcript: string; confidence: number }
  | { type: 'SELECT_CENTRE'; centreId: string }
  | { type: 'SELECT_SERVICE'; serviceId: string }
  | { type: 'CONFIRM_YES' }
  | { type: 'CONFIRM_NO' }
  | { type: 'SELECT_SLOT'; slotId: string }
  | { type: 'GEO_RESULT'; ok: boolean; area?: string }
  | { type: 'TICK_QUEUE' }
  | { type: 'SPEED_UP_QUEUE' }
  | { type: 'SET_LANG'; lang: Lang }
  | { type: 'RETRY' }
  | { type: 'TURN_ALERT_DONE' }

function speakPrompt(state: AppState, key: string, vars?: Record<string, string | number>): AppState {
  const text = t(state.lang, key, vars)
  return {
    ...state,
    lastPrompt: text,
    micState: 'speaking',
    transcript: addTranscript(state, 'app', text),
  }
}

function withFail(state: AppState): AppState {
  const failCount = state.failCount + 1
  return {
    ...state,
    failCount,
    showTapFallback: shouldShowTapFallback(failCount),
  }
}

function openDialog(state: AppState, kind: AppState['dialogKind']): AppState {
  return { ...state, dialogOpen: true, dialogKind: kind, pendingConfirm: kind }
}

function closeDialog(state: AppState): AppState {
  return { ...state, dialogOpen: false, dialogKind: null, pendingConfirm: null }
}

function presentCentres(state: AppState, centres: Centre[]): AppState {
  const list = centreListSpeech(state.lang, centres)
  const text = t(state.lang, 'foundCentres', { list })
  return {
    ...state,
    step: 'centreChoice',
    centres,
    failCount: 0,
    showTapFallback: false,
    lastPrompt: text,
    micState: 'speaking',
    transcript: addTranscript(state, 'app', text),
  }
}

function askService(state: AppState): AppState {
  return {
    ...speakPrompt({ ...state, step: 'serviceChoice', failCount: 0, showTapFallback: false }, 'askService'),
    step: 'serviceChoice',
  }
}

function askConfirm(state: AppState): AppState {
  const centre = state.selectedCentre!
  const service = state.selectedService!
  const token = state.token ?? makeToken()
  const wait = centre.waitMinutes
  const text = t(state.lang, 'confirmBooking', {
    service: service.name,
    centre: centre.name,
    token,
    wait,
  })
  return openDialog(
    {
      ...state,
      step: 'confirm',
      token,
      peopleAhead: centre.peopleAhead,
      waitMinutes: wait,
      initialPeopleAhead: centre.peopleAhead,
      lastPrompt: text,
      micState: 'speaking',
      transcript: addTranscript(state, 'app', text),
      failCount: 0,
      showTapFallback: false,
    },
    'booking',
  )
}

function enterToken(state: AppState): AppState {
  const centre = state.selectedCentre!
  const token = state.token ?? makeToken()
  const peopleAhead = state.peopleAhead || centre.peopleAhead
  const waitMinutes = state.waitMinutes || centre.waitMinutes
  const confirmed = t(state.lang, 'confirmed', { token })
  const summary = t(state.lang, 'tokenSummary', {
    token,
    ahead: peopleAhead,
    wait: waitMinutes,
  })
  const withConfirmed = addTranscript(state, 'app', confirmed)
  return closeDialog({
    ...state,
    step: 'token',
    token,
    peopleAhead,
    waitMinutes,
    initialPeopleAhead: state.initialPeopleAhead || centre.peopleAhead,
    lastPrompt: summary,
    micState: 'speaking',
    transcript: [...withConfirmed, { id: nextId(), role: 'app', text: summary }],
  })
}

function handleBookingRequest(state: AppState, text: string): AppState {
  const serviceHint = extractServiceType(text)
  let next = { ...state }
  if (serviceHint && ['blood-test', 'xray', 'consultation'].includes(serviceHint)) {
    next.selectedService = services.find((s) => s.id === serviceHint) ?? null
  }

  if (state.geoDenied && !state.area) {
    return speakPrompt({ ...next, step: 'location', failCount: 0 }, 'askArea')
  }

  return presentCentres(next, getNearestCentres(3))
}

function pickCentreFromText(state: AppState, text: string): AppState {
  if (isOrdinalFirst(text) && state.centres[0]) {
    return askService({ ...state, selectedCentre: state.centres[0] })
  }
  if (isOrdinalSecond(text) && state.centres[1]) {
    return askService({ ...state, selectedCentre: state.centres[1] })
  }
  if (isOrdinalThird(text) && state.centres[2]) {
    return askService({ ...state, selectedCentre: state.centres[2] })
  }

  const matches = topFuzzyMatches(text, state.centres)
  if (matches.length === 0) {
    const failed = withFail(state)
    if (failed.showTapFallback) {
      return speakPrompt(failed, 'tapFallback')
    }
    return speakPrompt(failed, 'didNotHear')
  }
  if (matches.length === 2) {
    const textPrompt = `${matches[0].name} or ${matches[1].name}?`
    return {
      ...state,
      lastPrompt: textPrompt,
      micState: 'speaking',
      transcript: addTranscript(state, 'app', textPrompt),
      failCount: 0,
    }
  }
  const centre = state.centres.find((c) => c.id === matches[0].id) ?? allCentres.find((c) => c.id === matches[0].id)
  if (!centre) return withFail(state)
  return askService({ ...state, selectedCentre: centre })
}

function pickServiceFromText(state: AppState, text: string): AppState {
  const matches = topFuzzyMatches(text, services)
  if (matches.length === 0) {
    const failed = withFail(state)
    if (failed.showTapFallback) return speakPrompt(failed, 'tapFallback')
    return speakPrompt(failed, 'askService')
  }
  if (matches.length === 2) {
    const prompt = `${matches[0].name} or ${matches[1].name}?`
    return {
      ...state,
      lastPrompt: prompt,
      micState: 'speaking',
      transcript: addTranscript(state, 'app', prompt),
    }
  }
  const service = services.find((s) => s.id === matches[0].id)!
  return askConfirm({ ...state, selectedService: service })
}

function handleAnytime(state: AppState, text: string): AppState | null {
  if (state.step !== 'token') return null
  const intent = parseIntent(text)
  if (intent === 'status_ahead') {
    return speakPrompt(state, 'peopleAhead', { ahead: state.peopleAhead })
  }
  if (intent === 'status_wait') {
    return speakPrompt(state, 'waitTime', { wait: state.waitMinutes })
  }
  if (intent === 'reschedule') {
    return speakPrompt({ ...state, step: 'reschedule', failCount: 0 }, 'askReschedule')
  }
  if (intent === 'cancel') {
    const next = speakPrompt({ ...state, step: 'confirmCancel' }, 'confirmCancel')
    return openDialog(next, 'cancel')
  }
  return null
}

function handleUserText(state: AppState, rawText: string, confidence: number): AppState {
  let lang = state.lang
  const switched = detectLanguageSwitch(rawText)
  if (switched) lang = switched
  else if (state.step === 'greeting' || state.step === 'request' || state.transcript.filter((e) => e.role === 'user').length === 0) {
    lang = detectLanguage(rawText, state.lang)
  }

  let next: AppState = {
    ...state,
    lang,
    transcript: addTranscript(state, 'user', rawText),
    micState: 'thinking',
  }

  const conf = evaluateConfidence({
    transcript: rawText,
    confidence,
    forceLowConfidence: state.simulateNoise,
    clarifyAttempts: state.clarifyAttempts,
  })

  if (conf.type === 'empty') {
    const failed = withFail(next)
    if (failed.showTapFallback) return speakPrompt(failed, 'tapFallback')
    return speakPrompt(failed, 'didNotHear')
  }

  if (conf.type === 'noisy') {
    return speakPrompt({ ...next, clarifyAttempts: 0, simulateNoise: false }, 'noisy')
  }

  if (conf.type === 'clarify') {
    const guess = conf.guess
    const text = t(lang, 'didYouSay', { guess })
    return {
      ...next,
      step: 'clarify',
      clarifyGuess: guess,
      clarifyAttempts: state.clarifyAttempts + 1,
      simulateNoise: false,
      lastPrompt: text,
      micState: 'speaking',
      transcript: addTranscript(next, 'app', text),
    }
  }

  const text = conf.transcript

  if (next.step === 'clarify') {
    const yn = parseYesNo(text)
    if (yn === 'yes' && next.clarifyGuess) {
      return handleUserText(
        { ...next, step: state.step === 'clarify' ? 'request' : state.step, clarifyGuess: null, clarifyAttempts: 0 },
        next.clarifyGuess,
        1,
      )
    }
    if (yn === 'no') {
      return speakPrompt({ ...next, clarifyGuess: null, step: 'request' }, 'didNotHear')
    }
    return speakPrompt(withFail(next), 'didNotHear')
  }

  // language-only switch while already in flow
  if (switched && parseIntent(text) === 'unclear' && parseYesNo(text) === 'unknown') {
    return speakPrompt({ ...next, failCount: 0 }, 'greeting')
  }

  const anytime = handleAnytime(next, text)
  if (anytime) return anytime

  switch (next.step) {
    case 'greeting':
    case 'request': {
      const intent = parseIntent(text)
      if (intent === 'unclear' && !extractServiceType(text)) {
        return speakPrompt(withFail(next), 'unclear')
      }
      if (intent === 'cancel' || intent === 'reschedule' || intent === 'status_ahead' || intent === 'status_wait') {
        return speakPrompt(next, 'unclear')
      }
      return handleBookingRequest({ ...next, step: 'request' }, text)
    }
    case 'location': {
      return presentCentres({ ...next, area: text, failCount: 0 }, getNearestCentres(3))
    }
    case 'centreChoice':
      return pickCentreFromText(next, text)
    case 'serviceChoice':
      return pickServiceFromText(next, text)
    case 'confirm': {
      const yn = parseYesNo(text)
      if (yn === 'yes') return enterToken(next)
      if (yn === 'no') {
        return speakPrompt(closeDialog({ ...next, step: 'serviceChoice' }), 'askService')
      }
      return speakPrompt(withFail(next), 'confirmBooking', {
        service: next.selectedService?.name ?? '',
        centre: next.selectedCentre?.name ?? '',
        token: next.token ?? '',
        wait: next.waitMinutes,
      })
    }
    case 'confirmCancel': {
      const yn = parseYesNo(text)
      if (yn === 'yes') {
        const cancelled = speakPrompt(closeDialog({ ...next, step: 'cancelled', token: null }), 'cancelled')
        return cancelled
      }
      if (yn === 'no') {
        return speakPrompt(closeDialog({ ...next, step: 'token' }), 'tokenSummary', {
          token: next.token ?? '',
          ahead: next.peopleAhead,
          wait: next.waitMinutes,
        })
      }
      return speakPrompt(next, 'confirmCancel')
    }
    case 'reschedule': {
      const match = topFuzzyMatches(text, next.slots.map((s) => ({ id: s.id, name: s.label, aliases: [s.label, s.labelHi, s.labelKn, s.labelTa] })))
      if (match.length === 0) {
        // try ordinal
        if (isOrdinalFirst(text) && next.slots[0]) {
          const slot = next.slots[0]
          const prompt = speakPrompt({ ...next, selectedSlot: slot, step: 'confirmReschedule' }, 'confirmReschedule', { slot: slot.label })
          return openDialog(prompt, 'reschedule')
        }
        return speakPrompt(withFail(next), 'askReschedule')
      }
      const slot = next.slots.find((s) => s.id === match[0].id)!
      const prompt = speakPrompt({ ...next, selectedSlot: slot, step: 'confirmReschedule' }, 'confirmReschedule', { slot: slot.label })
      return openDialog(prompt, 'reschedule')
    }
    case 'confirmReschedule': {
      const yn = parseYesNo(text)
      if (yn === 'yes') {
        return speakPrompt(closeDialog({ ...next, step: 'token' }), 'rescheduled', {
          slot: next.selectedSlot?.label ?? '',
        })
      }
      if (yn === 'no') {
        return speakPrompt(closeDialog({ ...next, step: 'reschedule' }), 'askReschedule')
      }
      return speakPrompt(next, 'confirmReschedule', { slot: next.selectedSlot?.label ?? '' })
    }
    case 'cancelled': {
      if (parseIntent(text) === 'book') {
        return handleBookingRequest({ ...next, step: 'request' }, text)
      }
      return speakPrompt(next, 'greeting')
    }
    case 'token':
      return speakPrompt(withFail(next), 'unclear')
    default:
      return speakPrompt(next, 'unclear')
  }
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_MIC':
      return { ...state, micState: action.micState }
    case 'SET_DEMO':
      return { ...state, demoMode: action.demoMode }
    case 'SET_SIMULATE_NOISE':
      return { ...state, simulateNoise: action.value }
    case 'SET_SPEECH_SUPPORTED':
      return { ...state, speechSupported: action.value }
    case 'SET_LANG':
      return { ...state, lang: action.lang }
    case 'APP_SPOKE':
      return {
        ...state,
        lastPrompt: action.text,
        transcript: addTranscript(state, 'app', action.text),
        micState: 'speaking',
      }
    case 'START_GREETING': {
      const text = t(state.lang, 'greeting')
      return {
        ...state,
        step: 'greeting',
        failCount: 0,
        showTapFallback: false,
        lastPrompt: text,
        micState: 'speaking',
        transcript: addTranscript(state, 'app', text),
      }
    }
    case 'SILENCE_TIMEOUT': {
      const failed = withFail(state)
      if (failed.showTapFallback) return speakPrompt(failed, 'tapFallback')
      return speakPrompt(failed, 'didNotHear')
    }
    case 'USER_INPUT': {
      if (state.step === 'idle') {
        const greeted = reducer(state, { type: 'START_GREETING' })
        return handleUserText({ ...greeted, step: 'request' }, action.transcript, action.confidence)
      }
      return handleUserText(state, action.transcript, action.confidence)
    }
    case 'SELECT_CENTRE': {
      const centre = state.centres.find((c) => c.id === action.centreId)
      if (!centre) return state
      return askService({ ...state, selectedCentre: centre })
    }
    case 'SELECT_SERVICE': {
      const service = services.find((s) => s.id === action.serviceId)
      if (!service) return state
      return askConfirm({ ...state, selectedService: service })
    }
    case 'CONFIRM_YES': {
      if (state.dialogKind === 'booking' || state.step === 'confirm') return enterToken(state)
      if (state.dialogKind === 'cancel' || state.step === 'confirmCancel') {
        return speakPrompt(closeDialog({ ...state, step: 'cancelled', token: null }), 'cancelled')
      }
      if (state.dialogKind === 'reschedule' || state.step === 'confirmReschedule') {
        return speakPrompt(closeDialog({ ...state, step: 'token' }), 'rescheduled', {
          slot: state.selectedSlot?.label ?? '',
        })
      }
      return state
    }
    case 'CONFIRM_NO': {
      if (state.dialogKind === 'booking' || state.step === 'confirm') {
        return speakPrompt(closeDialog({ ...state, step: 'serviceChoice' }), 'askService')
      }
      if (state.dialogKind === 'cancel' || state.step === 'confirmCancel') {
        return closeDialog({ ...state, step: 'token', micState: 'idle' })
      }
      if (state.dialogKind === 'reschedule' || state.step === 'confirmReschedule') {
        return speakPrompt(closeDialog({ ...state, step: 'reschedule' }), 'askReschedule')
      }
      return closeDialog(state)
    }
    case 'SELECT_SLOT': {
      const slot = state.slots.find((s) => s.id === action.slotId)
      if (!slot) return state
      const prompt = speakPrompt({ ...state, selectedSlot: slot, step: 'confirmReschedule' }, 'confirmReschedule', {
        slot: slot.label,
      })
      return openDialog(prompt, 'reschedule')
    }
    case 'GEO_RESULT':
      return { ...state, geoDenied: !action.ok, area: action.area ?? state.area }
    case 'TICK_QUEUE': {
      if (state.step !== 'token' || state.peopleAhead <= 0) return state
      const peopleAhead = Math.max(0, state.peopleAhead - 1)
      const waitMinutes = Math.max(0, Math.round((peopleAhead / Math.max(state.initialPeopleAhead, 1)) * (state.selectedCentre?.waitMinutes ?? state.waitMinutes)))
      let next = { ...state, peopleAhead, waitMinutes }
      if (peopleAhead === 2 && !state.turnAlertShown && state.selectedCentre) {
        const text = t(state.lang, 'turnNear', { centre: state.selectedCentre.name })
        next = {
          ...next,
          turnAlertShown: true,
          lastPrompt: text,
          micState: 'speaking',
          transcript: addTranscript(next, 'app', text),
        }
      }
      return next
    }
    case 'SPEED_UP_QUEUE': {
      if (state.step !== 'token') return state
      const peopleAhead = 2
      const waitMinutes = Math.max(5, Math.round((2 / Math.max(state.initialPeopleAhead, 1)) * (state.selectedCentre?.waitMinutes ?? 25)))
      const text = t(state.lang, 'turnNear', { centre: state.selectedCentre?.name ?? 'the centre' })
      return {
        ...state,
        peopleAhead,
        waitMinutes,
        turnAlertShown: true,
        lastPrompt: text,
        micState: 'speaking',
        transcript: addTranscript(state, 'app', text),
      }
    }
    case 'RETRY':
      return speakPrompt({ ...state, failCount: 0, showTapFallback: false }, state.step === 'idle' ? 'greeting' : 'didNotHear')
    case 'TURN_ALERT_DONE':
      return { ...state, micState: 'idle' }
    default:
      return state
  }
}
