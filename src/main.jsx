import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { toast } from 'sonner'
import { AppShell } from '@/components/app-shell'
import { Toaster } from '@/components/ui/sonner'
import { useRoute } from '@/lib/router'
import { useStore } from '@/lib/store'
import { syncEnabled, syncNow } from '@/lib/sync'
import { Ambassador } from '@/screens/ambassador'
import { Home } from '@/screens/home'
import { Learn } from '@/screens/learn'
import { Lesson } from '@/screens/lesson'
import { Log } from '@/screens/log'
import { LogNew } from '@/screens/log-new'
import { Me } from '@/screens/me'
import { Mission } from '@/screens/mission'
import { Missions } from '@/screens/missions'
import { Welcome } from '@/screens/welcome'
import './index.css'

const titles = { home: 'Home', learn: 'Learn', missions: 'Missions', log: 'Activity log', me: 'Me', ambassador: 'Certificate' }

function Screen({ section, id, extra }) {
  switch (section) {
    case 'home': return <Home />
    case 'learn': return id ? <Lesson key={id} id={id} /> : <Learn />
    case 'ambassador': return <Ambassador />
    case 'missions': return id ? <Mission id={id} /> : <Missions />
    case 'log': return id === 'new' ? <LogNew key={extra ?? ''} missionId={extra} /> : <Log />
    case 'me': return <Me />
    default: return (
      <div className="py-16 text-center">
        <h1 tabIndex={-1} className="text-3xl font-bold outline-none">Page not found</h1>
        <a className="mt-4 inline-block font-semibold text-highlight underline" href="#/home">Back home</a>
      </div>
    )
  }
}

function useTheme() {
  const theme = useStore((s) => s.theme)
  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f8f5ee' : '#11141f')
  }, [theme])
  return theme
}

function useAutoSync() {
  const logCount = useStore((s) => s.logs.length)
  const lessonCount = useStore((s) => Object.keys(s.lessons).length)
  useEffect(() => {
    if (!syncEnabled) return
    const run = () => syncNow().catch(() => {})
    run()
    window.addEventListener('online', run)
    return () => window.removeEventListener('online', run)
  }, [logCount, lessonCount])
}

function App() {
  const route = useRoute()
  const theme = useTheme()
  const profile = useStore((s) => s.profile)
  const [section, id, extra] = route.split('/')
  useAutoSync()

  useEffect(() => {
    window.scrollTo({ top: 0 })
    if (!profile) return
    const heading = document.querySelector('main h1')
    if (heading && section !== 'home') heading.focus({ preventScroll: true })
    document.title = `${titles[section] ?? 'Digital Safety Ambassador'} · Digital Safety Ambassador`
  }, [route, profile, section])

  return (
    <>
      {profile
        ? <AppShell section={section} immersive={section === 'learn' && Boolean(id)}><Screen section={section} id={id} extra={extra} /></AppShell>
        : <Welcome />}
      <Toaster theme={theme} />
    </>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)

// Offline support. A new version waits until the person chooses to refresh.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js')
      let refreshRequested = false
      const offerUpdate = (worker) => toast('A new version is ready', {
        duration: Infinity,
        action: { label: 'Refresh', onClick: () => { refreshRequested = true; worker.postMessage('SKIP_WAITING') } },
      })
      if (registration.waiting && navigator.serviceWorker.controller) offerUpdate(registration.waiting)
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(worker)
        })
      })
      // Only reload when the person asked for the update (not when the first worker takes control).
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshRequested) { refreshRequested = false; window.location.reload() }
      })
    } catch (error) {
      console.warn('Offline setup unavailable', error)
    }
  })
}
