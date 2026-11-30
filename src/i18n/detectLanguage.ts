import type { Lang } from './translations'

const DEVANAGARI = /[\u0900-\u097F]/
const KANNADA = /[\u0C80-\u0CFF]/
const TAMIL = /[\u0B80-\u0BFF]/

const HINDI_HINTS =
  /\b(mera|meri|mujhe|nahi|haan|hai|karo|karna|bolo|mein|me|kahan|kitna|kitne|samay|book|cancel|reschedule)\b/i
const KANNADA_HINTS = /\b(nanna|nanage|beku|bedi|heli|haudu|illa|yaavudu)\b/i
const TAMIL_HINTS = /\b(enna|vendum|sollu|aama|illai|eppo|enga)\b/i
const ENGLISH_SWITCH = /\b(speak\s+english|english\s+mein|in\s+english)\b/i
const HINDI_SWITCH = /\b(hindi\s+mein\s+bolo|speak\s+hindi|hindi\s+bolo)\b/i
const KANNADA_SWITCH = /\b(kannada\s+(alli|mein)\s+(heli|bolo)|speak\s+kannada)\b/i
const TAMIL_SWITCH = /\b(tamil\s+(la|il)\s+sollu|speak\s+tamil)\b/i

export function detectLanguageSwitch(text: string): Lang | null {
  if (HINDI_SWITCH.test(text)) return 'hi'
  if (ENGLISH_SWITCH.test(text)) return 'en'
  if (KANNADA_SWITCH.test(text)) return 'kn'
  if (TAMIL_SWITCH.test(text)) return 'ta'
  return null
}

export function detectLanguage(text: string, current: Lang = 'en'): Lang {
  const switched = detectLanguageSwitch(text)
  if (switched) return switched

  if (DEVANAGARI.test(text)) return 'hi'
  if (KANNADA.test(text)) return 'kn'
  if (TAMIL.test(text)) return 'ta'

  const scores: Record<Lang, number> = { en: 0, hi: 0, kn: 0, ta: 0 }
  if (HINDI_HINTS.test(text)) scores.hi += 2
  if (KANNADA_HINTS.test(text)) scores.kn += 2
  if (TAMIL_HINTS.test(text)) scores.ta += 2
  if (/\b(book|turn|nearest|lab|please|cancel|reschedule|how many|how much)\b/i.test(text)) {
    scores.en += 1
  }

  // Hinglish often mixes English structure with Hindi words — prefer Hindi if Hindi hints win
  const best = (Object.keys(scores) as Lang[]).sort((a, b) => scores[b] - scores[a])[0]
  if (scores[best] === 0) return current
  return best
}
