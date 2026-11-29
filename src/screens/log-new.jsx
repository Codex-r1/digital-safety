import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { BackLink, PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { activityTypes, missions } from '@/content'
import { findPersonalDetail, today } from '@/lib/privacy'
import { go, href } from '@/lib/router'
import { addLog, isPassed, useStore } from '@/lib/store'
import { syncEnabled, syncNow } from '@/lib/sync'

const OTHER = '__other'
const NONE = '__none'

function Field({ id, label, hint, error, children }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="text-[0.95rem] font-medium">{label}</Label>
      {children}
      {error ? <p id={`${id}-error`} className="text-sm font-semibold text-destructive">{error}</p>
        : hint && <p id={`${id}-hint`} className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function LogNew({ missionId }) {
  const lessonState = useStore((s) => s.lessons)
  const available = missions.filter((m) => isPassed(lessonState[m.lessonId]))
  const [mission, setMission] = useState(available.some((m) => m.id === missionId) ? missionId : '')
  const [date, setDate] = useState(today())
  const [type, setType] = useState('')
  const [reach, setReach] = useState(10)
  const [commitment, setCommitment] = useState('')
  const [otherCommitment, setOtherCommitment] = useState('')
  const [feedback, setFeedback] = useState('')
  const [errors, setErrors] = useState({})

  const selectedMission = missions.find((m) => m.id === mission)
  const personal = findPersonalDetail(feedback) || findPersonalDetail(otherCommitment)

  if (available.length === 0) {
    return (
      <div>
        <BackLink to="log">Activity log</BackLink>
        <PageHeader title="Log an activity" description="Complete a lesson first. Each lesson unlocks a mission you can lead and log." />
        <Button asChild size="lg"><a href={href('learn')}>Go to lessons</a></Button>
      </div>
    )
  }

  function submit(event) {
    event.preventDefault()
    const next = {}
    if (!mission) next.mission = 'Choose the mission you led.'
    if (!date || date > today()) next.date = 'Choose a date that is not in the future.'
    if (!type) next.type = 'Choose where the activity happened.'
    if (!Number.isInteger(reach) || reach < 1 || reach > 500) next.reach = 'Enter a number between 1 and 500.'
    if (personal) next.feedback = `This looks like it includes ${personal}. Please remove it.`
    setErrors(next)
    if (Object.keys(next).length) {
      document.getElementById(Object.keys(next)[0])?.focus()
      return
    }
    addLog({
      missionId: mission, date, type, reach,
      commitment: commitment === OTHER ? otherCommitment.trim() : commitment === NONE ? '' : commitment,
      feedback: feedback.trim(),
    })
    toast.success(`Logged. ${reach} ${reach === 1 ? 'person' : 'people'} reached.`)
    if (syncEnabled) syncNow().catch(() => {})
    go('log')
  }

  return (
    <div>
      <BackLink to="log">Activity log</BackLink>
      <PageHeader title="Log an activity" className="mb-6" />

      <div className="mb-8 border-l-2 border-success pl-5 leading-relaxed">
        <p className="label-mono mb-1.5 text-success">Keep it anonymous</p>
        <p className="text-[0.98rem] text-muted-foreground">Don&apos;t include names, phone numbers, photos or personal stories of anyone you reached. This log is not for reporting incidents.</p>
      </div>

      <form onSubmit={submit} noValidate className="grid gap-7">
        <Field id="mission" label="Mission" error={errors.mission}>
          <Select value={mission} onValueChange={(value) => { setMission(value); setCommitment('') }}>
            <SelectTrigger id="mission" aria-invalid={Boolean(errors.mission)}><SelectValue placeholder="Choose a mission" /></SelectTrigger>
            <SelectContent>
              {available.map((m) => <SelectItem key={m.id} value={m.id}>{m.title}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="date" label="Date" error={errors.date}>
            <Input id="date" type="date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} aria-invalid={Boolean(errors.date)} />
          </Field>
          <Field id="type" label="Where did it happen?" error={errors.type}>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger id="type" aria-invalid={Boolean(errors.type)}><SelectValue placeholder="Choose a setting" /></SelectTrigger>
              <SelectContent>
                {activityTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field id="reach" label="About how many people took part?" hint="An estimate is fine. Don't count yourself." error={errors.reach}>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="icon" className="size-12 shrink-0" aria-label="One fewer" onClick={() => setReach((r) => Math.max(1, (r || 1) - 1))}><Minus /></Button>
            <Input id="reach" type="number" inputMode="numeric" min={1} max={500} value={Number.isNaN(reach) ? '' : reach}
              onChange={(e) => setReach(e.target.value === '' ? NaN : Number(e.target.value))}
              className="w-24 rounded-full text-center text-2xl font-light tabular-nums" aria-invalid={Boolean(errors.reach)} />
            <Button type="button" variant="outline" size="icon" className="size-12 shrink-0" aria-label="One more" onClick={() => setReach((r) => Math.min(500, (r || 0) + 1))}><Plus /></Button>
            <div className="flex gap-1.5 sm:ml-auto" aria-label="Quick amounts">
              {[5, 10, 20, 30].map((n) => (
                <Button key={n} type="button" size="sm" variant={reach === n ? 'default' : 'outline'} className="font-mono" onClick={() => setReach(n)}>{n}</Button>
              ))}
            </div>
          </div>
        </Field>

        {selectedMission && (
          <Field id="commitment" label="What did the group agree to do?" hint="Pick the closest action, or describe your own.">
            <Select value={commitment} onValueChange={setCommitment}>
              <SelectTrigger id="commitment"><SelectValue placeholder="Choose an action" /></SelectTrigger>
              <SelectContent>
                {selectedMission.commitments.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                <SelectItem value={OTHER}>Something else…</SelectItem>
                <SelectItem value={NONE}>No group action this time</SelectItem>
              </SelectContent>
            </Select>
            {commitment === OTHER && (
              <Input aria-label="Describe the group action" maxLength={120} value={otherCommitment}
                onChange={(e) => setOtherCommitment(e.target.value)} placeholder="e.g. Unit agreed to a photo-sharing rule" />
            )}
          </Field>
        )}

        <Field id="feedback" label={<>Feedback or recommendations <span className="font-normal text-muted-foreground">(optional)</span></>}
          hint={`What concerns did people raise? What should schools, platforms or leaders do? ${500 - feedback.length} characters left.`}
          error={errors.feedback || (personal && `This looks like it includes ${personal}. Please remove it.`)}>
          <Textarea id="feedback" maxLength={500} rows={4} value={feedback} onChange={(e) => setFeedback(e.target.value)}
            aria-invalid={Boolean(personal)} placeholder="e.g. Many wanted a session for parents on scam SMS." />
        </Field>

        <Button type="submit" size="lg" className="w-full">Save activity</Button>
      </form>
    </div>
  )
}
