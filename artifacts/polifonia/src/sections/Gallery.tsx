import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, Expand, Share2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/i18n/I18nProvider';
import { useGallery } from '@/hooks/use-club';
import { useToast } from '@/hooks/use-toast';
import { EmptyState, ErrorState, SectionHeading, Star } from '@/components/brand';
import { GALLERY_CATEGORIES, type GalleryItem } from '@/types';

type Filter = 'all' | (typeof GALLERY_CATEGORIES)[number];
const FILTERS: Filter[] = ['all', ...GALLERY_CATEGORIES];
const SPANS = ['md:col-span-2 md:row-span-2', 'md:row-span-2', '', 'md:row-span-2', 'md:col-span-2', '', 'md:row-span-2', ''];

function Lightbox({ items, index, onIndex, onClose }: { items: GalleryItem[]; index: number | null; onIndex: (i: number) => void; onClose: () => void }) {
  const { t, formatDate, dir } = useI18n();
  const { toast } = useToast();
  const item = index !== null ? items[index] : null;
  const total = items.length;

  const go = useCallback(
    (delta: number) => {
      if (index === null || total === 0) return;
      onIndex((index + delta + total) % total);
    },
    [index, total, onIndex],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(dir === 'rtl' ? -1 : 1);
      if (e.key === 'ArrowLeft') go(dir === 'rtl' ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, go, dir]);

  async function share() {
    if (!item) return;
    const url = item.image_url.startsWith('data:') ? window.location.href : new URL(item.image_url, window.location.href).href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `Polifonía — ${item.title}`, text: item.caption ?? item.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast({ title: t.gallery.copied });
      }
    } catch {
      /* user cancelled share sheet */
    }
  }

  return (
    <Dialog.Root open={index !== null} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {item && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-[110] bg-nocturne/95 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount dir={dir} aria-describedby="lightbox-caption">
              <motion.div className="fixed inset-0 z-[111] flex flex-col text-ivory" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
                  <p className="text-sm text-ivory/70" aria-live="polite" data-testid="text-lightbox-count">
                    {(index ?? 0) + 1} {t.gallery.of} {total}
                  </p>
                  <div className="flex items-center gap-2">
                    <a
                      href={item.image_url}
                      download={`polifonia-${item.title.replace(/\s+/g, '-').toLowerCase()}.jpg`}
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-gold/40 px-4 text-sm hover:bg-gold hover:text-ink"
                      data-testid="button-lightbox-download"
                    >
                      <Download className="h-4 w-4" /> <span className="hidden sm:inline">{t.gallery.download}</span>
                    </a>
                    <button type="button" onClick={share} className="inline-flex h-11 items-center gap-2 rounded-full border border-gold/40 px-4 text-sm hover:bg-gold hover:text-ink" data-testid="button-lightbox-share">
                      <Share2 className="h-4 w-4" /> <span className="hidden sm:inline">{t.gallery.share}</span>
                    </button>
                    <Dialog.Close className="grid h-11 w-11 place-items-center rounded-full border border-gold/40 hover:bg-gold hover:text-ink" aria-label={t.gallery.close} data-testid="button-lightbox-close">
                      <X className="h-5 w-5" />
                    </Dialog.Close>
                  </div>
                </div>
                <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-20">
                  <motion.img
                    key={item.id}
                    layoutId={`photo-${item.id}`}
                    src={item.image_url}
                    alt={item.title}
                    className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.4}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -80) go(dir === 'rtl' ? -1 : 1);
                      if (info.offset.x > 80) go(dir === 'rtl' ? 1 : -1);
                    }}
                    transition={{ type: 'spring', damping: 30, stiffness: 260 }}
                  />
                  <button type="button" onClick={() => go(-1)} aria-label={t.gallery.prev} data-testid="button-lightbox-prev" className="absolute start-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-gold/40 bg-nocturne/70 hover:bg-gold hover:text-ink sm:start-6">
                    <ChevronLeft className="h-5 w-5 rtl:-scale-x-100" />
                  </button>
                  <button type="button" onClick={() => go(1)} aria-label={t.gallery.next} data-testid="button-lightbox-next" className="absolute end-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-gold/40 bg-nocturne/70 hover:bg-gold hover:text-ink sm:end-6">
                    <ChevronRight className="h-5 w-5 rtl:-scale-x-100" />
                  </button>
                </div>
                <div id="lightbox-caption" className="mx-auto w-full max-w-3xl px-5 py-6 text-center">
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                    <span className="rounded-full bg-gold px-3 py-1 font-semibold text-ink">{t.gallery.filters[item.category as Filter] ?? item.category}</span>
                    {item.event_date && <span className="rounded-full border border-gold/40 px-3 py-1 text-gold-soft">{formatDate(item.event_date)}</span>}
                  </div>
                  <Dialog.Title className="font-display mt-3 text-3xl">{item.title}</Dialog.Title>
                  {item.caption && <p className="mt-2 text-sm text-ivory/70">{item.caption}</p>}
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

