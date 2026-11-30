export type YesNo = 'yes' | 'no' | 'unknown'

const YES =
  /\b(yes|yeah|yep|ok|okay|sure|confirm|haan|haa|ha|ji|sari|saari|saree|aama|aam|haudu|houdu|theek|thik|correct|right)\b/i
const NO =
  /\b(no|nope|nah|nahi|nahe|illa|illai|cancel|mat|don't|dont|wrong)\b/i

export function parseYesNo(text: string): YesNo {
  const t = text.trim().toLowerCase()
  if (!t) return 'unknown'
  const hasYes = YES.test(t)
  const hasNo = NO.test(t)
  if (hasYes && !hasNo) return 'yes'
  if (hasNo && !hasYes) return 'no'
  if (hasYes && hasNo) {
    // "not yes" style — prefer no if negation present
    if (/\b(nahi|no|don't|dont|mat)\b/i.test(t)) return 'no'
    return 'yes'
  }
  return 'unknown'
}

export type Intent =
  | 'book'
  | 'status_ahead'
  | 'status_wait'
  | 'reschedule'
  | 'cancel'
  | 'unclear'

export function parseIntent(text: string): Intent {
  const t = text.toLowerCase()
  if (/\b(cancel|cancle|रद्द|कैंसल|ரத்து)\b/i.test(t)) return 'cancel'
  if (/\b(reschedule|reshcedule|evening|शाम|ಸಂಜೆ|மாலை)\b/i.test(t)) return 'reschedule'
  if (/\b(how many|people ahead|kitne|ahead|आगे|ಮುಂದೆ|முன்)\b/i.test(t)) return 'status_ahead'
  if (/\b(how much time|wait|kitna time|समय|ಸಮಯ|நேரம்|time will it)\b/i.test(t)) {
    return 'status_wait'
  }
  if (/\b(book|turn|token|nearest|lab|clinic|salon|bank|बुक|टर्न)\b/i.test(t)) return 'book'
  return 'unclear'
}

export function extractServiceType(text: string): string | null {
  const t = text.toLowerCase()
  if (/\b(blood|khoon|ब्लड)\b/i.test(t)) return 'blood-test'
  if (/\b(x[\s-]?ray|एक्स)\b/i.test(t)) return 'xray'
  if (/\b(consult|doctor|checkup|कंसल्ट)\b/i.test(t)) return 'consultation'
  if (/\b(diagnostic|lab|pathology|डायग्नोस्टिक)\b/i.test(t)) return 'diagnostic'
  if (/\b(clinic|hospital|क्लीनिक)\b/i.test(t)) return 'clinic'
  if (/\b(salon|parlour|पार्लर)\b/i.test(t)) return 'salon'
  if (/\b(bank|बैंक)\b/i.test(t)) return 'bank'
  return null
}

export function isOrdinalFirst(text: string): boolean {
  return /\b(first|1st|number one|pehla|पहला|ಮೊದಲ|முதல்|one)\b/i.test(text)
}

export function isOrdinalSecond(text: string): boolean {
  return /\b(second|2nd|number two|dusra|दूसरा)\b/i.test(text)
}

export function isOrdinalThird(text: string): boolean {
  return /\b(third|3rd|number three|teesra|तीसरा)\b/i.test(text)
}
