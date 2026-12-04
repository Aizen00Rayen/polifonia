import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { asset } from '@/lib/supabase';
import { useI18n } from '@/i18n/I18nProvider';
import { SectionHeading, Star } from '@/components/brand';

const MARQUEE = ['Muchas lenguas, una sola familia', 'Plus qu\'un club', 'لغات كثيرة، عائلة واحدة', 'Culture • Art • Partage', 'Many languages, one family', 'Azul fellawen'];

export function Manifesto() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y1 = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-30, 50]);

  return (
    <section id="manifesto" className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow={t.about.eyebrow} title={t.about.title} />
            <div className="mt-10 grid gap-6 text-lg leading-relaxed text-ink-muted sm:grid-cols-2">
              <p className="first-letter:float-start first-letter:me-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-crimson">{t.about.p1}</p>
              <p>{t.about.p2}</p>
            </div>
            <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-gold/30 bg-gold/30 sm:grid-cols-4">
              {t.about.stats.map((s, i) => (
                <motion.div
                  key={s.l}
                  initial={reduce ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.6 }}
                  className="bg-silk p-6"
                >
                  <dt className="sr-only">{s.l}</dt>
                  <dd className="font-display text-5xl text-crimson" data-testid={`text-stat-${i}`}>{s.v}</dd>
                  <dd className="mt-2 text-sm text-ink-muted">{s.l}</dd>
                </motion.div>
              ))}
            </dl>
          </div>
          <div ref={ref} className="relative min-h-[34rem] lg:col-span-5">
            <motion.figure style={reduce ? undefined : { y: y1 }} className="absolute end-0 top-0 w-[68%] rotate-2 overflow-hidden rounded-[2rem] border-[5px] border-silk shadow-xl">
              <img src={asset('plurilingual.jpg')} alt="Plurilingual Club Day, emblem and chalkboard" className="aspect-[3/4] w-full object-cover" loading="lazy" />
            </motion.figure>
            <motion.figure style={reduce ? undefined : { y: y2 }} className="absolute bottom-0 start-0 w-[58%] -rotate-3 overflow-hidden rounded-[2rem] border-[5px] border-silk shadow-xl">
              <img src={asset('tshirt.jpg')} alt="Members holding the signed Tlemcen shirt" className="aspect-[3/4] w-full object-cover" loading="lazy" />
            </motion.figure>
            <div className="absolute start-[52%] top-[44%] z-10 grid h-24 w-24 -translate-x-1/2 place-items-center rounded-full bg-crimson text-gold shadow-xl rtl:translate-x-1/2">
              <Star className="h-9 w-9 animate-twinkle" />
            </div>
          </div>
        </div>
        <div className="mt-24 flex flex-col items-center gap-5 text-center sm:flex-row sm:text-start">
          <img src={asset('university.jpg')} alt="Polifonía seal — Université Abou Bekr Belkaïd, Tlemcen" className="h-24 w-auto rounded-full" loading="lazy" />
          <p className="font-display text-2xl text-ink">{t.about.affiliation}</p>
        </div>
      </div>
      <div className="mt-20 overflow-hidden border-y border-gold/40 bg-crimson py-5 text-ivory" aria-hidden>
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i} className="flex items-center gap-10 font-display text-3xl italic sm:text-4xl">
              {m}
              <Star className="h-5 w-5 text-gold" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
