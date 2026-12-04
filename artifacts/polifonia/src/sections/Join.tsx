import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useMemo, useState } from 'react';
import { z } from 'zod';
import { cn } from '@/lib/utils';
import { asset } from '@/lib/supabase';
import { useI18n } from '@/i18n/I18nProvider';
import { useCreateApplication } from '@/hooks/use-club';
import { Field, SectionHeading, SparkleBurst, Star, inputClass } from '@/components/brand';
import { PILLAR_KEYS } from '@/types';

const LANGS = ['Arabic', 'French', 'Spanish', 'English', 'Tamazight', 'German', 'Italian', 'Turkish', 'Chinese', 'Russian'];

interface Data {
  full_name: string;
  email: string;
  phone: string;
  university_department: string;
  spoken: string[];
  learning: string[];
  interests: string[];
  talents: string;
  motivation: string;
}
const EMPTY: Data = { full_name: '', email: '', phone: '', university_department: '', spoken: [], learning: [], interests: [], talents: '', motivation: '' };

function Chips({ options, value, onChange, label, testId, render }: { options: string[]; value: string[]; onChange: (v: string[]) => void; label: string; testId: string; render?: (o: string) => string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
            data-testid={`${testId}-${o.toLowerCase()}`}
            className={cn('inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-all', on ? 'border-crimson bg-crimson text-ivory' : 'border-ink/15 bg-silk text-ink hover:border-crimson/50')}
          >
            {on && <Check className="h-3.5 w-3.5" />}
            {render ? render(o) : o}
          </button>
        );
      })}
    </div>
  );
}

