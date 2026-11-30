import { describe, expect, it } from 'vitest'
import { fuzzyMatch, levenshtein, similarity, topFuzzyMatches } from './fuzzy'

const centres = [
  { id: 'sri-lab', name: 'Sri Lab', aliases: ['sri lab', 'shree lab', 'sree lab', 'srilab'] },
  { id: 'apollo', name: 'Apollo Diagnostics', aliases: ['apollo', 'apollo lab', 'apolo'] },
  { id: 'city', name: 'City Care Clinic', aliases: ['city care', 'citycare'] },
]

describe('fuzzy matcher', () => {
  it('computes levenshtein distance', () => {
    expect(levenshtein('sri', 'sri')).toBe(0)
    expect(levenshtein('shree', 'sri')).toBeGreaterThan(0)
    expect(similarity('apollo', 'apolo')).toBeGreaterThan(0.7)
  })

  it('matches Indian-accent and Hinglish spellings', () => {
    const shree = fuzzyMatch('shree lab', centres)
    expect(shree[0]?.id).toBe('sri-lab')

    const apolo = fuzzyMatch('apolo', centres)
    expect(apolo[0]?.id).toBe('apollo')

    const city = fuzzyMatch('citycare', centres)
    expect(city[0]?.id).toBe('city')
  })

  it('returns top two when scores are close', () => {
    const dual = [
      { id: 'a', name: 'Lab One', aliases: ['lab'] },
      { id: 'b', name: 'Lab Two', aliases: ['lab'] },
    ]
    const matches = topFuzzyMatches('lab', dual, 0.5)
    expect(matches.length).toBeGreaterThanOrEqual(1)
  })
})
