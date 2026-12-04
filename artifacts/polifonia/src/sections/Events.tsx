import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Clock, MapPin, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { cn } from '@/lib/utils';
import { useI18n } from '@/i18n/I18nProvider';
import { useCreateRsvp, useEvents, useSeatCounts } from '@/hooks/use-club';
import { EmptyState, ErrorState, Field, SectionHeading, SparkleBurst, Star, inputClass } from '@/components/brand';
import { Modal } from '@/components/Modal';
import { BRAND_PHOTOS } from '@/data/seed';
import type { ClubEvent } from '@/types';

const FALLBACK_COVER: Record<string, string> = {
  workshops: BRAND_PHOTOS.classroom,
  games: BRAND_PHOTOS.plurilingual,
  cultural: BRAND_PHOTOS.tshirt,
  stage: BRAND_PHOTOS.stage,
  meetups: BRAND_PHOTOS.chess,
  projects: BRAND_PHOTOS.group,
};

function pillarLabel(t: ReturnType<typeof useI18n>['t'], cat: string) {
  return (t.pillars.items as Record<string, { title: string }>)[cat]?.title ?? cat;
}

function RsvpForm({ event, onClose }: { event: ClubEvent; onClose: () => void }) {
  const { t } = useI18n();
  const rsvp = useCreateRsvp();
  const [done, setDone] = useState(false);
  const schema = useMemo(
    () =>
      z.object({
        full_name: z.string().trim().min(3, t.common.tooShort).max(80, t.common.tooLong),
        email: z.string().trim().email(t.common.invalidEmail),
        department: z.string().trim().max(80, t.common.tooLong),
      }),
    [t],
  );
  type V = z.infer<typeof schema>;
  const form = useForm<V>({ resolver: zodResolver(schema), defaultValues: { full_name: '', email: '', department: '' } });
  const errs = form.formState.errors;

  if (done) {
    return (
      <div className="relative flex flex-col items-center py-8 text-center" data-testid="status-rsvp-success">
        <SparkleBurst />
        <CheckCircle2 className="h-14 w-14 text-crimson" />
        <p className="font-display mt-4 text-3xl text-ink">{t.events.success}</p>
        <p className="mt-2 text-sm text-ink-muted">{event.title}</p>
        <button type="button" onClick={onClose} className="mt-8 rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-ivory" data-testid="button-rsvp-done">
          {t.common.close}
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((v) =>
        rsvp.mutate({ event_id: event.id, full_name: v.full_name, email: v.email, department: v.department || null }, { onSuccess: () => setDone(true) }),
      )}
      className="flex flex-col gap-5"
    >
      <Field label={t.events.name} htmlFor="rsvp-name" error={errs.full_name?.message}>
        <input id="rsvp-name" autoComplete="name" className={inputClass} aria-invalid={!!errs.full_name} data-testid="input-rsvp-name" {...form.register('full_name')} />
      </Field>
      <Field label={t.events.email} htmlFor="rsvp-email" error={errs.email?.message}>
        <input id="rsvp-email" type="email" autoComplete="email" className={inputClass} aria-invalid={!!errs.email} data-testid="input-rsvp-email" {...form.register('email')} />
      </Field>
      <Field label={t.events.department} htmlFor="rsvp-dept" error={errs.department?.message}>
        <input id="rsvp-dept" className={inputClass} data-testid="input-rsvp-department" {...form.register('department')} />
      </Field>
      {rsvp.isError && (
        <p role="alert" className="rounded-xl bg-crimson/10 px-4 py-3 text-sm text-crimson-hot">
          {(rsvp.error as Error).message}
        </p>
      )}
      <button type="submit" disabled={rsvp.isPending} className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-crimson px-6 py-4 text-sm font-semibold text-ivory hover:bg-crimson-hot disabled:opacity-60" data-testid="button-rsvp-submit">
        <Star className="h-3 w-3 text-gold-soft" /> {rsvp.isPending ? t.common.sending : t.events.submit}
      </button>
    </form>
  );
}

