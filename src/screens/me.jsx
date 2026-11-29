import { useEffect, useState } from 'react'
import {
  Award, BarChart3, BookOpen, ChevronRight, CloudCheck, Download, Footprints, Lightbulb, LogOut, Mail, Megaphone,
  Moon, Pencil, Phone, RefreshCw, Smartphone, Sun, Trash2, Users,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { missions, supportContacts } from '@/content'
import { href } from '@/lib/router'
import { exportData, resetAll, saveProfile, selectStats, setTheme, useStore } from '@/lib/store'
import { currentUser, onAuthChange, pilotTotals, sendCode, signOut, syncEnabled, syncNow, verifyCode } from '@/lib/sync'
import { cn } from '@/lib/utils'

const pad = (n) => String(n).padStart(2, '0')

// ---------- grouped list primitives ----------

function Group({ title, footer, children }) {
  return (
    <section className="mt-8">
      <h2 className="label-mono mb-2.5 px-1 text-muted-foreground">{title}</h2>
      <div className="divide-y overflow-hidden rounded-2xl border bg-card">{children}</div>
      {footer && <p className="mt-2.5 px-1 text-sm leading-relaxed text-muted-foreground">{footer}</p>}
    </section>
  )
}

const rowClass = 'flex min-h-14 w-full items-center gap-3.5 px-4 py-3 text-left'

function Row({ icon: Icon, label, detail, value, href: to, onClick, destructive, chevron = true, children, ...props }) {
  const content = (
    <>
      {Icon && <Icon className={cn('size-5 shrink-0', destructive ? 'text-destructive' : 'text-muted-foreground')} strokeWidth={1.75} aria-hidden="true" />}
      <span className="min-w-0 flex-1">
        <span className={cn('block font-medium', destructive && 'text-destructive')}>{label}</span>
        {detail && <span className="block text-sm text-muted-foreground">{detail}</span>}
      </span>
      {value !== undefined && <span className="font-mono text-sm tabular-nums text-muted-foreground">{value}</span>}
      {children}
      {(to || onClick) && chevron && <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
    </>
  )
  if (to) return <a href={to} className={cn(rowClass, 'transition-colors hover:bg-accent')} {...props}>{content}</a>
  if (onClick) return <button type="button" onClick={onClick} className={cn(rowClass, 'transition-colors hover:bg-accent')} {...props}>{content}</button>
  return <div className={rowClass} {...props}>{content}</div>
}

// ---------- sections ----------

function Profile({ profile, isAmbassador }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(profile.name)
  const [unit, setUnit] = useState(profile.unit)

  if (editing) {
    return (
      <form className="mt-6 grid gap-4 rounded-2xl border bg-card p-5" onSubmit={(e) => {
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
    <div className="mt-6 flex items-center gap-4 rounded-2xl border bg-card p-4">
      <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-full bg-linear-135 from-violet to-spark text-xl font-semibold text-white">
        {profile.name.slice(0, 1).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-lg font-semibold tracking-tight">{profile.name}</p>
        {profile.unit && <p className="truncate text-sm text-muted-foreground">{profile.unit}</p>}
        <p className={cn('label-mono mt-1', isAmbassador ? 'text-highlight' : 'text-muted-foreground')}>{isAmbassador ? '★ Ambassador' : 'In training'}</p>
      </div>
      <Button variant="ghost" size="icon" onClick={() => setEditing(true)} aria-label="Edit profile"><Pencil className="size-4" /></Button>
    </div>
  )
}

function Achievements({ stats }) {
  const items = [
    { icon: Footprints, label: 'First step', done: stats.passed >= 1 },
    { icon: Award, label: 'Ambassador', done: stats.isAmbassador },
    { icon: Megaphone, label: 'First mission', done: stats.activities >= 1 },
    { icon: Users, label: '50 reached', done: stats.reach >= 50 },
    { icon: Lightbulb, label: 'Voice heard', done: stats.recommendations >= 1 },
    { icon: BookOpen, label: 'All missions', done: stats.missionsDone >= missions.length },
  ]
  const earned = items.filter((i) => i.done).length
  return (
    <section className="mt-8">
      <div className="mb-2.5 flex items-baseline justify-between px-1">
        <h2 className="label-mono text-muted-foreground">Achievements</h2>
        <span className="font-mono text-sm tabular-nums text-muted-foreground">{pad(earned)}/{pad(items.length)}</span>
      </div>
      <ul className="grid grid-cols-3 overflow-hidden rounded-2xl border bg-card">
        {items.map(({ icon: Icon, label, done }, index) => (
          <li key={label} className={cn('flex flex-col items-center gap-2 px-2 py-4 text-center',
            index % 3 && 'border-l', index >= 3 && 'border-t')}>
            <span className={cn('grid size-10 place-items-center rounded-full',
              done ? 'bg-spark/15 text-foreground' : 'bg-muted text-muted-foreground/60')}>
              <Icon className="size-[1.1rem]" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className={cn('text-sm font-medium leading-tight', !done && 'text-muted-foreground')}>{label}</span>
            <span className="sr-only">{done ? 'earned' : 'not yet earned'}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ThemeSegment({ theme }) {
  return (
    <div role="radiogroup" aria-label="Theme" className="flex rounded-full bg-muted p-1">
      {[['dark', 'Dark', Moon], ['light', 'Light', Sun]].map(([value, label, Icon]) => (
        <button key={value} type="button" role="radio" aria-checked={theme === value} onClick={() => setTheme(value)}
          className={cn('flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors',
            theme === value && 'bg-background text-foreground shadow-sm')}>
          <Icon className="size-3.5" aria-hidden="true" /> {label}
        </button>
      ))}
    </div>
  )
}

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function AccountGroup() {
  const [user, setUser] = useState(null)
  const [open, setOpen] = useState(false)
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
      <Group title="Account" footer="Online accounts are not switched on in this preview. Your progress and log stay on this phone.">
        <Row icon={Smartphone} label="Backup" value="This device" />
      </Group>
    )
  }

  if (user) {
    const synced = lastSyncedAt && new Date(lastSyncedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
    return (
      <>
        <Group title="Account">
          <Row icon={CloudCheck} label={user.email} detail={pending ? `${pending} waiting to send` : synced ? `Synced ${synced}` : 'Up to date'} />
          <Row icon={RefreshCw} label={busy ? 'Syncing…' : 'Sync now'} onClick={() => run(syncNow, 'Synced')} chevron={false} />
          <Row icon={LogOut} label="Sign out" onClick={() => run(signOut, 'Signed out')} chevron={false} />
        </Group>
        {totals && (
          <Group title="Pilot totals · coordinator">
            <dl className="grid grid-cols-3">
              {[['Participants', totals.participants], ['Ambassadors', totals.ambassadors], ['Active', totals.active_ambassadors], ['Activities', totals.activities], ['Reached', totals.reach], ['Ideas', totals.recommendations?.length ?? 0]].map(([label, value], index) => (
                <div key={label} className={cn('px-4 py-3', index % 3 && 'border-l', index >= 3 && 'border-t')}>
                  <dd className="text-2xl font-light tabular-nums">{value}</dd><dt className="text-xs text-muted-foreground">{label}</dt>
                </div>
              ))}
            </dl>
            <Row icon={BarChart3} label="Download totals" onClick={() => download('pilot-totals.json', JSON.stringify(totals, null, 2))} />
          </Group>
        )}
      </>
    )
  }

  return (
    <Group title="Account" footer="Sign in with a one-time email code to back up your progress and send your log to the pilot team.">
      <Row icon={Mail} label="Back up your progress" onClick={() => setOpen((o) => !o)} aria-expanded={open} />
      {open && (
        <form className="grid gap-3 p-4" onSubmit={(e) => {
          e.preventDefault()
          if (stage === 'email') run(async () => { await sendCode(email.trim()); setStage('code') }, 'Code sent. Check your email.')
          else run(async () => { await verifyCode(email.trim(), code.trim()); await syncNow() }, 'Signed in. Your progress is backed up.')
        }}>
          {stage === 'email' ? (
            <div className="grid gap-2"><Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          ) : (
            <div className="grid gap-2"><Label htmlFor="code">6-digit code sent to {email}</Label>
              <Input id="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={8} value={code}
                onChange={(e) => setCode(e.target.value)} className="font-mono text-xl tracking-[0.4em]" />
              <button type="button" className="w-fit text-sm font-medium text-highlight" onClick={() => setStage('email')}>Use a different email</button></div>
          )}
          <Button type="submit" disabled={busy}>{stage === 'email' ? 'Send code' : 'Sign in'}</Button>
        </form>
      )}
    </Group>
  )
}

export function Me() {
  const state = useStore((s) => s)
  const stats = selectStats(state)

  return (
    <div>
      <h1 tabIndex={-1} className="pt-2 text-[2.6rem] font-semibold outline-none sm:text-5xl">Me</h1>
      <Profile profile={state.profile} isAmbassador={stats.isAmbassador} />
      <Achievements stats={stats} />

      <Group title="Learning">
        <Row icon={BookOpen} label="Lessons" value={`${pad(stats.passed)}/${pad(stats.total)}`} href={href('learn')} />
        <Row icon={Award} label="Certificate" value={stats.isAmbassador ? 'Ready' : 'Locked'} href={href('ambassador')} />
        <Row icon={Megaphone} label="Activity log" value={`${stats.reach} reached`} href={href('log')} />
      </Group>

      <Group title="Preferences">
        <Row icon={state.theme === 'light' ? Sun : Moon} label="Appearance"><ThemeSegment theme={state.theme} /></Row>
      </Group>

      <AccountGroup />

      <Group title="Privacy and data" footer="We store your name, group, lesson scores and activity log. Logs never include names, numbers or photos of people you reach.">
        <Row icon={Download} label="Download my data" onClick={() => download('my-digital-safety-data.json', exportData())} chevron={false} />
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button type="button" className={cn(rowClass, 'transition-colors hover:bg-accent')}>
              <Trash2 className="size-5 shrink-0 text-destructive" strokeWidth={1.75} aria-hidden="true" />
              <span className="flex-1 font-medium text-destructive">Erase from this device</span>
            </button>
          </AlertDialogTrigger>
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
      </Group>

      <Group title="Support">
        {supportContacts.map((contact) => (
          <Row key={contact.label} icon={Phone} label={contact.label} detail={contact.detail} value={contact.value}
            {...(contact.href ? { href: contact.href } : {})} />
        ))}
      </Group>

      <p className="label-mono mt-10 text-center text-muted-foreground">Digital Safety Ambassador · KGGA pilot · v{__APP_VERSION__}</p>
    </div>
  )
}
