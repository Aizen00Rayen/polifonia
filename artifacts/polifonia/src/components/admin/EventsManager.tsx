import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarPlus, MapPin, Pencil, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { cn } from '@/lib/utils';
import { useDeleteEvent, useEvents, useSaveEvent, useSeatCounts } from '@/hooks/use-club';
import { useToast } from '@/hooks/use-toast';
import { Field, inputClass } from '@/components/brand';
import { Modal } from '@/components/Modal';
import { PILLAR_KEYS, type ClubEvent } from '@/types';
import { AdminError, ConfirmButton, Empty, Panel, RowsSkeleton } from './shared';

const PILLAR_LABELS: Record<string, string> = { workshops: 'Workshops', games: 'Language games', cultural: 'Cultural days', stage: 'Art & stage', meetups: 'Meetups', projects: 'Student projects' };

const schema = z.object({
  title: z.string().trim().min(3, 'Title is required').max(120),
  description: z.string().trim().min(10, 'Add a short description').max(1500),
  category: z.enum(PILLAR_KEYS as [string, ...string[]]),
  event_date: z.string().min(1, 'Date and time are required'),
  location: z.string().trim().min(2, 'Location is required').max(160),
  cover_url: z.string().trim().refine((v) => v === '' || /^(https?:\/\/|\/)/.test(v), 'Must be a URL or a path starting with /'),
  max_spots: z.string().refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) > 0), 'Must be a positive whole number'),
});
type V = z.infer<typeof schema>;

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function EventForm({ event, onDone }: { event: ClubEvent | null; onDone: () => void }) {
  const { toast } = useToast();
  const save = useSaveEvent();
  const form = useForm<V>({
    resolver: zodResolver(schema),
    defaultValues: event
      ? { title: event.title, description: event.description, category: event.category, event_date: toLocalInput(event.event_date), location: event.location, cover_url: event.cover_url ?? '', max_spots: event.max_spots ? String(event.max_spots) : '' }
      : { title: '', description: '', category: 'workshops', event_date: '', location: '', cover_url: '', max_spots: '' },
  });
  const e = form.formState.errors;
  const onSubmit = form.handleSubmit((v) =>
    save.mutate(
      {
        id: event?.id,
        input: { title: v.title, description: v.description, category: v.category, event_date: new Date(v.event_date).toISOString(), location: v.location, cover_url: v.cover_url || null, max_spots: v.max_spots ? Number(v.max_spots) : null },
      },
      { onSuccess: () => { toast({ title: event ? 'Event updated' : 'Event created' }); onDone(); } },
    ),
  );
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Field label="Title" htmlFor="ev-title" error={e.title?.message}><input id="ev-title" className={inputClass} data-testid="input-event-title" {...form.register('title')} /></Field>
      <Field label="Description" htmlFor="ev-desc" error={e.description?.message}><textarea id="ev-desc" rows={4} className={cn(inputClass, 'resize-none')} data-testid="input-event-description" {...form.register('description')} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Pillar" htmlFor="ev-cat"><select id="ev-cat" className={inputClass} data-testid="select-event-category" {...form.register('category')}>{PILLAR_KEYS.map((k) => <option key={k} value={k}>{PILLAR_LABELS[k]}</option>)}</select></Field>
        <Field label="Date & time" htmlFor="ev-date" error={e.event_date?.message}><input id="ev-date" type="datetime-local" className={inputClass} data-testid="input-event-date" {...form.register('event_date')} /></Field>
      </div>
      <Field label="Location" htmlFor="ev-loc" error={e.location?.message}><input id="ev-loc" className={inputClass} data-testid="input-event-location" {...form.register('location')} /></Field>
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <Field label="Cover image URL (optional)" htmlFor="ev-cover" error={e.cover_url?.message}><input id="ev-cover" className={inputClass} placeholder="https://…" data-testid="input-event-cover" {...form.register('cover_url')} /></Field>
        <Field label="Max seats" htmlFor="ev-max" error={e.max_spots?.message}><input id="ev-max" inputMode="numeric" className={inputClass} placeholder="Open" data-testid="input-event-max" {...form.register('max_spots')} /></Field>
      </div>
      {save.isError && <p role="alert" className="rounded-xl bg-crimson/10 px-4 py-3 text-sm text-crimson-hot">{(save.error as Error).message}</p>}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onDone} className="rounded-full px-5 py-3 text-sm font-semibold text-ink-muted hover:text-ink" data-testid="button-event-cancel">Cancel</button>
        <button type="submit" disabled={save.isPending} className="rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-ivory hover:bg-crimson-hot disabled:opacity-60" data-testid="button-event-save">{save.isPending ? 'Saving…' : event ? 'Save changes' : 'Create event'}</button>
      </div>
    </form>
  );
}