function Tile({ item, i, onOpen }: { item: GalleryItem; i: number; onOpen: () => void }) {
  const { t, formatDate } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], i % 2 ? [-24, 24] : [24, -24]);
  return (
    <motion.div
      ref={ref}
      layout={!reduce}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn('relative min-h-[14rem]', SPANS[i % SPANS.length])}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${t.gallery.open}: ${item.title}`}
        data-testid={`button-photo-${item.id}`}
        className="group relative block h-full w-full overflow-hidden rounded-[1.5rem] border border-gold/20 text-start"
      >
        <motion.div className="absolute -inset-y-8 inset-x-0" style={reduce ? undefined : { y }}>
          <motion.img layoutId={`photo-${item.id}`} src={item.image_url} alt={item.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-nocturne via-nocturne/10 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="text-[0.7rem] font-semibold uppercase tracking-widest text-gold rtl:tracking-normal">
            {t.gallery.filters[item.category as Filter] ?? item.category}
            {item.event_date && <span className="text-ivory/60"> · {formatDate(item.event_date, { month: 'short', year: 'numeric' })}</span>}
          </p>
          <p className="font-display mt-1 text-2xl leading-tight text-ivory">{item.title}</p>
        </div>
        <span className="absolute end-4 top-4 grid h-10 w-10 scale-75 place-items-center rounded-full bg-gold text-ink opacity-0 transition-all group-hover:scale-100 group-hover:opacity-100 group-focus-visible:opacity-100">
          <Expand className="h-4 w-4" />
        </span>
        {item.featured && (
          <span className="absolute start-4 top-4 text-gold">
            <Star className="h-4 w-4" />
          </span>
        )}
      </button>
    </motion.div>
  );
}

export function Gallery() {
  const { t } = useI18n();
  const { data, isLoading, isError, error, refetch } = useGallery();
  const [filter, setFilter] = useState<Filter>('all');
  const [index, setIndex] = useState<number | null>(null);

  const items = useMemo(() => {
    const all = data ?? [];
    const sorted = [...all].sort((a, b) => Number(b.featured) - Number(a.featured));
    return filter === 'all' ? sorted : sorted.filter((g) => g.category === filter);
  }, [data, filter]);

  return (
    <section id="gallery" className="dark relative scroll-mt-24 overflow-hidden bg-nocturne py-24 text-ivory sm:py-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" aria-hidden />
      <div className="pointer-events-none absolute -start-60 top-40 h-[40rem] w-[40rem] rounded-full hairline-rings opacity-30" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={t.gallery.eyebrow} title={t.gallery.title} intro={t.gallery.intro} tone="dark" />

        <LayoutGroup id="gallery-filters">
          <div role="tablist" aria-label={t.gallery.title} className="no-scrollbar mt-10 flex gap-2 overflow-x-auto pb-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                data-testid={`button-filter-${f}`}
                className={cn('relative shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors', filter === f ? 'border-gold text-ink' : 'border-gold/30 text-ivory/75 hover:text-gold-soft')}
              >
                {filter === f && <motion.span layoutId="gallery-pill" className="absolute inset-0 -z-0 rounded-full bg-gold" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                <span className="relative">{t.gallery.filters[f]}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>

        <div className="mt-10">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:auto-rows-[15rem] md:grid-cols-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={cn('min-h-[14rem] animate-pulse rounded-[1.5rem] bg-ivory/5', SPANS[i])} />
              ))}
            </div>
          ) : isError ? (
            <ErrorState tone="dark" message={`${t.gallery.error} ${(error as Error)?.message ?? ''}`} onRetry={() => refetch()} />
          ) : items.length === 0 ? (
            <EmptyState tone="dark" message={t.gallery.empty} />
          ) : (
            <LayoutGroup id="gallery-photos">
              <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:auto-rows-[15rem] md:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {items.map((item, i) => (
                    <Tile key={item.id} item={item} i={i} onOpen={() => setIndex(i)} />
                  ))}
                </AnimatePresence>
              </motion.div>
              <Lightbox items={items} index={index} onIndex={setIndex} onClose={() => setIndex(null)} />
            </LayoutGroup>
          )}
        </div>
      </div>

      {(data?.length ?? 0) > 0 && (
        <div className="mt-20 overflow-hidden" aria-hidden>
          <div className="flex w-max animate-marquee gap-4">
            {[...(data ?? []), ...(data ?? [])].map((g, i) => (
              <div key={`${g.id}-${i}`} className={cn('h-44 w-64 shrink-0 overflow-hidden rounded-2xl border border-gold/20 sm:h-56 sm:w-80', i % 2 ? 'translate-y-6' : '')}>
                <img src={g.image_url} alt="" loading="lazy" className="h-full w-full object-cover opacity-80 grayscale-[30%]" />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
