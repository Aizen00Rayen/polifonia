import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PenLine } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { cn } from '@/lib/utils';
import { asset } from '@/lib/supabase';
import { useI18n } from '@/i18n/I18nProvider';
import { useCreateVoice, useVoices } from '@/hooks/use-club';
import { useToast } from '@/hooks/use-toast';
import { EmptyState, ErrorState, Field, SectionHeading, Star, inputClass } from '@/components/brand';
import { Modal } from '@/components/Modal';
import { LANGUAGE_TAGS, type Voice } from '@/types';

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
const isArabic = (s: string) => /[\u0600-\u06FF]/.test(s);

function Note({ v, i }: { v: Voice; i: number }) {
  const reduce = useReducedMotion();
  const h = hash(v.id);
  const rot = (h % 9) - 4;
  const arabic = isArabic(v.message);
  const crimson = v.ink_color === 'crimson';
  return (
    <motion.li
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, scale: 0.4, y: -60, rotate: rot * 4 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: rot }}
      exit={{ opacity: 0, scale: 0.6 }}
      transition={{ type: 'spring', damping: 16, stiffness: 160, delay: Math.min(i, 12) * 0.03 }}
      whileHover={reduce ? undefined : { scale: 1.05, rotate: 0, zIndex: 5 }}
      className="relative mb-6 break-inside-avoid"
      data-testid={`card-voice-${v.id}`}
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -(3 + (h % 5)), 0] }}
        transition={{ duration: 4 + (h % 4), repeat: Infinity, ease: 'easeInOut' }}
        className={cn(
          'relative rounded-sm px-5 pb-5 pt-6 shadow-[0_10px_24px_-12px_rgba(84,6,17,0.35)]',
          h % 3 === 0 ? 'bg-silk' : h % 3 === 1 ? 'bg-[#fbefd6]' : 'bg-[#fff6e6]',
        )}
      >
        <span className={cn('absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 rotate-[-3deg]', crimson ? 'bg-crimson/25' : 'bg-gold/40')} aria-hidden />
        <p
          dir="auto"
          lang={v.language_tag.toLowerCase()}
          className={cn('leading-snug', arabic ? 'font-[Amiri] text-2xl' : 'font-hand text-[1.6rem]', crimson ? 'text-crimson' : 'text-[#a8720f]')}
        >
          {v.message}
        </p>
        <div className="mt-4 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-ink" dir="auto">— {v.author_name}</span>
          <span className={cn('rounded-full px-2 py-0.5 font-bold tracking-wider', crimson ? 'bg-crimson text-ivory' : 'bg-gold text-ink')}>{v.language_tag}</span>
        </div>
      </motion.div>
    </motion.li>
  );
}