function EventCard({ e, count, past, onRsvp, i }: { e: ClubEvent; count: number; past: boolean; onRsvp: () => void; i: number }) {
  const { t, formatDate, lang } = useI18n();
  const reduce = useReducedMotion();
  const full = e.max_spots != null && count >= e.max_spots;
  const ratio = e.max_spots ? Math.min(1, count / e.max_spots) : 0;
  const d = new Date(e.event_date);
  const locale = lang === 'ar' ? 'ar-DZ' : lang;
  return (
    <motion.article
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ delay: i * 0.05, duration: 0.5 }}
      className={cn('group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-gold/30 bg-silk shadow-sm transition-shadow hover:shadow-xl', past && 'opacity-80')}
      data-testid={`card-event-${e.id}`}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <img src={e.cover_url || FALLBACK_COVER[e.category] || BRAND_PHOTOS.group} alt="" loading="lazy" className={cn('h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105', past && 'grayscale')} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
        <div className="absolute start-4 top-4 flex flex-col items-center rounded-2xl bg-ivory px-3 py-2 text-center shadow-lg">
          <span className="font-display text-3xl leading-none text-crimson">{d.toLocaleDateString(locale, { day: 'numeric' })}</span>
          <span className="text-[0.65rem] font-bold uppercase tracking-wider text-ink-muted">{d.toLocaleDateString(locale, { month: 'short' })}</span>
        </div>
        <span className="absolute end-4 top-4 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-ink">{pillarLabel(t, e.category)}</span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-2xl font-medium leading-tight text-ink sm:text-[1.7rem]" dir="auto">{e.title}</h3>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted" dir="auto">{e.description}</p>
        <ul className="mt-5 space-y-2 text-sm text-ink">
          <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-gold" /> {formatDate(e.event_date, d.getHours() || d.getMinutes() ? { weekday: 'long', hour: '2-digit', minute: '2-digit' } : { weekday: 'long' })}</li>
          <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-gold" /> <span dir="auto">{e.location}</span></li>
        </ul>
        <div className="mt-auto pt-6">
          {e.max_spots ? (
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                <span className="flex items-center gap-1.5" data-testid={`text-seats-${e.id}`}><Users className="h-3.5 w-3.5" /> {count}/{e.max_spots} {t.events.seats}</span>
                {!past && <span className={full ? 'text-crimson-hot' : ''}>{full ? t.events.full : `${e.max_spots - count} ${t.events.left}`}</span>}
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream">
                <motion.div className="h-full origin-left rounded-full bg-gradient-to-r from-crimson to-gold rtl:origin-right" initial={{ scaleX: 0 }} whileInView={{ scaleX: ratio }} viewport={{ once: true }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
              </div>
            </div>
          ) : (
            <p className="text-xs font-semibold text-ink-muted">{t.events.open}</p>
          )}
          {past ? (
            <p className="mt-5 inline-flex rounded-full border border-ink/15 px-4 py-2 text-xs font-semibold text-ink-muted">{t.events.ended}</p>
          ) : (
            <button
              type="button"
              onClick={onRsvp}
              disabled={full}
              data-testid={`button-rsvp-${e.id}`}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-crimson px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-crimson-hot disabled:cursor-not-allowed disabled:bg-ink/20 disabled:text-ink-muted"
            >
              {full ? t.events.full : t.events.rsvp}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function Events() {
  const { t } = useI18n();
  const events = useEvents();
  const seats = useSeatCounts();
  const [chosenTab, setTab] = useState<'upcoming' | 'past' | null>(null);
  const [active, setActive] = useState<ClubEvent | null>(null);

  const { upcoming, past } = useMemo(() => {
    const now = Date.now();
    const all = events.data ?? [];
    return {
      upcoming: all.filter((e) => new Date(e.event_date).getTime() >= now),
      past: all.filter((e) => new Date(e.event_date).getTime() < now).reverse(),
    };
  }, [events.data]);
  // Until the visitor picks a tab, open on past events when nothing is scheduled yet.
  const tab = chosenTab ?? (upcoming.length === 0 && past.length > 0 ? 'past' : 'upcoming');
  const list = tab === 'upcoming' ? upcoming : past;

  return (
    <section id="events" className="relative scroll-mt-24 bg-cream/60 py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 andalus-pattern opacity-40" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading eyebrow={t.events.eyebrow} title={t.events.title} intro={t.events.intro} />
          <LayoutGroup id="event-tabs">
            <div role="tablist" className="flex w-fit rounded-full border border-ink/10 bg-silk p-1">
              {(['upcoming', 'past'] as const).map((k) => (
                <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} data-testid={`tab-events-${k}`} className={cn('relative rounded-full px-6 py-2.5 text-sm font-semibold transition-colors', tab === k ? 'text-ivory' : 'text-ink-muted hover:text-crimson')}>
                  {tab === k && <motion.span layoutId="event-tab" className="absolute inset-0 rounded-full bg-crimson" />}
                  <span className="relative">{k === 'upcoming' ? t.events.upcoming : t.events.past}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>
        <div className="mt-14">
          {events.isLoading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-[1.75rem] border border-gold/20 bg-silk">
                  <div className="aspect-[16/10] animate-pulse bg-cream" />
                  <div className="space-y-3 p-6">
                    <div className="h-6 w-3/4 animate-pulse rounded bg-cream" />
                    <div className="h-4 w-full animate-pulse rounded bg-cream" />
                    <div className="h-4 w-2/3 animate-pulse rounded bg-cream" />
                  </div>
                </div>
              ))}
            </div>
          ) : events.isError ? (
            <ErrorState message={`${t.events.error} ${(events.error as Error).message}`} onRetry={() => events.refetch()} />
          ) : list.length === 0 ? (
            <EmptyState message={tab === 'upcoming' ? t.events.empty : t.events.emptyPast} />
          ) : (
            <>
              {seats.isError && (
                <p role="alert" className="mb-6 text-sm text-crimson-hot">
                  {(seats.error as Error).message}
                </p>
              )}
              <motion.div layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {list.map((e, i) => (
                    <EventCard key={e.id} e={e} i={i} count={seats.data?.[e.id] ?? 0} past={tab === 'past'} onRsvp={() => setActive(e)} />
                  ))}
                </AnimatePresence>
              </motion.div>
            </>
          )}
        </div>
      </div>
      <Modal open={!!active} onOpenChange={(o) => !o && setActive(null)} title={t.events.rsvpTitle} description={active?.title}>
        {active && <RsvpForm key={active.id} event={active} onClose={() => setActive(null)} />}
      </Modal>
    </section>
  );
}
