import { describe, expect, it } from 'vitest'
import { parseIntent, parseYesNo } from './intents'

describe('yes/no intent parser', () => {
  it('accepts English and Indian affirmatives', () => {
    expect(parseYesNo('yes')).toBe('yes')
    expect(parseYesNo('OK')).toBe('yes')
    expect(parseYesNo('haan')).toBe('yes')
    expect(parseYesNo('sari')).toBe('yes')
    expect(parseYesNo('ji haan')).toBe('yes')
  })

  it('accepts negatives', () => {
    expect(parseYesNo('no')).toBe('no')
    expect(parseYesNo('nahi')).toBe('no')
    expect(parseYesNo('illa')).toBe('no')
  })

  it('returns unknown for unrelated text', () => {
    expect(parseYesNo('blood test please')).toBe('unknown')
    expect(parseYesNo('')).toBe('unknown')
  })
})

describe('parseIntent', () => {
  it('detects book, cancel, reschedule and status', () => {
    expect(parseIntent('Book my turn at the nearest lab')).toBe('book')
    expect(parseIntent('Cancel my booking')).toBe('cancel')
    expect(parseIntent('Reschedule to evening')).toBe('reschedule')
    expect(parseIntent('How many people are ahead of me?')).toBe('status_ahead')
    expect(parseIntent('How much time will it take?')).toBe('status_wait')
  })
})
