import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Award, Check, Compass, Eye, RotateCcw, X } from 'lucide-react'
import { pad } from '@/components/page-header'
import { ProgressRing } from '@/components/progress-ring'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { lessons, missions, PASS_MARK } from '@/content'
import { go, href } from '@/lib/router'
import { recordQuiz } from '@/lib/store'
import { cn } from '@/lib/utils'

const kinds = {
  idea: { label: 'Key idea', dot: 'bg-brand' },
  flags: { label: 'Warning signs', dot: 'bg-destructive' },
  do: { label: 'What to do', dot: 'bg-success' },
  story: { label: 'Think it through', dot: 'bg-spark' },
}

function Kind({ kind }) {
  return (
    <p className="label-mono flex items-center gap-2 text-muted-foreground">
      <span className={cn('size-2 rounded-full', kinds[kind].dot)} aria-hidden="true" /> {kinds[kind].label}
    </p>
  )
}

function LearningCard({ card }) {
  const [revealed, setRevealed] = useState(false)
  return (
    <div>
      <Kind kind={card.kind} />
      <h2 className="mt-4 text-[2.1rem] font-semibold sm:text-4xl">{card.title}</h2>
      {card.body && (
        <p className={cn('mt-5 text-[1.15rem] leading-relaxed', card.kind === 'story' && 'border-l-2 border-spark pl-5')}>{card.body}</p>
      )}
      {card.points && (
        <ol className="mt-6 border-t">
          {card.points.map((point, index) => (
            <li key={point} className="flex gap-4 border-b py-4 text-[1.05rem] leading-relaxed">
              <span className={cn('pt-0.5 font-mono text-sm tabular-nums', card.kind === 'flags' ? 'text-destructive' : 'text-highlight')} aria-hidden="true">
                {card.kind === 'flags' ? '!' : pad(index + 1)}
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ol>
      )}
      {card.reveal && (
        revealed
          ? <div className="mt-6 rounded-2xl bg-success/10 p-5 leading-relaxed animate-in fade-in-0" role="status">
              <p className="label-mono mb-2 text-success">A good response</p>
              {card.reveal}
            </div>
          : <Button variant="outline" className="mt-6" onClick={() => setRevealed(true)}><Eye /> Show a good response</Button>
      )}
    </div>
  )
}

function Question({ item, index, total, selected, checked, onSelect }) {
  const correct = selected === item.answer
  return (
    <div>
      <p className="label-mono text-muted-foreground">Question {pad(index + 1)} / {pad(total)}</p>
      <h2 id={`q-${index}`} className="mt-4 text-[1.75rem] font-semibold leading-tight sm:text-3xl">{item.question}</h2>
      <RadioGroup aria-labelledby={`q-${index}`} className="mt-6 gap-2.5" value={selected === null ? '' : String(selected)}
        onValueChange={(value) => onSelect(Number(value))} disabled={checked}>
        {item.choices.map((choice, choiceIndex) => {
          const isAnswer = checked && choiceIndex === item.answer
          const isWrongPick = checked && choiceIndex === selected && !correct
          return (
            <RadioGroupItem key={choice} value={String(choiceIndex)}
              className={cn(
                'group flex min-h-16 w-full items-center gap-4 rounded-2xl border bg-card px-4 py-3.5 text-left text-[1.05rem] transition-colors',
                'hover:border-foreground/30 data-[state=checked]:border-foreground data-[state=checked]:ring-1 data-[state=checked]:ring-foreground disabled:cursor-default',
                isAnswer && 'border-success bg-success/10 ring-1 ring-success data-[state=checked]:border-success data-[state=checked]:ring-success',
                isWrongPick && 'border-destructive bg-destructive/10 ring-1 ring-destructive data-[state=checked]:border-destructive data-[state=checked]:ring-destructive',
                checked && !isAnswer && !isWrongPick && 'opacity-50',
              )}>
              <span className={cn('grid size-8 shrink-0 place-items-center rounded-full border font-mono text-sm',
                'group-data-[state=checked]:border-foreground group-data-[state=checked]:bg-foreground group-data-[state=checked]:text-background',
                isAnswer && 'border-success bg-success text-background group-data-[state=checked]:border-success group-data-[state=checked]:bg-success',
                isWrongPick && 'border-destructive bg-destructive text-white group-data-[state=checked]:border-destructive group-data-[state=checked]:bg-destructive')}>
                {isAnswer ? <Check className="size-4" strokeWidth={2.5} /> : isWrongPick ? <X className="size-4" strokeWidth={2.5} /> : String.fromCharCode(65 + choiceIndex)}
              </span>
              <span>{choice}</span>
            </RadioGroupItem>
          )
        })}
      </RadioGroup>
      <div role="status" aria-live="polite">
        {checked && (
          <div className="mt-6 animate-in fade-in-0 slide-in-from-bottom-2 border-t pt-5 leading-relaxed">
            <p className={cn('mb-2 text-lg font-semibold', correct ? 'text-success' : 'text-destructive')}>{correct ? 'Correct' : 'Not quite'}</p>
            <p className="text-[1.05rem]">{item.explain}</p>
          </div>
        )}
      </div>
    </div>
  )
}

function Result({ lesson, score, outcome, onRetry }) {
  const passed = score >= PASS_MARK
  const next = lessons.find((l) => l.number === lesson.number + 1)
  const mission = missions.find((m) => m.lessonId === lesson.id)
  return (
    <div className="flex flex-col items-center pt-6 text-center">
      <ProgressRing value={score} max={3} size={148} stroke={4} tone={passed ? 'var(--success)' : 'var(--brand)'}>
        <span className="text-5xl font-light tracking-tight tabular-nums">{score}<span className="text-muted-foreground">/3</span></span>
      </ProgressRing>
      <h2 tabIndex={-1} className="mt-8 text-[2.1rem] font-semibold outline-none sm:text-4xl">
        {outcome?.becameAmbassador ? 'You’re an Ambassador' : passed ? 'Lesson complete' : 'Almost there'}
      </h2>
      <p className="mt-3 max-w-sm text-[1.1rem] leading-relaxed text-muted-foreground">
        {outcome?.becameAmbassador
          ? 'You’ve completed all five lessons. Your certificate is ready and every mission is unlocked.'
          : passed
            ? `Nice work. You’ve unlocked the “${mission?.title}” mission.`
            : `You need ${PASS_MARK} correct answers. Look over the cards again, then retry the quiz.`}
      </p>
      <div className="mt-10 grid w-full max-w-sm gap-3">
        {outcome?.becameAmbassador && <Button asChild size="lg"><a href={href('ambassador')}><Award /> View your certificate</a></Button>}
        {!passed && <Button size="lg" onClick={onRetry}><RotateCcw /> Try again</Button>}
        {passed && !outcome?.becameAmbassador && next && <Button asChild size="lg"><a href={href(`learn/${next.id}`)}>Next lesson <ArrowRight /></a></Button>}
        {passed && mission && <Button asChild size="lg" variant="outline"><a href={href(`missions/${mission.id}`)}><Compass /> Open the mission</a></Button>}
        <Button asChild variant="ghost"><a href={href('learn')}>Back to lessons</a></Button>
      </div>
    </div>
  )
}

export function Lesson({ id }) {
  const lesson = lessons.find((l) => l.id === id)
  const steps = useMemo(() => lesson ? [
    { type: 'intro' },
    ...lesson.cards.map((card) => ({ type: 'card', card })),
    ...lesson.quiz.map((item, index) => ({ type: 'quiz', item, index })),
    { type: 'result' },
  ] : [], [lesson])
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState([])
  const [checked, setChecked] = useState(false)
  const [outcome, setOutcome] = useState(null)
  const topRef = useRef(null)

  useEffect(() => {
    window.scrollTo({ top: 0 })
    topRef.current?.focus({ preventScroll: true })
  }, [step])

  if (!lesson) return <p>Lesson not found. <a className="text-highlight underline" href={href('learn')}>Back to lessons</a></p>

  const current = steps[step]
  const score = answers.filter((answer, index) => answer === lesson.quiz[index].answer).length
  const total = steps.length - 1
  const selected = current.type === 'quiz' ? answers[current.index] ?? null : null

  function next() {
    if (current.type === 'quiz' && !checked) { setChecked(true); return }
    setChecked(false)
    if (current.type === 'quiz' && current.index === lesson.quiz.length - 1) setOutcome(recordQuiz(lesson.id, score))
    setStep((s) => Math.min(s + 1, steps.length - 1))
  }

  function retry() {
    setAnswers([]); setChecked(false); setOutcome(null)
    setStep(steps.findIndex((s) => s.type === 'quiz'))
  }

  return (
    <div>
      <div className="no-print sticky top-0 z-30 -mx-5 mb-8 flex items-center gap-4 bg-background/80 px-5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl lg:-mx-12 lg:px-12">
        <button type="button" onClick={() => go('learn')} aria-label="Close lesson"
          className="glass grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground">
          <X className="size-5" />
        </button>
        <div className="flex flex-1 gap-1" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step}>
          {steps.slice(1).map((s, index) => (
            <span key={index} className={cn('h-1 flex-1 rounded-full transition-colors duration-300',
              index < step ? (s.type === 'quiz' || s.type === 'result' ? 'bg-success' : 'bg-brand') : 'bg-muted')} />
          ))}
        </div>
        <span className="font-mono text-sm tabular-nums text-muted-foreground">{pad(step)}/{pad(total)}</span>
      </div>

      <div ref={topRef} tabIndex={-1} className="outline-none" key={step}>
        <div className="animate-in fade-in-0 slide-in-from-right-3 duration-300">
          {current.type === 'intro' && (
            <div className="pt-6">
              <p className="label-mono text-highlight">Lesson {pad(lesson.number)} · {lesson.topic}</p>
              <h1 className="mt-4 text-[2.9rem] font-semibold sm:text-6xl">{lesson.title}</h1>
              <p className="mt-5 text-[1.15rem] leading-relaxed text-muted-foreground">{lesson.summary}</p>
              <dl className="mt-8 grid grid-cols-3 border-y">
                {[[lesson.minutes, 'minutes'], [lesson.cards.length, 'cards'], [lesson.quiz.length, 'questions']].map(([value, label], index) => (
                  <div key={label} className={cn('py-4', index ? 'border-l pl-4' : '')}>
                    <dd className="text-3xl font-light tabular-nums">{value}</dd>
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                  </div>
                ))}
              </dl>
            </div>
          )}
          {current.type === 'card' && <LearningCard card={current.card} />}
          {current.type === 'quiz' && (
            <Question item={current.item} index={current.index} total={lesson.quiz.length} selected={selected} checked={checked}
              onSelect={(value) => setAnswers((a) => { const copy = [...a]; copy[current.index] = value; return copy })} />
          )}
          {current.type === 'result' && <Result lesson={lesson} score={score} outcome={outcome} onRetry={retry} />}
        </div>
      </div>

      {current.type !== 'result' && (
        <div className="no-print fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 lg:left-[calc(16rem+0.75rem)]">
          <div className="glass mx-auto flex max-w-2xl gap-2 rounded-full p-1.5 shadow-[0_12px_40px_-12px_rgb(0_0_0/0.45)] lg:max-w-3xl">
            {step > 0 && current.type !== 'quiz' && (
              <Button variant="ghost" size="icon" className="size-13" onClick={() => setStep((s) => s - 1)} aria-label="Previous card"><ArrowLeft /></Button>
            )}
            <Button size="lg" className="h-13 flex-1" onClick={next} disabled={current.type === 'quiz' && selected === null}>
              {current.type === 'intro' && <>Start lesson <ArrowRight /></>}
              {current.type === 'card' && (steps[step + 1].type === 'quiz' ? <>Start the quiz <ArrowRight /></> : <>Next <ArrowRight /></>)}
              {current.type === 'quiz' && (checked ? (current.index === lesson.quiz.length - 1 ? 'See results' : 'Next question') : 'Check answer')}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
