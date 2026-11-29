import { useRef, useSyncExternalStore } from 'react'
import { lessons, PASS_MARK } from '@/content'

// Local-first store. Everything is saved on the device so the app works offline.
// When a Supabase project is configured, lib/sync.js copies progress and logs to the server.

const KEY = 'dsa:v1'
const initialState = {
  profile: null, // { name, unit, createdAt }
  lessons: {}, // { [lessonId]: { bestScore, attempts, completedAt } }
  logs: [], // { id, missionId, date, type, reach, commitment, feedback, createdAt, synced }
  ambassadorAt: null,
  viewedMissions: [],
  theme: 'dark',
  lastSyncedAt: null,
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return saved ? { ...initialState, ...saved } : initialState
  } catch {
    return initialState
  }
}

let state = load()
const listeners = new Set()

function setState(updater) {
  state = { ...state, ...(typeof updater === 'function' ? updater(state) : updater) }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage can be unavailable (private mode). The app keeps working for this visit.
  }
  listeners.forEach((listener) => listener())
}

export function getState() {
  return state
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const identity = (s) => s

/** Subscribes to the store. Results are cached per state so derived objects stay stable. */
export function useStore(selector = identity) {
  const cache = useRef(null)
  return useSyncExternalStore(subscribe, () => {
    const c = cache.current
    if (c && c.state === state && c.selector === selector) return c.value
    const value = selector(state)
    cache.current = { state, selector, value }
    return value
  })
}

// Keep tabs in sync when the app is open twice.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === KEY) {
      state = load()
      listeners.forEach((listener) => listener())
    }
  })
}

// ---------- derived values ----------

export const isPassed = (record) => Boolean(record && record.bestScore >= PASS_MARK)

export function selectStats(s) {
  const passed = lessons.filter((lesson) => isPassed(s.lessons[lesson.id])).length
  const missionIds = new Set(s.logs.map((log) => log.missionId))
  return {
    passed,
    total: lessons.length,
    isAmbassador: passed === lessons.length,
    activities: s.logs.length,
    missionsDone: missionIds.size,
    reach: s.logs.reduce((sum, log) => sum + Number(log.reach || 0), 0),
    recommendations: s.logs.filter((log) => log.feedback?.trim()).length,
    pending: s.logs.filter((log) => !log.synced).length,
  }
}

export function nextLesson(s) {
  return lessons.find((lesson) => !isPassed(s.lessons[lesson.id])) ?? null
}

// ---------- actions ----------

export function saveProfile({ name, unit }) {
  setState((s) => ({
    profile: { ...s.profile, name: name.trim(), unit: unit?.trim() || '', createdAt: s.profile?.createdAt ?? new Date().toISOString() },
  }))
}

/** Records a quiz attempt. Returns { passed, becameAmbassador }. */
export function recordQuiz(lessonId, score) {
  const before = selectStats(state)
  setState((s) => {
    const previous = s.lessons[lessonId]
    const bestScore = Math.max(previous?.bestScore ?? 0, score)
    const completedAt = previous?.completedAt ?? (bestScore >= PASS_MARK ? new Date().toISOString() : null)
    return {
      lessons: { ...s.lessons, [lessonId]: { bestScore, attempts: (previous?.attempts ?? 0) + 1, completedAt } },
    }
  })
  const after = selectStats(state)
  const becameAmbassador = !before.isAmbassador && after.isAmbassador
  if (becameAmbassador) setState({ ambassadorAt: new Date().toISOString() })
  return { passed: score >= PASS_MARK, becameAmbassador }
}

export function addLog(entry) {
  const log = { ...entry, id: crypto.randomUUID(), createdAt: new Date().toISOString(), synced: false }
  setState((s) => ({ logs: [log, ...s.logs] }))
  return log
}

/** Only entries that have not been sent yet can be removed from the device. */
export function deleteLog(id) {
  setState((s) => ({ logs: s.logs.filter((log) => log.id !== id || log.synced) }))
}

export function markMissionViewed(id) {
  if (!state.viewedMissions.includes(id)) setState((s) => ({ viewedMissions: [...s.viewedMissions, id] }))
}

export function setTheme(theme) {
  setState({ theme })
}

export function applyRemote({ lessons: remoteLessons = {}, logs: remoteLogs = [], ambassadorAt, syncedIds = [] }) {
  setState((s) => {
    const merged = { ...s.lessons }
    for (const [id, remote] of Object.entries(remoteLessons)) {
      const local = merged[id]
      merged[id] = {
        bestScore: Math.max(local?.bestScore ?? 0, remote.bestScore),
        attempts: Math.max(local?.attempts ?? 0, remote.attempts),
        completedAt: [local?.completedAt, remote.completedAt].filter(Boolean).sort()[0] ?? null,
      }
    }
    const known = new Set(s.logs.map((log) => log.id))
    const synced = new Set(syncedIds)
    const logs = [
      ...s.logs.map((log) => (synced.has(log.id) ? { ...log, synced: true } : log)),
      ...remoteLogs.filter((log) => !known.has(log.id)).map((log) => ({ ...log, synced: true })),
    ].sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt))
    const ambassador = [s.ambassadorAt, ambassadorAt].filter(Boolean).sort()[0] ?? null
    return { lessons: merged, logs, ambassadorAt: ambassador, lastSyncedAt: new Date().toISOString() }
  })
}

export function exportData() {
  const { theme, ...data } = state
  return JSON.stringify({ app: 'digital-safety-ambassador', exportedAt: new Date().toISOString(), ...data }, null, 2)
}

export function resetAll() {
  const theme = state.theme
  setState({ ...initialState, theme })
}
