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

// ─── Utils ─────────────────────────────────────────────────────────────────────

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}
