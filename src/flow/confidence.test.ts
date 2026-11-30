import { describe, expect, it } from 'vitest'
import { evaluateConfidence, shouldShowTapFallback } from './confidence'

describe('confidence-fallback logic', () => {
  it('accepts high-confidence transcripts', () => {
    expect(evaluateConfidence({ transcript: 'Sri Lab', confidence: 0.9 })).toEqual({
      type: 'accept',
      transcript: 'Sri Lab',
    })
  })

  it('clarifies when confidence is below 0.6', () => {
    expect(evaluateConfidence({ transcript: 'Sri Lab', confidence: 0.4 })).toEqual({
      type: 'clarify',
      transcript: 'Sri Lab',
      guess: 'Sri Lab',
    })
  })

  it('reports noisy after repeated low-confidence attempts', () => {
    expect(
      evaluateConfidence({
        transcript: 'zzz',
        confidence: 0.2,
        clarifyAttempts: 2,
      }),
    ).toEqual({ type: 'noisy' })
  })

  it('forces low confidence for simulate-noise demo', () => {
    const result = evaluateConfidence({
      transcript: 'Blood test',
      confidence: 0.95,
      forceLowConfidence: true,
    })
    expect(result.type).toBe('clarify')
  })

  it('handles empty transcript', () => {
    expect(evaluateConfidence({ transcript: '   ', confidence: 1 })).toEqual({ type: 'empty' })
  })

  it('shows tap fallback after 3 failures', () => {
    expect(shouldShowTapFallback(2)).toBe(false)
    expect(shouldShowTapFallback(3)).toBe(true)
  })
})