export function EventsManager({ onViewRsvps }: { onViewRsvps: (eventId: string) => void }) {
  const { toast } = useToast();
  const events = useEvents();
  const seats = useSeatCounts();
  const del = useDeleteEvent();
  const [editing, setEditing] = useState<ClubEvent | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <Panel
      title="Events"
      subtitle="Create, edit and remove agenda entries."
      action={
        <button type="button" onClick={() => { setEditing(null); setOpen(true); }} className="inline-flex items-center gap-2 rounded-full bg-crimson px-5 py-3 text-sm font-semibold text-ivory hover:bg-crimson-hot" data-testid="button-new-event">
          <CalendarPlus className="h-4 w-4" /> New event
        </button>
      }
    >
      {events.isLoading ? (
        <RowsSkeleton />
      ) : events.isError ? (
        <AdminError error={events.error} onRetry={() => events.refetch()} />
      ) : !events.data?.length ? (
        <Empty>No events yet.</Empty>
      ) : (
        <ul className="divide-y divide-gold/20">
          {[...events.data].reverse().map((ev) => {
            const past = new Date(ev.event_date).getTime() < Date.now();
            const count = seats.data?.[ev.id] ?? 0;
            return (
              <li key={ev.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center" data-testid={`row-event-${ev.id}`}>
                <div className="w-20 shrink-0 text-center">
                  <p className="font-display text-3xl leading-none text-crimson">{new Date(ev.event_date).getDate()}</p>
                  <p className="text-xs uppercase text-ink-muted">{new Date(ev.event_date).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' })}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{ev.title} {past && <span className="ms-2 rounded-full bg-cream px-2 py-0.5 text-[0.65rem] font-bold uppercase text-ink-muted">Past</span>}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                    <span>{PILLAR_LABELS[ev.category] ?? ev.category}</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{ev.location}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => onViewRsvps(ev.id)} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-ink/15 px-3 text-sm font-semibold text-ink hover:border-gold" data-testid={`button-view-rsvps-${ev.id}`}>
                    <Users className="h-4 w-4" /> {count}{ev.max_spots ? `/${ev.max_spots}` : ''}
                  </button>
                  <button type="button" onClick={() => { setEditing(ev); setOpen(true); }} aria-label={`Edit ${ev.title}`} className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 hover:border-gold" data-testid={`button-edit-event-${ev.id}`}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <ConfirmButton
                    label={`Delete ${ev.title}`}
                    title="Delete this event?"
                    description="The event and all of its RSVPs will be permanently removed."
                    testId={`button-delete-event-${ev.id}`}
                    onConfirm={() => del.mutate(ev.id, { onSuccess: () => toast({ title: 'Event deleted' }), onError: (e) => toast({ title: 'Delete failed', description: (e as Error).message, variant: 'destructive' }) })}
                  >
                    <Trash2 className="h-4 w-4" />
                  </ConfirmButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Modal open={open} onOpenChange={setOpen} title={editing ? 'Edit event' : 'New event'} className="sm:w-[min(92vw,40rem)]">
        <EventForm key={editing?.id ?? 'new'} event={editing} onDone={() => setOpen(false)} />
      </Modal>
    </Panel>
  );
}
