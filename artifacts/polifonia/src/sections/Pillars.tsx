import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { BookOpenText, Drama, HeartHandshake, Landmark, Plus, Puzzle, Coffee, type LucideIcon } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/i18n/I18nProvider';
import { SectionHeading } from '@/components/brand';
import type { PillarKey } from '@/types';

const LAYOUT: Array<{ key: PillarKey; Icon: LucideIcon; span: string; tone: 'crimson' | 'ivory' | 'gold' | 'ink' }> = [
  { key: 'workshops', Icon: BookOpenText, span: 'md:col-span-4 md:row-span-2', tone: 'crimson' },
  { key: 'games', Icon: Puzzle, span: 'md:col-span-2', tone: 'gold' },
  { key: 'cultural', Icon: Landmark, span: 'md:col-span-2', tone: 'ivory' },
  { key: 'stage', Icon: Drama, span: 'md:col-span-3', tone: 'ink' },
  { key: 'meetups', Icon: Coffee, span: 'md:col-span-3', tone: 'ivory' },
  { key: 'projects', Icon: HeartHandshake, span: 'md:col-span-6', tone: 'gold' },
];

const TONES = {
  crimson: 'bg-crimson text-ivory',
  ivory: 'bg-silk text-ink',
  gold: 'bg-gold-soft/70 text-ink',
  ink: 'bg-ink text-ivory',
};

function PillarCard({ item, index }: { item: (typeof LAYOUT)[number]; index: number }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 50, on: false });
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const copy = t.pillars.items[item.key];
  const dark = item.tone === 'crimson' || item.tone === 'ink';
  const big = index === 0;

  function onMove(e: MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setSpot({ x: px * 100, y: py * 100, on: true });
    if (!reduce) {
      rx.set((0.5 - py) * 7);
      ry.set((px - 0.5) * 7);
    }
  }
  function onLeave() {
    setSpot((s) => ({ ...s, on: false }));
    rx.set(0);
    ry.set(0);
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ delay: index * 0.08, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={cn('[perspective:1200px]', item.span)}
    >
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ rotateX: rx, rotateY: ry }}
        className={cn('group relative flex h-full min-h-[15rem] flex-col overflow-hidden rounded-[1.75rem] p-7 sm:p-8', TONES[item.tone], big && 'md:min-h-[32rem]')}
        data-testid={`card-pillar-${item.key}`}
      >
        {/* cursor-tracking gold spotlight border */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[1.75rem] transition-opacity duration-300"
          style={{
            opacity: spot.on ? 1 : 0,
            padding: 1.5,
            background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, #F6CE73, rgba(229,168,46,0.25) 40%, transparent 70%)`,
            WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{ opacity: spot.on ? 1 : 0, background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(246,206,115,${dark ? 0.16 : 0.35}), transparent 60%)` }}
        />
        {big && <div className="pointer-events-none absolute -bottom-24 -end-24 h-80 w-80 rounded-full hairline-rings opacity-70" aria-hidden />}

        <div className="relative flex items-start justify-between gap-4">
          <span className={cn('grid h-14 w-14 place-items-center rounded-2xl border', dark ? 'border-gold/40 text-gold-soft' : 'border-crimson/20 text-crimson')}>
            <motion.span
              className="inline-flex"
              whileHover={reduce ? undefined : { rotate: [0, -12, 10, 0], scale: 1.15 }}
              transition={{ duration: 0.6 }}
              animate={reduce ? undefined : spot.on ? { y: [0, -3, 0] } : { y: 0 }}
            >
              <item.Icon className="h-6 w-6" strokeWidth={1.6} />
            </motion.span>
          </span>
          <span className={cn('font-display text-5xl leading-none opacity-30', big && 'md:text-8xl')}>0{index + 1}</span>
        </div>
        <div className="relative mt-auto pt-10">
          <p className={cn('font-display text-sm', dark ? 'text-gold-soft' : 'text-crimson')}>
            {copy.ar}
          </p>
          <h3 className={cn('font-display mt-2 font-medium leading-tight', big ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl')}>{copy.title}</h3>
          <p className={cn('mt-3 text-sm leading-relaxed sm:text-base', dark ? 'text-ivory/75' : 'text-ink-muted')}>{copy.short}</p>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={`pillar-detail-${item.key}`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <p className={cn('mt-4 border-t pt-4 text-sm leading-relaxed sm:text-base', dark ? 'border-gold/30 text-ivory/90' : 'border-crimson/15 text-ink')}>{copy.detail}</p>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={`pillar-detail-${item.key}`}
            data-testid={`button-pillar-${item.key}`}
            className={cn('mt-5 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors rtl:tracking-normal', dark ? 'border-gold/50 hover:bg-gold hover:text-ink' : 'border-crimson/30 hover:bg-crimson hover:text-ivory')}
          >
            <motion.span animate={{ rotate: open ? 45 : 0 }} className="inline-flex">
              <Plus className="h-3.5 w-3.5" />
            </motion.span>
            {open ? t.pillars.close : t.pillars.open}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Pillars() {
  const { t } = useI18n();
  return (
    <section id="pillars" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow={t.pillars.eyebrow} title={t.pillars.title} />
          <p className="max-w-xs text-sm text-ink-muted">{t.pillars.intro}</p>
        </div>
        <div className="mt-14 grid auto-rows-auto grid-cols-1 gap-4 md:grid-cols-6">
          {LAYOUT.map((item, i) => (
            <PillarCard key={item.key} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