export function Join() {
  const { t, dir } = useI18n();
  const reduce = useReducedMotion();
  const create = useCreateApplication();
  const [step, setStep] = useState(0);
  const [dirn, setDirn] = useState(1);
  const [data, setData] = useState<Data>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const schemas = useMemo(
    () => [
      z.object({
        full_name: z.string().trim().min(3, t.common.tooShort).max(80, t.common.tooLong),
        email: z.string().trim().email(t.common.invalidEmail),
        phone: z.string().trim().max(24, t.common.tooLong).regex(/^[0-9+\s()-]*$/, t.common.error),
        university_department: z.string().trim().min(2, t.common.required).max(100, t.common.tooLong),
      }),
      z.object({ spoken: z.array(z.string()).min(1, t.common.pickOne), learning: z.array(z.string()) }),
      z.object({
        interests: z.array(z.string()).min(1, t.common.pickOne),
        talents: z.string().max(200, t.common.tooLong),
        motivation: z.string().trim().min(20, t.common.tooShort).max(1000, t.common.tooLong),
      }),
    ],
    [t],
  );

  const set = <K extends keyof Data>(k: K, v: Data[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    setErrors((e) => ({ ...e, [k]: '' }));
  };

  function validate(): boolean {
    const res = schemas[step].safeParse(data);
    if (res.success) {
      setErrors({});
      return true;
    }
    const next: Record<string, string> = {};
    for (const issue of res.error.issues) next[String(issue.path[0])] = issue.message;
    setErrors(next);
    return false;
  }

  function next() {
    if (!validate()) return;
    if (step < 2) {
      setDirn(1);
      setStep((s) => s + 1);
      return;
    }
    const talents = data.talents.trim();
    create.mutate(
      {
        full_name: data.full_name.trim(),
        email: data.email.trim(),
        phone: data.phone.trim() || null,
        university_department: data.university_department.trim(),
        languages: [...data.spoken.map((l) => `${l} (native/fluent)`), ...data.learning.map((l) => `${l} (learning)`)],
        interests: data.interests,
        motivation: talents ? `${data.motivation.trim()}\n\nTalents: ${talents}` : data.motivation.trim(),
      },
      { onSuccess: () => setDone(true) },
    );
  }
  function back() {
    setDirn(-1);
    setStep((s) => Math.max(0, s - 1));
  }
  function restart() {
    setData(EMPTY);
    setStep(0);
    setDone(false);
    create.reset();
  }

  const sign = dir === 'rtl' ? -1 : 1;
  const variants = {
    enter: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: 60 * d * sign }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: -60 * d * sign }),
  };

  return (
    <section id="join" className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32">
      <div className="pointer-events-none absolute -end-40 top-20 h-[40rem] w-[40rem] rounded-full hairline-rings opacity-60" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading eyebrow={t.join.eyebrow} title={t.join.title} intro={t.join.intro} />
          <div className="relative mt-12 hidden lg:block">
            <img src={asset('chess.jpg')} alt="Members playing chess at a Polifonía meetup" className="arch aspect-[3/4] w-4/5 border-[6px] border-silk object-cover shadow-xl" loading="lazy" />
            <img src={asset('logo.jpg')} alt="" aria-hidden className="absolute -bottom-6 end-10 h-28 w-28 rounded-full border-4 border-ivory shadow-xl" />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-[2rem] border border-gold/40 bg-silk p-6 shadow-xl shadow-crimson/5 sm:p-10">
            {!done && (
              <ol className="mb-10 flex items-center gap-3" aria-label="Progress">
                {t.join.steps.map((s, i) => (
                  <li key={s} className="flex flex-1 items-center gap-3" aria-current={i === step ? 'step' : undefined}>
                    <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full border text-sm font-bold transition-colors', i < step ? 'border-crimson bg-crimson text-ivory' : i === step ? 'border-gold bg-gold text-ink' : 'border-ink/15 text-ink-muted')}>
                      {i < step ? <Check className="h-4 w-4" /> : i + 1}
                    </span>
                    <span className={cn('hidden text-sm font-semibold sm:block', i === step ? 'text-ink' : 'text-ink-muted')}>{s}</span>
                    {i < 2 && <span className="h-px flex-1 bg-gold/40" />}
                  </li>
                ))}
              </ol>
            )}

            <AnimatePresence mode="wait" custom={dirn}>
              {done ? (
                <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative flex flex-col items-center py-12 text-center" data-testid="status-join-success">
                  <SparkleBurst count={26} />
                  <motion.div initial={reduce ? false : { scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 12 }} className="grid h-24 w-24 place-items-center rounded-full bg-crimson text-gold">
                    <Star className="h-10 w-10" />
                  </motion.div>
                  <h3 className="font-display mt-8 text-4xl text-ink sm:text-5xl">{t.join.doneTitle}</h3>
                  <p className="mt-4 max-w-md text-ink-muted">{t.join.doneBody}</p>
                  <button type="button" onClick={restart} className="mt-8 rounded-full border border-crimson/40 px-6 py-3 text-sm font-semibold text-crimson hover:bg-crimson hover:text-ivory" data-testid="button-join-again">
                    {t.join.again}
                  </button>
                </motion.div>
              ) : (
                <motion.div key={step} custom={dirn} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                  {step === 0 && (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label={t.join.fullName} htmlFor="j-name" error={errors.full_name}>
                        <input id="j-name" autoComplete="name" className={inputClass} value={data.full_name} onChange={(e) => set('full_name', e.target.value)} aria-invalid={!!errors.full_name} data-testid="input-join-name" />
                      </Field>
                      <Field label={t.join.email} htmlFor="j-email" error={errors.email}>
                        <input id="j-email" type="email" autoComplete="email" className={inputClass} value={data.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email} data-testid="input-join-email" />
                      </Field>
                      <Field label={t.join.phone} htmlFor="j-phone" error={errors.phone}>
                        <input id="j-phone" type="tel" autoComplete="tel" dir="ltr" className={inputClass} value={data.phone} onChange={(e) => set('phone', e.target.value)} aria-invalid={!!errors.phone} data-testid="input-join-phone" />
                      </Field>
                      <Field label={t.join.department} htmlFor="j-dept" error={errors.university_department}>
                        <input id="j-dept" className={inputClass} value={data.university_department} onChange={(e) => set('university_department', e.target.value)} aria-invalid={!!errors.university_department} data-testid="input-join-department" />
                      </Field>
                    </div>
                  )}
                  {step === 1 && (
                    <div className="flex flex-col gap-8">
                      <div>
                        <p className="mb-3 text-sm font-semibold text-ink">{t.join.spoken} <span className="font-normal text-ink-muted">— {t.join.nativeTag}</span></p>
                        <Chips label={t.join.spoken} options={LANGS} value={data.spoken} onChange={(v) => set('spoken', v)} testId="chip-spoken" />
                        {errors.spoken && <p role="alert" className="mt-2 text-xs font-medium text-crimson-hot">{errors.spoken}</p>}
                      </div>
                      <div>
                        <p className="mb-3 text-sm font-semibold text-ink">{t.join.learning} <span className="font-normal text-ink-muted">— {t.join.learningTag}</span></p>
                        <Chips label={t.join.learning} options={LANGS.filter((l) => !data.spoken.includes(l))} value={data.learning} onChange={(v) => set('learning', v)} testId="chip-learning" />
                      </div>
                    </div>
                  )}
                  {step === 2 && (
                    <div className="flex flex-col gap-6">
                      <div>
                        <p className="mb-3 text-sm font-semibold text-ink">{t.join.pillars}</p>
                        <Chips label={t.join.pillars} options={PILLAR_KEYS} value={data.interests} onChange={(v) => set('interests', v)} testId="chip-pillar" render={(k) => t.pillars.items[k as keyof typeof t.pillars.items].title} />
                        {errors.interests && <p role="alert" className="mt-2 text-xs font-medium text-crimson-hot">{errors.interests}</p>}
                      </div>
                      <Field label={t.join.talents} htmlFor="j-talents" error={errors.talents}>
                        <input id="j-talents" className={inputClass} placeholder={t.join.talentsPh} value={data.talents} onChange={(e) => set('talents', e.target.value)} data-testid="input-join-talents" />
                      </Field>
                      <Field label={t.join.motivation} htmlFor="j-motivation" error={errors.motivation} hint={`${data.motivation.length}/1000`}>
                        <textarea id="j-motivation" rows={4} dir="auto" className={cn(inputClass, 'resize-none')} placeholder={t.join.motivationPh} value={data.motivation} onChange={(e) => set('motivation', e.target.value)} aria-invalid={!!errors.motivation} data-testid="input-join-motivation" />
                      </Field>
                      {create.isError && (
                        <p role="alert" className="rounded-xl bg-crimson/10 px-4 py-3 text-sm text-crimson-hot">
                          {(create.error as Error).message}
                        </p>
                      )}
                    </div>
                  )}
                  <div className="mt-10 flex items-center justify-between gap-3">
                    <button type="button" onClick={back} disabled={step === 0} className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-ink-muted hover:text-ink disabled:invisible" data-testid="button-join-back">
                      <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" /> {t.join.back}
                    </button>
                    <button type="button" onClick={next} disabled={create.isPending} className="inline-flex items-center gap-2 rounded-full bg-crimson px-7 py-3.5 text-sm font-semibold text-ivory hover:bg-crimson-hot disabled:opacity-60" data-testid="button-join-next">
                      {step < 2 ? t.join.next : create.isPending ? t.common.sending : t.join.submit}
                      {step < 2 ? <ArrowRight className="h-4 w-4 rtl:-scale-x-100" /> : <Star className="h-3 w-3 text-gold-soft" />}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
