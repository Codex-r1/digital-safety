import { CloudCheck, CloudOff, Plus, Trash2 } from 'lucide-react'
import { PageHeader, StatRow } from '@/components/page-header'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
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
      <PageHeader title="Activity log"
        description="Record each mission you lead: when, where and roughly how many people took part. No names or personal details." />

      <StatRow items={[[stats.activities, 'Activities'], [stats.reach, 'People reached'], [stats.recommendations, 'Ideas shared']]} />

      <Button asChild size="lg" className="mt-6 w-full"><a href={href('log/new')}><Plus /> Log an activity</a></Button>

      {syncEnabled && stats.pending > 0 && (
        <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
          <CloudOff className="size-4" aria-hidden="true" /> {stats.pending} saved on this phone. They send when you’re signed in and online.
        </p>
      )}

      {state.logs.length === 0 ? (
        <div className="mt-10 border-t pt-10 text-center">
          <p className="text-xl font-semibold tracking-tight">No activities yet</p>
          <p className="mx-auto mt-2 max-w-xs text-muted-foreground">After you lead a mission, log it here to count your impact.</p>
          <Button asChild variant="outline" className="mt-5"><a href={href('missions')}>Browse missions</a></Button>
        </div>
      ) : (
        <ol className="mt-8 border-t">
          {state.logs.map((log) => {
            const mission = missions.find((m) => m.id === log.missionId)
            return (
              <li key={log.id} className="border-b py-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="label-mono text-muted-foreground">{formatDate(log.date)}</p>
                    <h2 className="mt-1.5 text-lg font-medium leading-snug tracking-tight">{mission?.title ?? 'Mission'}</h2>
                    <p className="text-[0.95rem] text-muted-foreground">{log.type}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[2rem] font-light leading-none tabular-nums">{log.reach}</p>
                    <p className="mt-1 text-xs text-muted-foreground">reached</p>
                  </div>
                </div>
                {log.commitment && (
                  <p className="mt-3 flex items-start gap-2 text-[0.95rem]">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                    <span><span className="text-muted-foreground">Agreed: </span>{log.commitment}</span>
                  </p>
                )}
                {log.feedback && <p className="mt-3 border-l-2 pl-4 text-[0.95rem] leading-relaxed text-muted-foreground">“{log.feedback}”</p>}
                <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
                  {syncEnabled
                    ? (log.synced
                        ? <span className="flex items-center gap-1.5"><CloudCheck className="size-4 text-success" aria-hidden="true" /> Sent</span>
                        : <span className="flex items-center gap-1.5"><CloudOff className="size-4" aria-hidden="true" /> Waiting to send</span>)
                    : <span>Saved on this phone</span>}
                  {!log.synced && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="-mr-3 text-muted-foreground"><Trash2 /> Delete</Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
                          <AlertDialogDescription>This removes the activity from your log. It can’t be undone.</AlertDialogDescription>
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
        </ol>
      )}
    </div>
  )
}
