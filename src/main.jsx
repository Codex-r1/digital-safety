import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDownRight, ArrowRight, BookOpen, Compass, NotebookPen, ShieldCheck } from 'lucide-react'
import { Button } from './components/button'
import { lessons, mission } from './content'
import './styles.css'

const navigation = [
  ['learn', 'Learn', BookOpen],
  ['missions', 'Missions', Compass],
  ['log', 'Activity log', NotebookPen],
]

function currentPage() {
  return window.location.hash.slice(1) || 'home'
}

function Lesson({ lesson, completed, onComplete }) {
  const [choice, setChoice] = useState(null)
  const [feedback, setFeedback] = useState('')
  return (
    <article className="reading">
      <a href="#learn">← All lessons</a>
      <p className="eyebrow">{lesson.topic}</p>
      <h1>{lesson.title}</h1>
      <p>{lesson.reading}</p>
      <form onSubmit={(event) => {
        event.preventDefault()
        if (choice === lesson.answer) {
          onComplete()
          setFeedback('Correct. You can now try the group mission.')
        } else {
          setFeedback('Try again. Think about how you can verify the message independently.')
        }
      }}>
        <fieldset>
          <legend>{lesson.question}</legend>
          {lesson.choices.map((label, index) => (
            <label className="choice" key={label}>
              <input type="radio" name="answer" required checked={choice === index}
                onChange={() => { setChoice(index); setFeedback('') }} /> {label}
            </label>
          ))}
        </fieldset>
        <Button type="submit">Check answer</Button>
        <p role="status">{feedback || (completed ? 'Lesson completed in this session.' : '')}</p>
      </form>
      {completed && <Button asChild variant="outline"><a href="#missions">Try the mission <ArrowRight size={17} /></a></Button>}
    </article>
  )
}

function App() {
  const [page, setPage] = useState(currentPage)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    const handleNavigation = () => setPage(currentPage())
    window.addEventListener('hashchange', handleNavigation)
    return () => window.removeEventListener('hashchange', handleNavigation)
  }, [])

  useEffect(() => {
    const heading = document.querySelector('main h1')
    if (!heading) return
    heading.tabIndex = -1
    if (page !== 'home') heading.focus()
    document.title = `${heading.textContent} | Digital Safety Ambassador`
  }, [page])

  return (
    <>
      <a className="skip" href="#main" onClick={(event) => {
        event.preventDefault()
        document.getElementById('main').focus()
      }}>Skip to content</a>
      <header className="site-header">
        <div className="wrap header-inner">
          <a className="brand" href="#home"><ShieldCheck aria-hidden="true" /> Digital Safety<br /> Ambassador</a>
          <nav aria-label="Main navigation">
            {navigation.map(([id, label, Icon]) => (
              <a href={`#${id}`} key={id} aria-current={page === id ? 'page' : undefined}
                className={id === 'learn' && page.startsWith('lesson/') ? 'active' : undefined}>
                <Icon size={17} aria-hidden="true" /> {label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="wrap">
        {page === 'home' && <>
          <section className="hero">
            <div className="hero-copy">
              <p className="eyebrow">A field guide to digital safety</p>
              <h1>Safer online,<br /><em>together.</em></h1>
              <p>Build practical online safety skills, then share what you learn with your Guide unit or community.</p>
              <Button asChild><a href="#learn">Explore the lessons <ArrowRight size={18} aria-hidden="true" /></a></Button>
            </div>
            <aside className="field-note">
              <div className="stamp" aria-hidden="true"><ShieldCheck strokeWidth={1.2} /></div>
              <div>
                <p className="eyebrow">Try it with your group</p>
                <h2>Pause before you tap.</h2>
                <a href="#missions">Open the mission <ArrowDownRight size={18} aria-hidden="true" /></a>
              </div>
            </aside>
          </section>
          <section className="index">
            <h2>Inside the guide</h2>
            <div className="index-grid">
              {[
                ['learn', 'Learn', 'Practise with a short lesson and quiz.', BookOpen],
                ['missions', 'Take action', 'Lead a discussion in your Guide unit.', Compass],
                ['log', 'Record your reach', 'Preview what an advocacy log will track.', NotebookPen],
              ].map(([id, title, description, Icon]) => (
                <a className="index-link" key={id} href={`#${id}`}>
                  <Icon aria-hidden="true" size={22} /><strong>{title}</strong>
                  <span>{description}</span><ArrowRight size={19} aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        </>}
        {page === 'learn' && <section className="reading">
          <h1>Learn</h1>
          <p>{completed ? '1 sample lesson completed in this session.' : 'Try the sample lesson and its short quiz.'}</p>
          <ul className="lesson-list">
            {lessons.map((lesson) => <li key={lesson.id}>
              <div><small>{lesson.topic}</small><strong>{lesson.title}</strong></div>
              {lesson.reading
                ? <Button asChild variant="outline"><a href={`#lesson/${lesson.id}`}>{completed ? 'Review' : 'Open lesson'}</a></Button>
                : <span className="muted">Planned</span>}
            </li>)}
          </ul>
        </section>}
        {page === 'lesson/phishing' && <Lesson lesson={lessons[0]} completed={completed} onComplete={() => setCompleted(true)} />}
        {page === 'missions' && <article className="reading">
          <p className="eyebrow">Group mission</p><h1>{mission.title}</h1>
          <p>{mission.introduction}</p>
          <ol className="steps">{mission.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          <Button asChild><a href="#log">Preview the activity log <ArrowRight size={17} aria-hidden="true" /></a></Button>
        </article>}
        {page === 'log' && <section className="reading">
          <h1>Activity log</h1><p>This preview shows what the pilot log will record.</p>
          <dl className="log-preview">
            <div><dt>Mission</dt><dd>Pause before you tap</dd></div>
            <div><dt>Activity type</dt><dd>Guide unit discussion</dd></div>
            <div><dt>Date</dt><dd>Example only</dd></div>
            <div><dt>Estimated reach</dt><dd>12 participants</dd></div>
            <div><dt>Group action</dt><dd>Verify urgent requests through a trusted channel.</dd></div>
          </dl>
          <p className="muted">This preview uses sample information. Pilot submissions will be connected to participant accounts.</p>
        </section>}
        {!['home', 'learn', 'lesson/phishing', 'missions', 'log'].includes(page) && (
          <section className="reading"><h1>Page unavailable</h1><a href="#home">Back to the guide</a></section>
        )}
      </main>
      <footer className="wrap">Digital Safety Ambassador <span>Development preview</span></footer>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('Offline setup unavailable', error)
    })
  })
}
