import { useEffect, useState } from 'react'
import {
  Award, BarChart3, BookOpen, Check, CloudCheck, Download, Footprints, Lightbulb, LogOut, Mail, Megaphone,
  Moon, RefreshCw, Smartphone, Sun, Trash2, Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { IconTile } from '@/components/icon-tile'
import { PageHeader, SectionTitle } from '@/components/page-header'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { lessons, missions } from '@/content'
import { lessonIcon } from '@/lib/icons'
import { href } from '@/lib/router'
import { exportData, isPassed, resetAll, saveProfile, selectStats, setTheme, useStore } from '@/lib/store'
import { currentUser, onAuthChange, pilotTotals, sendCode, signOut, syncEnabled, syncNow, verifyCode } from '@/lib/sync'
import { cn } from '@/lib/utils'

function ProfileCard({ profile, isAmbassador }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(profile.name)
  const [unit, setUnit] = useState(profile.unit)

  if (editing) {
    return (
      <form className="grid gap-4 rounded-3xl border bg-card p-5" onSubmit={(e) => {
        e.preventDefault()
        if (!name.trim()) return
        saveProfile({ name, unit }); setEditing(false); toast.success('Profile updated')
      }}>
        <div className="grid gap-2"><Label htmlFor="edit-name">Name</Label><Input id="edit-name" required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="grid gap-2"><Label htmlFor="edit-unit">Guide unit or group</Label><Input id="edit-unit" maxLength={60} value={unit} onChange={(e) => setUnit(e.target.value)} /></div>
        <div className="flex gap-2"><Button type="submit">Save</Button><Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button></div>
      </form>
    )
  }
  return (
    <div className="flex items-center gap-4 rounded-3xl border bg-card p-5">
      <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary font-display text-2xl font-extrabold text-primary-foreground shadow-[0_8px_30px_-10px_var(--glow)]">
        {profile.name.slice(0, 1).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-xl font-bold">{profile.name}</p>
        {profile.unit && <p className="truncate text-sm text-muted-foreground">{profile.unit}</p>}
        <div className="mt-1.5">{isAmbassador ? <Badge variant="highlight"><Award /> Ambassador</Badge> : <Badge variant="outline" className="text-muted-foreground">In training</Badge>}</div>
      </div>
      <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>Edit</Button>
    </div>
  )
}

function Achievements({ stats }) {
  const items = [
    { icon: Footprints, label: 'First step', detail: 'Pass a lesson', done: stats.passed >= 1 },
    { icon: Award, label: 'Ambassador', detail: 'Pass all 5', done: stats.isAmbassador },
    { icon: Megaphone, label: 'First mission', detail: 'Log an activity', done: stats.activities >= 1 },
    { icon: Users, label: 'Reach 50', detail: `${Math.min(stats.reach, 50)}/50 people`, done: stats.reach >= 50 },
    { icon: Lightbulb, label: 'Voice heard', detail: 'Share an idea', done: stats.recommendations >= 1 },
    { icon: BookOpen, label: 'All missions', detail: `${stats.missionsDone}/${missions.length} led`, done: stats.missionsDone >= missions.length },
  ]
  return (
    <ul className="grid grid-cols-3 gap-3">
      {items.map(({ icon, label, detail, done }) => (
        <li key={label} className={cn('flex flex-col items-center gap-2 rounded-2xl border bg-card p-3 text-center', !done && 'opacity-55')}>
          <IconTile icon={icon} size="sm" active={done} />
          <span className="text-sm font-bold leading-tight">{label}</span>
          <span className="text-xs text-muted-foreground">{done ? 'Earned' : detail}</span>
        </li>
      ))}
    </ul>
  )
}

function SyncCard() {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [stage, setStage] = useState('email')
  const [busy, setBusy] = useState(false)
  const [totals, setTotals] = useState(null)
  const lastSyncedAt = useStore((s) => s.lastSyncedAt)
  const pending = useStore((s) => selectStats(s).pending)

  useEffect(() => {
    if (!syncEnabled) return
    let unsubscribe = () => {}
    currentUser().then(setUser).catch(() => {})
    onAuthChange(setUser).then((fn) => { unsubscribe = fn })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (user) pilotTotals().then(setTotals).catch(() => setTotals(null))
    else setTotals(null)
  }, [user])

  async function run(action, success) {
    setBusy(true)
    try {
      await action()
      if (success) toast.success(success)
    } catch (error) {
      toast.error(error?.message || 'Something went wrong. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  if (!syncEnabled) {
    return (
      <div className="flex gap-3 rounded-2xl border bg-card p-4">
        <Smartphone className="mt-0.5 size-5 shrink-0 text-highlight" aria-hidden="true" />
        <div>
          <p className="font-semibold">Saved on this device</p>
          <p className="text-sm leading-relaxed text-muted-foreground">Online accounts are not switched on in this preview. Your progress and log stay on this phone.</p>
        </div>
      </div>
    )
  }

  if (user) {
    return (
      <div className="grid gap-4">
        <div className="grid gap-3 rounded-2xl border bg-card p-4">
          <div className="flex items-center gap-3">
            <CloudCheck className="size-5 shrink-0 text-success" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{user.email}</p>
              <p className="text-sm text-muted-foreground">
                {pending ? `${pending} waiting to send` : 'Up to date'}
                {lastSyncedAt && ` · last synced ${new Date(lastSyncedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}`}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" disabled={busy} onClick={() => run(syncNow, 'Synced')}><RefreshCw className={cn(busy && 'animate-spin')} /> Sync now</Button>
            <Button variant="ghost" disabled={busy} onClick={() => run(signOut, 'Signed out')}><LogOut /> Sign out</Button>
          </div>
        </div>
        {totals && (
          <div className="rounded-2xl border border-primary/30 bg-primary/6 p-4">
            <p className="mb-3 flex items-center gap-2 font-semibold"><BarChart3 className="size-5 text-highlight" aria-hidden="true" /> Pilot totals (coordinator)</p>
            <dl className="grid grid-cols-3 gap-3 text-center">
              {[['Participants', totals.participants], ['Ambassadors', totals.ambassadors], ['Active', totals.active_ambassadors], ['Activities', totals.activities], ['Reached', totals.reach], ['Ideas', totals.recommendations?.length ?? 0]].map(([label, value]) => (
                <div key={label}><dd className="font-display text-2xl font-bold tabular-nums">{value}</dd><dt className="text-xs text-muted-foreground">{label}</dt></div>
              ))}
            </dl>
            <Button variant="link" className="mt-2 h-auto px-0" onClick={() => download('pilot-totals.json', JSON.stringify(totals, null, 2))}><Download /> Download totals</Button>
          </div>
        )}
      </div>
    )
  }

  return (
    <form className="grid gap-3 rounded-2xl border bg-card p-4" onSubmit={(e) => {
      e.preventDefault()
      if (stage === 'email') run(async () => { await sendCode(email.trim()); setStage('code') }, 'Code sent. Check your email.')
      else run(async () => { await verifyCode(email.trim(), code.trim()); await syncNow() }, 'Signed in. Your progress is backed up.')
    }}>
      <p className="font-semibold">Back up your progress</p>
      <p className="-mt-2 text-sm leading-relaxed text-muted-foreground">Sign in with a one-time email code to save your progress online and send your activity log to the pilot team.</p>
      {stage === 'email' ? (
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      ) : (
        <div className="grid gap-2">
          <Label htmlFor="code">6-digit code sent to {email}</Label>
          <Input id="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={8} value={code} onChange={(e) => setCode(e.target.value)} className="font-display text-xl tracking-[0.3em]" />
          <button type="button" className="w-fit text-sm font-semibold text-highlight" onClick={() => setStage('email')}>Use a different email</button>
        </div>
      )}
      <Button type="submit" disabled={busy}><Mail /> {stage === 'email' ? 'Send code' : 'Sign in'}</Button>
    </form>
  )
}

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Me() {
  const state = useStore((s) => s)
  const stats = selectStats(state)

  return (
    <div>
      <PageHeader eyebrow="Improve" title="Me" />
      <ProfileCard profile={state.profile} isAmbassador={stats.isAmbassador} />

      <SectionTitle>Achievements</SectionTitle>
      <Achievements stats={stats} />

      <SectionTitle action={<a className="text-sm font-semibold text-highlight" href={href('learn')}>Open lessons</a>}>Learning</SectionTitle>
      <ul className="rounded-2xl border bg-card p-1.5">
        {lessons.map((lesson) => {
          const record = state.lessons[lesson.id]
          const Icon = lessonIcon(lesson.icon)
          return (
            <li key={lesson.id}>
              <a href={href(`learn/${lesson.id}`)} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-accent">
                <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="flex-1 font-semibold">{lesson.title}</span>
                {isPassed(record)
                  ? <span className="flex items-center gap-1 text-sm font-bold text-success"><Check className="size-4" aria-hidden="true" /> {record.bestScore}/3</span>
                  : <span className="text-sm text-muted-foreground">{record ? `${record.bestScore}/3` : 'To do'}</span>}
              </a>
            </li>
          )
        })}
      </ul>

      <SectionTitle>Appearance</SectionTitle>
      <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-1 rounded-2xl border bg-card p-1.5">
        {[['dark', 'Dark', Moon], ['light', 'Light', Sun]].map(([value, label, Icon]) => (
          <button key={value} role="radio" aria-checked={state.theme === value} onClick={() => setTheme(value)}
            className={cn('flex h-11 items-center justify-center gap-2 rounded-xl font-semibold text-muted-foreground transition-colors',
              state.theme === value && 'bg-primary text-primary-foreground')}>
            <Icon className="size-4" aria-hidden="true" /> {label}
          </button>
        ))}
      </div>

      <SectionTitle>Account and sync</SectionTitle>
      <SyncCard />

      <SectionTitle>Your data</SectionTitle>
      <div className="grid gap-3 rounded-2xl border bg-card p-4">
        <ul className="grid gap-1.5 text-sm leading-relaxed text-muted-foreground">
          <li>We store your name, group, lesson scores and activity log. Nothing else.</li>
          <li>Activity logs never include names, numbers or photos of people you reach.</li>
          <li>You can download or erase your data at any time.</li>
        </ul>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => download('my-digital-safety-data.json', exportData())}><Download /> Download my data</Button>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="ghost" className="text-destructive"><Trash2 /> Erase from this device</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Erase everything on this device?</AlertDialogTitle>
                <AlertDialogDescription>
                  Your profile, lesson progress and activity log will be removed from this phone.
                  {syncEnabled ? ' Anything already synced stays in your online account.' : ' This cannot be undone.'}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={() => { if (syncEnabled) signOut().catch(() => {}); resetAll(); window.location.hash = '' }}>Erase</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">Digital Safety Ambassador · KGGA pilot · v{__APP_VERSION__}</p>
    </div>
  )
}
