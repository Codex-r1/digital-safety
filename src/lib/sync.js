import { applyRemote, getState } from '@/lib/store'

// Optional online sync through Supabase. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
// and run supabase/schema.sql. Without them, the app stays fully on the device.

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
export const syncEnabled = Boolean(url && anonKey)

let clientPromise
function client() {
  if (!syncEnabled) throw new Error('Sync is not configured')
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true } }),
  )
  return clientPromise
}

function check({ data, error }) {
  if (error) throw error
  return data
}

export async function currentUser() {
  if (!syncEnabled) return null
  const sb = await client()
  const { data } = await sb.auth.getSession()
  return data.session?.user ?? null
}

export async function onAuthChange(callback) {
  if (!syncEnabled) return () => {}
  const sb = await client()
  const { data } = sb.auth.onAuthStateChange((_event, session) => callback(session?.user ?? null))
  return () => data.subscription.unsubscribe()
}

/** Sends a 6-digit sign-in code by email. The Supabase email template must include {{ .Token }}. */
export async function sendCode(email) {
  const sb = await client()
  check(await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } }))
}

export async function verifyCode(email, token) {
  const sb = await client()
  return check(await sb.auth.verifyOtp({ email, token, type: 'email' })).user
}

export async function signOut() {
  const sb = await client()
  check(await sb.auth.signOut())
}

let running = null
/** Pulls the latest server copy, merges it, then pushes local changes. Safe to call often. */
export function syncNow() {
  running ??= doSync().finally(() => { running = null })
  return running
}

async function doSync() {
  if (!syncEnabled || !navigator.onLine) return { status: 'offline' }
  const sb = await client()
  const user = (await sb.auth.getSession()).data.session?.user
  if (!user) return { status: 'signed-out' }

  const [remoteProfile, remoteLessons, remoteLogs] = await Promise.all([
    sb.from('profiles').select('ambassador_at').eq('id', user.id).maybeSingle().then(check),
    sb.from('lesson_progress').select('lesson_id, best_score, attempts, completed_at').then(check),
    sb.from('activity_logs').select('id, mission_id, activity_date, activity_type, reach, commitment, feedback, created_at').then(check),
  ])
  applyRemote({
    ambassadorAt: remoteProfile?.ambassador_at,
    lessons: Object.fromEntries(remoteLessons.map((row) => [row.lesson_id, {
      bestScore: row.best_score, attempts: row.attempts, completedAt: row.completed_at,
    }])),
    logs: remoteLogs.map((row) => ({
      id: row.id, missionId: row.mission_id, date: row.activity_date, type: row.activity_type,
      reach: row.reach, commitment: row.commitment ?? '', feedback: row.feedback ?? '', createdAt: row.created_at,
    })),
  })

  const s = getState()
  if (s.profile) {
    check(await sb.from('profiles').upsert({
      id: user.id, display_name: s.profile.name, unit: s.profile.unit || null, ambassador_at: s.ambassadorAt,
    }))
  }
  const lessonRows = Object.entries(s.lessons).map(([lessonId, record]) => ({
    user_id: user.id, lesson_id: lessonId, best_score: record.bestScore, attempts: record.attempts, completed_at: record.completedAt,
  }))
  if (lessonRows.length) check(await sb.from('lesson_progress').upsert(lessonRows, { onConflict: 'user_id,lesson_id' }))

  const pending = s.logs.filter((log) => !log.synced)
  if (pending.length) {
    check(await sb.from('activity_logs').upsert(pending.map((log) => ({
      id: log.id, user_id: user.id, mission_id: log.missionId, activity_date: log.date, activity_type: log.type,
      reach: log.reach, commitment: log.commitment || null, feedback: log.feedback || null, created_at: log.createdAt,
    })), { onConflict: 'id', ignoreDuplicates: true }))
  }
  applyRemote({ syncedIds: pending.map((log) => log.id) })
  return { status: 'synced', sent: pending.length }
}

/** Aggregate pilot totals. Only works for accounts listed in the coordinators table. */
export async function pilotTotals() {
  if (!syncEnabled) return null
  const sb = await client()
  const { data, error } = await sb.rpc('pilot_totals')
  return error ? null : data
}
