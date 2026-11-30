export type ConfidenceAction =
  | { type: 'accept'; transcript: string }
  | { type: 'clarify'; transcript: string; guess: string }
  | { type: 'noisy' }
  | { type: 'empty' }

export type RecognitionInput = {
  transcript: string
  confidence: number
  /** Forces low-confidence path for demo "Simulate noise" */
  forceLowConfidence?: boolean
  clarifyAttempts?: number
}

const GARBLE = /^[^a-zA-Z\u0900-\u097F\u0C80-\u0CFF\u0B80-\u0BFF]{0,3}$/

export function evaluateConfidence(input: RecognitionInput): ConfidenceAction {
  const raw = input.transcript.trim()
  const confidence = input.forceLowConfidence ? 0.3 : input.confidence
  const attempts = input.clarifyAttempts ?? 0

  if (!raw || GARBLE.test(raw)) {
    return { type: 'empty' }
  }

  if (confidence < 0.6) {
    if (attempts >= 2) {
      return { type: 'noisy' }
    }
    return { type: 'clarify', transcript: raw, guess: raw }
  }

  return { type: 'accept', transcript: raw }
}

export function shouldShowTapFallback(failCount: number): boolean {
  return failCount >= 3
}
