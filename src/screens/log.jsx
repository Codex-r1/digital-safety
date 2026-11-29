import { CloudCheck, CloudOff, Flag, NotebookPen, Plus, Quote, Trash2, Users } from 'lucide-react'
import { IconTile } from '@/components/icon-tile'
import { PageHeader } from '@/components/page-header'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { missions } from '@/content'
import { formatDate } from '@/lib/privacy'
import { href } from '@/lib/router'
import { deleteLog, selectStats, useStore } from '@/lib/store'
import { syncEnabled } from '@/lib/sync'

export function Log() {
  const state = useStore((s) => s)
  const stats = selectStats(state)

  return (
    <div>
      <PageHeader eyebrow="Document" title="Activity log"
        description="Record each mission you lead: when, where and roughly how many people took part. No names or personal details." />

      <dl className="grid grid-cols-3 gap-3">
        {[['Activities', stats.activities], ['People reached', stats.reach], ['Ideas shared', stats.recommendations]].map(([label, value]) => (
          <div key={label} className="rounded-2xl border bg-card p-4">
            <dd className="font-display text-3xl font-bold tabular-nums">{value}</dd>
            <dt className="mt-1 text-xs font-semibold text-muted-foreground sm:text-sm">{label}</dt>
          </div>
        ))}
      </dl>

      <Button asChild size="lg" className="mt-4 w-full"><a href={href('log/new')}><Plus /> Log an activity</a></Button>

      {syncEnabled && stats.pending > 0 && (
        <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
          <CloudOff className="size-4" aria-hidden="true" /> {stats.pending} saved on this device. They will send when you are signed in and online.
        </p>
      )}

      {state.logs.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-4 rounded-3xl border border-dashed p-8 text-center">
          <IconTile icon={NotebookPen} size="lg" />
          <div>
            <p className="font-display text-xl font-bold">No activities yet</p>
            <p className="mt-1 text-muted-foreground">After you lead a mission, log it here to count your impact.</p>
          </div>
          <Button asChild variant="secondary"><a href={href('missions')}>Browse missions</a></Button>
        </div>
      ) : (
        <ul className="mt-6 grid gap-3">
          {state.logs.map((log) => {
            const mission = missions.find((m) => m.id === log.missionId)
            return (
              <li key={log.id} className="rounded-2xl border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-muted-foreground">{formatDate(log.date)} · {log.type}</p>
                    <h2 className="mt-1 font-display text-lg font-bold leading-snug">{mission?.title ?? 'Mission'}</h2>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="flex items-center justify-end gap-1 font-display text-2xl font-bold tabular-nums"><Users className="size-4 text-highlight" aria-hidden="true" />{log.reach}</p>
                    <p className="text-xs text-muted-foreground">reached</p>
                  </div>
                </div>
                {log.commitment && <Badge variant="highlight" className="mt-3 whitespace-normal py-1"><Flag /> {log.commitment}</Badge>}
                {log.feedback && (
                  <p className="mt-3 flex gap-2 rounded-xl bg-secondary p-3 text-sm leading-relaxed">
                    <Quote className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" /> {log.feedback}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                  {syncEnabled
                    ? (log.synced
                        ? <span className="flex items-center gap-1.5"><CloudCheck className="size-4 text-success" aria-hidden="true" /> Sent</span>
                        : <span className="flex items-center gap-1.5"><CloudOff className="size-4" aria-hidden="true" /> Waiting to send</span>)
                    : <span>Saved on this device</span>}
                  {!log.synced && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="-mr-2 text-muted-foreground"><Trash2 /> Delete</Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
                          <AlertDialogDescription>This removes the activity from your log. This cannot be undone.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Keep it</AlertDialogCancel>
                          <AlertDialogAction variant="destructive" onClick={() => deleteLog(log.id)}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
