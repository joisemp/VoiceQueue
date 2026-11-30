import { SPEECH_LANG, type Lang } from '@/i18n/translations'

export function cancelSpeech(): void {
  try {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
  } catch {
    // ignore
  }
}

export function speak(
  text: string,
  lang: Lang,
  onEnd?: () => void,
): void {
  try {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      onEnd?.()
      return
    }
    cancelSpeech()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = SPEECH_LANG[lang]
    utter.rate = 0.9
    utter.pitch = 1
    const voices = window.speechSynthesis.getVoices()
    const match = voices.find((v) => v.lang === SPEECH_LANG[lang] || v.lang.startsWith(lang))
    if (match) utter.voice = match
    utter.onend = () => onEnd?.()
    utter.onerror = () => onEnd?.()
    window.speechSynthesis.speak(utter)
  } catch {
    onEnd?.()
  }
}

export function isSpeechSynthesisSupported(): boolean {
  try {
    return typeof window !== 'undefined' && 'speechSynthesis' in window
  } catch {
    return false
  }
}
