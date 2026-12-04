import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/i18n/I18nProvider';

export const STAR_PATH = 'M12 0C12.9 7.6 16.4 11.1 24 12C16.4 12.9 12.9 16.4 12 24C11.1 16.4 7.6 12.9 0 12C7.6 11.1 11.1 7.6 12 0Z';

export function Star({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('inline-block shrink-0', className)} aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      <path d={STAR_PATH} fill="currentColor" />
    </svg>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  tone = 'light',
  align = 'start',
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  tone?: 'light' | 'dark';
  align?: 'start' | 'center';
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center')}>
      <motion.p
        initial={reduce ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6 }}
        className={cn('eyebrow flex items-center gap-2', align === 'center' && 'justify-center', tone === 'dark' ? 'text-gold' : 'text-crimson')}
      >
        <Star className="h-3 w-3 text-gold" /> {eyebrow}
      </motion.p>
      <motion.h2
        initial={reduce ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'font-display mt-4 text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-7xl font-medium tracking-tight text-balance',
          tone === 'dark' ? 'text-ivory' : 'text-ink',
        )}
      >
        {title}
      </motion.h2>
      {intro && (
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.7, delay: 0.16 }}
          className={cn('mt-5 text-base sm:text-lg leading-relaxed', tone === 'dark' ? 'text-ivory/70' : 'text-ink-muted')}
        >
          {intro}
        </motion.p>
      )}
      {children}
    </div>
  );
}

export function ErrorState({ message, onRetry, tone = 'light' }: { message: string; onRetry: () => void; tone?: 'light' | 'dark' }) {
  const { t } = useI18n();
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center gap-4 rounded-3xl border border-dashed px-6 py-12 text-center',
        tone === 'dark' ? 'border-gold/30 text-ivory/80' : 'border-crimson/25 text-ink-muted',
      )}
    >
      <AlertTriangle className="h-6 w-6 text-gold" />
      <p className="max-w-md">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        data-testid="button-retry"
        className="inline-flex items-center gap-2 rounded-full border border-gold/60 px-5 py-2 text-sm font-semibold hover:bg-gold/15 transition-colors"
      >
        <RotateCcw className="h-4 w-4" /> {t.common.retry}
      </button>
    </div>
  );
}

export function EmptyState({ message, tone = 'light' }: { message: string; tone?: 'light' | 'dark' }) {
  return (
    <div className={cn('relative flex flex-col items-center gap-4 overflow-hidden rounded-3xl px-6 py-16 text-center', tone === 'dark' ? 'text-ivory/70' : 'text-ink-muted')}>
      <div className="relative h-20 w-20 hairline-rings rounded-full grid place-items-center">
        <Star className="h-7 w-7 text-gold animate-twinkle" />
      </div>
      <p className="font-display text-2xl italic latin-italic max-w-md">{message}</p>
    </div>
  );
}

export function SparkleBurst({ count = 18 }: { count?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const dist = 90 + (i % 3) * 45;
        return (
          <motion.span
            key={i}
            className="absolute text-gold"
            initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
            animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, scale: [0, 1.2, 0.6], opacity: [1, 1, 0], rotate: 180 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: (i % 4) * 0.04 }}
          >
            <Star className={i % 2 ? 'h-3 w-3' : 'h-5 w-5 text-gold-soft'} />
          </motion.span>
        );
      })}
    </div>
  );
}

export const inputClass =
  'w-full rounded-xl border border-ink/15 bg-silk/80 px-4 py-3 text-[0.95rem] text-ink placeholder:text-ink-muted/60 transition-colors focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40 aria-[invalid=true]:border-crimson-hot';

export function Field({ label, error, htmlFor, children, hint }: { label: string; error?: string; htmlFor: string; children: ReactNode; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-ink-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-crimson-hot">
          {error}
        </p>
      )}
    </div>
  );
}