function VoiceForm({ onDone }: { onDone: () => void }) {
  const { t, lang } = useI18n();
  const { toast } = useToast();
  const create = useCreateVoice();
  const schema = useMemo(
    () =>
      z.object({
        author_name: z.string().trim().min(2, t.common.tooShort).max(40, t.common.tooLong),
        language_tag: z.enum(LANGUAGE_TAGS),
        message: z.string().trim().min(3, t.common.tooShort).max(160, t.common.tooLong),
        ink_color: z.enum(['crimson', 'gold']),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { author_name: '', language_tag: lang.toUpperCase() as Values['language_tag'], message: '', ink_color: 'crimson' },
  });
  const ink = form.watch('ink_color');
  const msg = form.watch('message');

  const onSubmit = form.handleSubmit((values) =>
    create.mutate(values, {
      onSuccess: () => {
        toast({ title: t.voices.success });
        onDone();
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
        <Field label={t.voices.name} htmlFor="voice-name" error={form.formState.errors.author_name?.message}>
          <input id="voice-name" className={inputClass} autoComplete="given-name" aria-invalid={!!form.formState.errors.author_name} data-testid="input-voice-name" {...form.register('author_name')} />
        </Field>
        <Field label={t.voices.language} htmlFor="voice-lang">
          <select id="voice-lang" className={inputClass} data-testid="select-voice-language" {...form.register('language_tag')}>
            {LANGUAGE_TAGS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label={t.voices.message} htmlFor="voice-msg" error={form.formState.errors.message?.message} hint={`${msg.length}/160`}>
        <textarea
          id="voice-msg"
          rows={3}
          dir="auto"
          aria-invalid={!!form.formState.errors.message}
          className={cn(inputClass, 'resize-none text-2xl', isArabic(msg) ? 'font-[Amiri]' : 'font-hand', ink === 'crimson' ? 'text-crimson' : 'text-[#a8720f]')}
          data-testid="input-voice-message"
          {...form.register('message')}
        />
      </Field>
      <fieldset>
        <legend className="text-sm font-semibold text-ink">{t.voices.ink}</legend>
        <div className="mt-2 flex gap-3">
          {(['crimson', 'gold'] as const).map((c) => (
            <label key={c} className={cn('flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold', ink === c ? 'border-ink bg-ink text-ivory' : 'border-ink/15')}>
              <input type="radio" value={c} className="sr-only" data-testid={`radio-ink-${c}`} {...form.register('ink_color')} />
              <span className={cn('h-4 w-4 rounded-full', c === 'crimson' ? 'bg-crimson' : 'bg-gold')} />
              {c === 'crimson' ? t.voices.crimson : t.voices.gold}
            </label>
          ))}
        </div>
      </fieldset>
      {create.isError && (
        <p role="alert" className="rounded-xl bg-crimson/10 px-4 py-3 text-sm text-crimson-hot">
          {(create.error as Error).message}
        </p>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onDone} className="rounded-full px-5 py-3 text-sm font-semibold text-ink-muted hover:text-ink" data-testid="button-voice-cancel">
          {t.voices.cancel}
        </button>
        <button type="submit" disabled={create.isPending} className="inline-flex items-center gap-2 rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-ivory hover:bg-crimson-hot disabled:opacity-60" data-testid="button-voice-submit">
          <Star className="h-3 w-3 text-gold-soft" /> {create.isPending ? t.common.sending : t.voices.submit}
        </button>
      </div>
    </form>
  );
}

export function Voices() {
  const { t, formatNumber } = useI18n();
  const { data, isLoading, isError, error, refetch } = useVoices();
  const [open, setOpen] = useState(false);

  return (
    <section id="voices" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow={t.voices.eyebrow} title={t.voices.title} intro={t.voices.intro} />
          </div>
          <div className="flex items-end gap-6 lg:col-span-5 lg:justify-end">
            <img src={asset('tshirt.jpg')} alt="The original signed Tlemcen shirt" className="hidden h-36 w-28 rotate-3 rounded-xl border-4 border-silk object-cover shadow-lg sm:block" loading="lazy" />
            <div>
              <p className="font-display text-6xl text-crimson" data-testid="text-voice-count">{formatNumber(data?.length ?? 0)}</p>
              <p className="text-sm text-ink-muted">{t.voices.count}</p>
              <button
                type="button"
                onClick={() => setOpen(true)}
                data-testid="button-leave-voice"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-ivory transition-colors hover:bg-crimson"
              >
                <PenLine className="h-4 w-4" /> {t.voices.cta} <Star className="h-3 w-3 text-gold" />
              </button>
            </div>
          </div>
        </div>

        <div className="paper-board relative mt-14 overflow-hidden rounded-[2rem] border border-gold/40 p-5 shadow-inner sm:p-10">
          <div className="pointer-events-none absolute inset-4 rounded-[1.5rem] border border-dashed border-crimson/15" aria-hidden />
          {isLoading ? (
            <div className="columns-1 gap-6 sm:columns-2 lg:columns-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="mb-6 h-36 animate-pulse rounded-sm bg-silk/80" />
              ))}
            </div>
          ) : isError ? (
            <ErrorState message={`${t.voices.error} ${(error as Error)?.message ?? ''}`} onRetry={() => refetch()} />
          ) : (data?.length ?? 0) === 0 ? (
            <EmptyState message={t.voices.empty} />
          ) : (
            <ul className="relative columns-1 gap-6 sm:columns-2 lg:columns-4">
              <AnimatePresence initial={false}>
                {data!.map((v, i) => (
                  <Note key={v.id} v={v} i={i} />
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </div>
      <Modal open={open} onOpenChange={setOpen} title={t.voices.formTitle} description={t.voices.formHint}>
        <VoiceForm onDone={() => setOpen(false)} />
      </Modal>
    </section>
  );
}
