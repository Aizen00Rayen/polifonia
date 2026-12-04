import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/i18n/I18nProvider';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  hideHeader?: boolean;
}

/** Accessible animated dialog (Radix focus trap + Escape + aria) in the parchment style. */
export function Modal({ open, onOpenChange, title, description, children, className, hideHeader }: ModalProps) {
  const reduce = useReducedMotion();
  const { t, dir } = useI18n();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[100] bg-nocturne/70 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount dir={dir}>
              <motion.div
                className={cn(
                  'fixed z-[101] inset-x-3 bottom-3 top-auto max-h-[92dvh] overflow-y-auto rounded-[1.75rem] border border-gold/40 bg-ivory p-6 shadow-2xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[min(92vw,34rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:p-8',
                  className,
                )}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
                transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              >
                <div className="pointer-events-none absolute inset-0 rounded-[1.75rem] andalus-pattern opacity-40" aria-hidden />
                <div className="relative">
                  <div className={cn('mb-6 flex items-start justify-between gap-4', hideHeader && 'sr-only')}>
                    <div>
                      <Dialog.Title className="font-display text-3xl font-medium leading-tight text-ink">{title}</Dialog.Title>
                      {description ? (
                        <Dialog.Description className="mt-2 text-sm text-ink-muted">{description}</Dialog.Description>
                      ) : (
                        <Dialog.Description className="sr-only">{title}</Dialog.Description>
                      )}
                    </div>
                    <Dialog.Close
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/15 text-ink transition-colors hover:border-crimson hover:text-crimson"
                      aria-label={t.common.close}
                      data-testid="button-close-modal"
                    >
                      <X className="h-4 w-4" />
                    </Dialog.Close>
                  </div>
                  {children}
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
