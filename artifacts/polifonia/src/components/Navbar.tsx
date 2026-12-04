import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { asset } from '@/lib/supabase';
import { useI18n } from '@/i18n/I18nProvider';
import type { Lang } from '@/types';
import { Star } from './brand';

const LANGS: Lang[] = ['en', 'fr', 'es', 'ar'];

export function LanguageSwitcher({ className, compact }: { className?: string; compact?: boolean }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t.nav.language} className={cn('relative flex items-center rounded-full border border-ink/10 bg-silk/70 p-1', className)}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          lang={l}
          data-testid={`button-lang-${l}`}
          className={cn(
            'relative z-10 rounded-full font-semibold transition-colors',
            compact ? 'px-2.5 py-1 text-[0.68rem]' : 'px-3 py-1.5 text-xs',
            lang === l ? 'text-ivory' : 'text-ink-muted hover:text-crimson',
          )}
        >
          {lang === l && (
            <motion.span layoutId={compact ? 'lang-pill-c' : 'lang-pill'} className="absolute inset-0 -z-10 rounded-full bg-crimson" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
          )}
          {l === 'ar' ? 'ع' : l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function Navbar() {
  const { t, dir } = useI18n();
  const { scrollY } = useScroll();
  const [shrunk, setShrunk] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, 'change', (v) => setShrunk(v > 60));

  const links = [
    { href: '#manifesto', label: t.nav.about },
    { href: '#pillars', label: t.nav.pillars },
    { href: '#gallery', label: t.nav.gallery },
    { href: '#voices', label: t.nav.voices },
    { href: '#events', label: t.nav.events },
  ];

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[300] focus:rounded-full focus:bg-crimson focus:px-4 focus:py-2 focus:text-ivory">
        {t.nav.skip}
      </a>
      <header className="fixed inset-x-0 top-0 z-[60] flex justify-center px-3 pt-3">
        <motion.nav
          aria-label="Main"
          animate={{ paddingTop: shrunk ? 6 : 12, paddingBottom: shrunk ? 6 : 12 }}
          transition={{ duration: 0.35 }}
          className={cn(
            'flex w-full max-w-7xl items-center justify-between gap-4 rounded-full border px-3 sm:px-4 transition-[background-color,border-color,box-shadow,max-width] duration-500',
            shrunk ? 'max-w-5xl border-gold/30 bg-ivory/75 shadow-lg shadow-crimson/5 backdrop-blur-xl' : 'border-transparent bg-ivory/30 backdrop-blur-md',
          )}
        >
          <a href="#top" className="flex items-center gap-3" aria-label={t.nav.home} data-testid="link-home">
            <motion.img
              src={asset('logo.jpg')}
              alt="Polifonía emblem"
              animate={{ width: shrunk ? 38 : 48, height: shrunk ? 38 : 48 }}
              className="rounded-full ring-1 ring-gold/50"
            />
            <span className="font-display text-xl font-semibold tracking-wide text-crimson">Polifonía</span>
          </a>
          <ul className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} data-testid={`link-nav-${l.href.slice(1)}`} className="group relative rounded-full px-3 py-2 text-sm font-medium text-ink/80 transition-colors hover:text-crimson">
                  {l.label}
                  <span className="absolute inset-x-3 bottom-1 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 rtl:origin-right" />
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <LanguageSwitcher className="hidden md:flex" compact={shrunk} />
            <a href="#join" data-testid="link-nav-join" className="hidden items-center gap-2 rounded-full bg-crimson px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-crimson-hot sm:inline-flex">
              <Star className="h-3 w-3 text-gold-soft" /> {t.nav.join}
            </a>
            <Dialog.Root open={open} onOpenChange={setOpen}>
              <Dialog.Trigger asChild>
                <button type="button" aria-label={t.nav.menu} data-testid="button-menu" className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-silk/70 text-ink lg:hidden">
                  <Menu className="h-5 w-5" />
                </button>
              </Dialog.Trigger>
              <AnimatePresence>
                {open && (
                  <Dialog.Portal forceMount>
                    <Dialog.Overlay asChild forceMount>
                      <motion.div className="fixed inset-0 z-[100] bg-nocturne/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
                    </Dialog.Overlay>
                    <Dialog.Content asChild forceMount dir={dir}>
                      <motion.div
                        className="fixed inset-y-0 end-0 z-[101] flex w-[min(88vw,24rem)] flex-col overflow-y-auto bg-ivory p-6 shadow-2xl"
                        initial={{ x: dir === 'rtl' ? '-100%' : '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: dir === 'rtl' ? '-100%' : '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 280 }}
                      >
                        <div className="pointer-events-none absolute inset-0 andalus-pattern opacity-50" aria-hidden />
                        <div className="relative flex items-center justify-between">
                          <img src={asset('logo.jpg')} alt="Polifonía" className="h-12 w-12 rounded-full ring-1 ring-gold/50" />
                          <Dialog.Title className="sr-only">Polifonía</Dialog.Title>
                          <Dialog.Description className="sr-only">{t.nav.menu}</Dialog.Description>
                          <Dialog.Close aria-label={t.nav.close} data-testid="button-close-menu" className="grid h-11 w-11 place-items-center rounded-full border border-ink/15">
                            <X className="h-5 w-5" />
                          </Dialog.Close>
                        </div>
                        <ul className="relative mt-10 flex flex-col gap-1">
                          {[...links, { href: '#join', label: t.nav.join }].map((l, i) => (
                            <motion.li key={l.href} initial={{ opacity: 0, x: dir === 'rtl' ? -30 : 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                              <a
                                href={l.href}
                                onClick={() => setOpen(false)}
                                data-testid={`link-drawer-${l.href.slice(1)}`}
                                className="flex items-baseline gap-4 border-b border-gold/25 py-4 font-display text-4xl text-ink transition-colors hover:text-crimson"
                              >
                                <span className="font-sans text-xs text-gold">0{i + 1}</span>
                                {l.label}
                              </a>
                            </motion.li>
                          ))}
                        </ul>
                        <motion.div className="relative mt-auto pt-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                          <LanguageSwitcher className="w-fit" />
                          <p className="mt-6 font-display text-xl italic latin-italic text-crimson">{t.footer.motto}</p>
                        </motion.div>
                      </motion.div>
                    </Dialog.Content>
                  </Dialog.Portal>
                )}
              </AnimatePresence>
            </Dialog.Root>
          </div>
        </motion.nav>
      </header>
    </>
  );
}
