import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { ArrowDown, ArrowUpRight, CalendarDays } from 'lucide-react';
import { useRef, type MouseEvent } from 'react';
import { asset } from '@/lib/supabase';
import { useI18n } from '@/i18n/I18nProvider';
import { MagneticButton } from '@/components/MagneticButton';
import { Star } from '@/components/brand';

const GREETINGS = [
  { text: 'Hola', lang: 'es', pos: 'top-[6%] -start-[8%]', depth: 26 },
  { text: 'مرحباً', lang: 'ar', pos: 'top-[22%] -end-[12%]', depth: -34 },
  { text: 'Bonjour', lang: 'fr', pos: 'bottom-[28%] -start-[14%]', depth: 40 },
  { text: 'Hello', lang: 'en', pos: 'bottom-[8%] -end-[6%]', depth: -22 },
  { text: 'Ciao', lang: 'it', pos: '-top-[4%] end-[18%]', depth: 18 },
  { text: 'Hallo', lang: 'de', pos: 'bottom-[-3%] start-[22%]', depth: -28 },
  { text: 'Azul', lang: 'tzm', pos: 'top-[48%] -end-[16%]', depth: 32 },
];

function Pill({ g, mx, my, i }: { g: (typeof GREETINGS)[number]; mx: MotionValue<number>; my: MotionValue<number>; i: number }) {
  const x = useTransform(mx, (v) => v * g.depth);
  const y = useTransform(my, (v) => v * g.depth);
  const reduce = useReducedMotion();
  return (
    <motion.span className={`absolute ${g.pos} z-20 hidden sm:block`} style={{ x, y }}>
      <motion.span
        lang={g.lang}
        initial={reduce ? false : { opacity: 0, scale: 0.6 }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, y: [0, -8, 0] }}
        transition={{ opacity: { delay: 1.1 + i * 0.12 }, scale: { delay: 1.1 + i * 0.12, type: 'spring' }, y: { duration: 5 + i, repeat: Infinity, ease: 'easeInOut' } }}
        className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold shadow-lg backdrop-blur-md ${
          i % 3 === 0 ? 'border-crimson/20 bg-crimson text-ivory' : i % 3 === 1 ? 'border-gold/50 bg-silk/85 text-crimson' : 'border-gold/40 bg-gold text-ink'
        } ${g.lang === 'ar' ? 'font-display text-lg' : ''}`}
      >
        <Star className="h-2.5 w-2.5 opacity-70" />
        {g.text}
      </motion.span>
    </motion.span>
  );
}

function SplitLine({ text, delay, className }: { text: string; delay: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={`block ${className ?? ''}`}>
      {text.split(' ').map((w, i) => (
        <span key={`${w}-${i}`} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: '110%', rotate: 4 }}
            animate={{ y: '0%', rotate: 0 }}
            transition={{ delay: delay + i * 0.08, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {w}
          </motion.span>
          {'\u00A0'}
        </span>
      ))}
    </span>
  );
}

export function Hero({ ready }: { ready: boolean }) {
  const { t, lang } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);

  function onMove(e: MouseEvent<HTMLElement>) {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  const base = ready ? 0.15 : 99;

  return (
    <section ref={ref} id="top" onMouseMove={onMove} className="relative min-h-[100dvh] overflow-hidden pt-28 pb-16 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 andalus-pattern opacity-60" aria-hidden />
      <div className="pointer-events-none absolute -top-40 end-[-20%] h-[46rem] w-[46rem] rounded-full bg-gold-soft/30 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute bottom-[-30%] start-[-15%] h-[36rem] w-[36rem] rounded-full bg-crimson/10 blur-3xl" aria-hidden />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-12">
        <motion.div className="lg:col-span-7" style={reduce ? undefined : { y: textY }}>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: base, duration: 0.6 }}
            className="eyebrow flex items-center gap-2 text-crimson"
          >
            <Star className="h-3 w-3 text-gold" /> {t.hero.eyebrow}
          </motion.p>
          {ready && (
            <h1 key={lang} className="font-display mt-6 text-[3.1rem] leading-[0.95] font-medium tracking-tight text-ink sm:text-7xl lg:text-[6.4rem]">
              <SplitLine text={t.hero.line1} delay={base + 0.1} />
              <SplitLine text={t.hero.line2} delay={base + 0.45} className="italic latin-italic text-crimson" />
            </h1>
          )}
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: base + 0.9, duration: 0.8 }}
            className="mt-8 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg"
          >
            {t.hero.sub}
          </motion.p>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: base + 1.1, duration: 0.8 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <MagneticButton href="#join" testId="button-hero-join">
              {t.hero.join} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
            </MagneticButton>
            <a
              href="#events"
              data-testid="button-hero-events"
              className="inline-flex items-center gap-2 rounded-full border border-crimson/40 px-7 py-4 text-[0.95rem] font-semibold text-crimson transition-colors hover:border-crimson hover:bg-crimson/5"
            >
              <CalendarDays className="h-4 w-4" /> {t.hero.explore}
            </a>
          </motion.div>
          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={ready ? { opacity: 1 } : {}}
            transition={{ delay: base + 1.4 }}
            className="mt-14 flex flex-col gap-2 border-s-2 border-gold ps-5"
          >
            <p lang="es" dir="ltr" className="font-display text-xl italic text-ink rtl:text-end">«Muchas lenguas, una sola familia.»</p>
            <p lang="fr" dir="ltr" className="text-sm text-ink-muted rtl:text-end">Plus qu'un club — Culture • Art • Partage</p>
          </motion.div>
        </motion.div>

        <div className="relative lg:col-span-5">
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.92, y: 40 }}
            animate={ready ? { opacity: 1, scale: 1, y: 0 } : {}}
            transition={{ delay: base + 0.3, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-[82%] max-w-[26rem] sm:w-[70%] lg:w-full"
          >
            <div className="absolute -inset-10 rounded-full hairline-rings opacity-80 animate-slow-spin" aria-hidden />
            <div className="relative arch overflow-hidden border-[6px] border-silk shadow-2xl shadow-crimson/20 ring-1 ring-gold/60">
              <motion.img
                src={asset('group.jpg')}
                alt={t.hero.caption}
                className="aspect-[3/4] w-full scale-110 object-cover"
                style={reduce ? undefined : { y: imgY }}
                fetchPriority="high"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-crimson-deep/70 via-transparent to-transparent" />
              <p className="absolute bottom-5 inset-x-5 text-sm font-medium text-ivory">{t.hero.caption}</p>
            </div>
            <motion.img
              src={asset('logo.jpg')}
              alt=""
              aria-hidden
              className="absolute -bottom-8 -start-8 h-28 w-28 rounded-full border-4 border-ivory shadow-xl sm:h-32 sm:w-32"
              animate={reduce ? undefined : { rotate: [0, 6, 0, -6, 0] }}
              transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            />
            {ready && GREETINGS.map((g, i) => <Pill key={g.text} g={g} mx={mx} my={my} i={i} />)}
          </motion.div>
        </div>
      </div>

      <motion.a
        href="#manifesto"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: base + 1.8 }}
        className="relative mx-auto mt-16 flex w-fit flex-col items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted rtl:tracking-normal"
        data-testid="link-scroll"
      >
        {t.hero.scroll}
        <motion.span animate={reduce ? undefined : { y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity }}>
          <ArrowDown className="h-4 w-4 text-gold" />
        </motion.span>
      </motion.a>
    </section>
  );
}
