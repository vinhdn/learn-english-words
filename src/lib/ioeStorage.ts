import type { IoeAttempt } from '../types'

/** Pre-sync builds kept IOE results under their own key; they are migrated into LearningState once. */
const LEGACY_IOE_KEY = 'vuon-tu-vung-ioe-v1'
export const MAX_IOE_ATTEMPTS = 60

export function loadLegacyIoeAttempts(): IoeAttempt[] {
  try {
    const raw = localStorage.getItem(LEGACY_IOE_KEY)
    if (!raw) return []
    const saved = JSON.parse(raw) as { attempts?: IoeAttempt[] }
    return Array.isArray(saved.attempts) ? saved.attempts : []
  } catch {
    return []
  }
}

export function clearLegacyIoeAttempts(): void {
  try {
    localStorage.removeItem(LEGACY_IOE_KEY)
  } catch {
    // Ignore storage errors.
  }
}

/** Union by id, oldest first, capped to the most recent attempts. */
export function mergeIoeAttempts(...lists: (IoeAttempt[] | undefined)[]): IoeAttempt[] {
  const byId = new Map<string, IoeAttempt>()
  lists.forEach((list) => list?.forEach((attempt) => byId.set(attempt.id, attempt)))
  return [...byId.values()]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-MAX_IOE_ATTEMPTS)
}

export function makeIoeAttempt(attempt: Omit<IoeAttempt, 'id' | 'date'>): IoeAttempt {
  return { ...attempt, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, date: new Date().toISOString() }
}

/** Best percentage for a topic drill, or for mock tests when topicId is null. */
export function bestPercent(attempts: IoeAttempt[], topicId: string | null): number | null {
  const matches = attempts.filter((attempt) => attempt.topicId === topicId && attempt.total > 0)
  if (!matches.length) return null
  return Math.max(...matches.map((attempt) => Math.round((attempt.score / attempt.total) * 100)))
}
