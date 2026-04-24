import type { Scenario, ArchivedSession } from './types'

const CUSTOM_SCENARIOS_KEY = 'sc_custom_scenarios'
const ARCHIVE_KEY = 'sc_archive'

// ─── Custom Scenarios ──────────────────────────────────────────────────────────

export function getCustomScenarios(): Scenario[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(CUSTOM_SCENARIOS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveCustomScenario(scenario: Scenario): void {
  if (typeof window === 'undefined') return
  const existing = getCustomScenarios()
  const updated = [scenario, ...existing.filter((s) => s.id !== scenario.id)]
  localStorage.setItem(CUSTOM_SCENARIOS_KEY, JSON.stringify(updated))
}

export function deleteCustomScenario(id: string): void {
  if (typeof window === 'undefined') return
  const updated = getCustomScenarios().filter((s) => s.id !== id)
  localStorage.setItem(CUSTOM_SCENARIOS_KEY, JSON.stringify(updated))
}

// ─── Archive ───────────────────────────────────────────────────────────────────

export function getArchivedSessions(): ArchivedSession[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(ARCHIVE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveArchivedSession(session: ArchivedSession): void {
  if (typeof window === 'undefined') return
  const existing = getArchivedSessions()
  const updated = [session, ...existing.filter((s) => s.id !== session.id)]
  localStorage.setItem(ARCHIVE_KEY, JSON.stringify(updated))
}

export function deleteArchivedSession(id: string): void {
  if (typeof window === 'undefined') return
  const updated = getArchivedSessions().filter((s) => s.id !== id)
  localStorage.setItem(ARCHIVE_KEY, JSON.stringify(updated))
}

// ─── Coaching Suggestions Cache ───────────────────────────────────────────────

const COACHING_KEY = 'sc_coaching'

export interface CoachingCache {
  generatedAt: string
  sessionCount: number
  suggestions: string[]
}

export function getCoachingSuggestions(): CoachingCache | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(COACHING_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveCoachingSuggestions(cache: CoachingCache): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(COACHING_KEY, JSON.stringify(cache))
}

// ─── Weakness Detection ───────────────────────────────────────────────────────

export type DimensionKey = 'clarity' | 'structure' | 'specificity' | 'logicalFlow' | 'impact'

export function getWeakestDimension(): DimensionKey | null {
  if (typeof window === 'undefined') return null
  const sessions = getArchivedSessions()
  const recent = sessions.slice(0, 5) // last 5 sessions
  if (recent.length < 2) return null // need at least 2 sessions to find a pattern

  const totals: Record<DimensionKey, { sum: number; count: number }> = {
    clarity: { sum: 0, count: 0 },
    structure: { sum: 0, count: 0 },
    specificity: { sum: 0, count: 0 },
    logicalFlow: { sum: 0, count: 0 },
    impact: { sum: 0, count: 0 },
  }

  for (const s of recent) {
    if (!s.comparison?.dimensions) continue
    for (const d of s.comparison.dimensions) {
      const key = d.key as DimensionKey
      if (totals[key]) {
        totals[key].sum += d.score
        totals[key].count += 1
      }
    }
  }

  let weakest: DimensionKey | null = null
  let lowestAvg = Infinity
  for (const [key, { sum, count }] of Object.entries(totals)) {
    if (count < 2) continue // need data from at least 2 sessions
    const avg = sum / count
    if (avg < lowestAvg) {
      lowestAvg = avg
      weakest = key as DimensionKey
    }
  }

  return weakest
}

// ─── Utils ─────────────────────────────────────────────────────────────────────

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}
