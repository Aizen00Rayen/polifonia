import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Mail, Phone, Undo2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { useApplications, useSetApplicationStatus } from '@/hooks/use-club';
import { useToast } from '@/hooks/use-toast';
import { APPLICATION_STATUSES, type ApplicationStatus } from '@/types';
import { AdminError, Empty, Panel, RowsSkeleton, StatusBadge } from './shared';

const PILLAR_LABELS: Record<string, string> = { workshops: 'Workshops', games: 'Language games', cultural: 'Cultural days', stage: 'Art & stage', meetups: 'Meetups', projects: 'Student projects' };

export function MembersReview() {
  const { toast } = useToast();
  const apps = useApplications(true);
  const setStatus = useSetApplicationStatus();
  const [filter, setFilter] = useState<'all' | ApplicationStatus>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const list = useMemo(() => (apps.data ?? []).filter((a) => filter === 'all' || a.status === filter), [apps.data, filter]);

  function change(id: string, status: ApplicationStatus) {
    setStatus.mutate({ id, status }, { onSuccess: () => toast({ title: `Application marked ${status}` }), onError: (e) => toast({ title: 'Update failed', description: (e as Error).message, variant: 'destructive' }) });
  }

  return (
    <Panel
      title="Membership applications"
      subtitle={`${apps.data?.filter((a) => a.status === 'Pending').length ?? 0} pending review`}
      action={
        <div role="tablist" className="flex rounded-full border border-ink/10 bg-ivory p-1">
          {(['all', ...APPLICATION_STATUSES] as const).map((f) => (
            <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} data-testid={`tab-apps-${f}`} className={cn('rounded-full px-4 py-2 text-sm font-semibold capitalize', filter === f ? 'bg-crimson text-ivory' : 'text-ink-muted')}>
              {f}
            </button>
          ))}
        </div>
      }
    >
      {apps.isLoading ? (
        <RowsSkeleton />
      ) : apps.isError ? (
        <AdminError error={apps.error} onRetry={() => apps.refetch()} />
      ) : !list.length ? (
        <Empty>No applications here.</Empty>
      ) : (
        <ul className="space-y-3">
          {list.map((a) => {
            const open = openId === a.id;
            return (
              <li key={a.id} className="overflow-hidden rounded-2xl border border-gold/25 bg-ivory" data-testid={`row-application-${a.id}`}>
                <button type="button" onClick={() => setOpenId(open ? null : a.id)} aria-expanded={open} className="flex w-full items-center gap-4 p-4 text-left" data-testid={`button-expand-${a.id}`}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-crimson font-display text-lg text-gold-soft">
                    {a.full_name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{a.full_name}</span>
                    <span className="block truncate text-xs text-ink-muted">{a.university_department} · {new Date(a.created_at).toLocaleDateString('en-GB')}</span>
                  </span>
                  <StatusBadge status={a.status} />
                  <ChevronDown className={cn('h-4 w-4 text-ink-muted transition-transform', open && 'rotate-180')} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="grid gap-5 border-t border-gold/20 p-5 md:grid-cols-2">
                        <div className="space-y-2 text-sm">
                          <a href={`mailto:${a.email}`} className="flex items-center gap-2 text-ink hover:text-crimson"><Mail className="h-4 w-4 text-gold" /> {a.email}</a>
                          {a.phone && <a href={`tel:${a.phone}`} className="flex items-center gap-2 text-ink hover:text-crimson"><Phone className="h-4 w-4 text-gold" /> {a.phone}</a>}
                          <div className="flex flex-wrap gap-1.5 pt-2">{a.languages.map((l) => <span key={l} className="rounded-full bg-cream px-2.5 py-1 text-xs">{l}</span>)}</div>
                          <div className="flex flex-wrap gap-1.5">{a.interests.map((i) => <span key={i} className="rounded-full bg-gold-soft/60 px-2.5 py-1 text-xs font-semibold">{PILLAR_LABELS[i] ?? i}</span>)}</div>
                        </div>
                        <div>
                          <p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted" dir="auto">{a.motivation}</p>
                          <div className="mt-4 flex gap-2">
                            {a.status === 'Pending' ? (
                              <button type="button" onClick={() => change(a.id, 'Accepted')} disabled={setStatus.isPending} className="inline-flex items-center gap-2 rounded-full bg-crimson px-4 py-2.5 text-sm font-semibold text-ivory hover:bg-crimson-hot disabled:opacity-60" data-testid={`button-accept-${a.id}`}>
                                <Check className="h-4 w-4" /> Accept
                              </button>
                            ) : (
                              <button type="button" onClick={() => change(a.id, 'Pending')} disabled={setStatus.isPending} className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 text-sm font-semibold hover:border-gold disabled:opacity-60" data-testid={`button-pending-${a.id}`}>
                                <Undo2 className="h-4 w-4" /> Move back to Pending
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
