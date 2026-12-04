import { Download, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { useDeleteRsvp, useEvents, useRsvps } from '@/hooks/use-club';
import { useToast } from '@/hooks/use-toast';
import { inputClass } from '@/components/brand';
import { AdminError, ConfirmButton, Empty, Panel, RowsSkeleton } from './shared';

export function RsvpList({ eventId, onEventChange }: { eventId: string; onEventChange: (id: string) => void }) {
  const { toast } = useToast();
  const rsvps = useRsvps(true);
  const events = useEvents();
  const del = useDeleteRsvp();
  const titles = useMemo(() => Object.fromEntries((events.data ?? []).map((e) => [e.id, e.title])), [events.data]);
  const list = useMemo(() => (rsvps.data ?? []).filter((r) => eventId === 'all' || r.event_id === eventId), [rsvps.data, eventId]);

  function exportCsv() {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const rows = [['Event', 'Name', 'Email', 'Department', 'Registered'], ...list.map((r) => [titles[r.event_id] ?? r.event_id, r.full_name, r.email, r.department ?? '', r.created_at])];
    const blob = new Blob([rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'polifonia-rsvps.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <Panel
      title="RSVPs"
      subtitle={`${list.length} reservation${list.length === 1 ? '' : 's'}`}
      action={
        <div className="flex flex-wrap gap-2">
          <label htmlFor="rsvp-filter" className="sr-only">Filter by event</label>
          <select id="rsvp-filter" value={eventId} onChange={(e) => onEventChange(e.target.value)} className={`${inputClass} w-auto max-w-[16rem] py-2.5`} data-testid="select-rsvp-event">
            <option value="all">All events</option>
            {(events.data ?? []).map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
          <button type="button" onClick={exportCsv} disabled={!list.length} className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 text-sm font-semibold hover:border-gold disabled:opacity-50" data-testid="button-export-rsvps">
            <Download className="h-4 w-4" /> CSV
          </button>
        </div>
      }
    >
      {rsvps.isLoading ? (
        <RowsSkeleton />
      ) : rsvps.isError ? (
        <AdminError error={rsvps.error} onRetry={() => rsvps.refetch()} />
      ) : !list.length ? (
        <Empty>No reservations for this selection.</Empty>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-gold/30 text-xs uppercase tracking-wider text-ink-muted">
              <tr><th className="py-3 pe-4">Name</th><th className="py-3 pe-4">Email</th><th className="py-3 pe-4">Department</th><th className="py-3 pe-4">Event</th><th className="py-3 pe-4">Date</th><th className="py-3"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody className="divide-y divide-gold/15">
              {list.map((r) => (
                <tr key={r.id} data-testid={`row-rsvp-${r.id}`}>
                  <td className="py-3 pe-4 font-semibold text-ink">{r.full_name}</td>
                  <td className="py-3 pe-4 text-ink-muted"><a href={`mailto:${r.email}`} className="hover:text-crimson">{r.email}</a></td>
                  <td className="py-3 pe-4 text-ink-muted">{r.department ?? '—'}</td>
                  <td className="max-w-[14rem] truncate py-3 pe-4 text-ink-muted">{titles[r.event_id] ?? '—'}</td>
                  <td className="py-3 pe-4 text-ink-muted">{new Date(r.created_at).toLocaleDateString('en-GB')}</td>
                  <td className="py-3">
                    <ConfirmButton label={`Remove ${r.full_name}`} title="Remove this RSVP?" description="This frees the seat for someone else." testId={`button-delete-rsvp-${r.id}`} onConfirm={() => del.mutate(r.id, { onError: (e) => toast({ title: 'Delete failed', description: (e as Error).message, variant: 'destructive' }) })}>
                      <Trash2 className="h-4 w-4" />
                    </ConfirmButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
