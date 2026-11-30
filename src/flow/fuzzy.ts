export function levenshtein(a: string, b: string): number {
  const s = a.toLowerCase()
  const t = b.toLowerCase()
  const m = s.length
  const n = t.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
    }
  }
  return dp[m][n]
}

export function similarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length)
  if (maxLen === 0) return 1
  return 1 - levenshtein(a, b) / maxLen
}

export type FuzzyCandidate = { id: string; name: string; aliases: string[] }

export type FuzzyMatch = { id: string; name: string; score: number }

export function fuzzyMatch(
  query: string,
  candidates: FuzzyCandidate[],
  threshold = 0.55,
): FuzzyMatch[] {
  const q = query.toLowerCase().trim()
  if (!q) return []

  const scored: FuzzyMatch[] = []
  for (const c of candidates) {
    const names = [c.name, ...c.aliases]
    let best = 0
    for (const name of names) {
      const n = name.toLowerCase()
      if (q.includes(n) || n.includes(q)) {
        best = Math.max(best, 0.95)
      } else {
        // also compare against each word in query
        const words = q.split(/\s+/)
        for (const w of words) {
          if (w.length < 3) continue
          best = Math.max(best, similarity(w, n), similarity(q, n))
        }
        best = Math.max(best, similarity(q, n))
      }
    }
    if (best >= threshold) {
      scored.push({ id: c.id, name: c.name, score: best })
    }
  }

  return scored.sort((a, b) => b.score - a.score)
}

/** Returns top matches; if two are close (within 0.08), return both for disambiguation. */
export function topFuzzyMatches(
  query: string,
  candidates: FuzzyCandidate[],
  threshold = 0.55,
): FuzzyMatch[] {
  const matches = fuzzyMatch(query, candidates, threshold)
  if (matches.length === 0) return []
  if (matches.length === 1) return [matches[0]]
  if (matches[0].score - matches[1].score < 0.08) {
    return matches.slice(0, 2)
  }
  return [matches[0]]
}
