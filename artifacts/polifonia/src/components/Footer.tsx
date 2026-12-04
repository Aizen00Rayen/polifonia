import { ArrowUp, MapPin } from 'lucide-react';
import { SiFacebook, SiInstagram, SiTiktok } from 'react-icons/si';
import { Link } from 'wouter';
import { asset } from '@/lib/supabase';
import { useI18n } from '@/i18n/I18nProvider';
import { Star } from './brand';

// Only show verified club links configured by the site owner.
const SOCIALS = [
  { label: 'Instagram', href: (import.meta.env.VITE_INSTAGRAM_URL as string | undefined) || 'https://www.instagram.com/polifonia.club/', Icon: SiInstagram },
  { label: 'Facebook', href: import.meta.env.VITE_FACEBOOK_URL as string | undefined, Icon: SiFacebook },
  { label: 'TikTok', href: import.meta.env.VITE_TIKTOK_URL as string | undefined, Icon: SiTiktok },
].filter((social) => social.href?.startsWith('https://'));

export function Footer() {
  const { t } = useI18n();
  const links = [
    { href: '#manifesto', label: t.nav.about },
    { href: '#pillars', label: t.nav.pillars },
    { href: '#gallery', label: t.nav.gallery },
    { href: '#voices', label: t.nav.voices },
    { href: '#events', label: t.nav.events },
    { href: '#join', label: t.nav.join },
  ];
  return (
    <footer className="relative overflow-hidden bg-crimson-deep text-ivory">
      <div className="pointer-events-none absolute -end-40 -top-40 h-[34rem] w-[34rem] rounded-full hairline-rings opacity-60 animate-slow-spin" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-20 sm:px-8">
        <div className="flex flex-col gap-6 border-b border-gold/25 pb-14">
          <Star className="h-6 w-6 text-gold animate-twinkle" />
          <p className="font-display text-5xl leading-[0.98] sm:text-7xl lg:text-8xl max-w-5xl text-balance">
            <span className="italic latin-italic">{t.footer.motto}</span>
          </p>
          <p className="font-display text-xl text-gold-soft" dir="rtl" lang="ar">
            لغات كثيرة، وعائلة واحدة.
          </p>
        </div>
        <div className="grid gap-12 py-14 md:grid-cols-12">
          <div className="md:col-span-5 flex items-start gap-5">
            <img src={asset('logo.jpg')} alt="Polifonía emblem" className="h-20 w-20 rounded-full ring-2 ring-gold/50" loading="lazy" />
            <div className="space-y-3 text-sm text-ivory/75">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-3 py-1 text-xs font-semibold text-gold-soft" data-testid="badge-location">
                <MapPin className="h-3.5 w-3.5" /> {t.footer.location}
              </span>
              <p>{t.footer.university}</p>
            </div>
          </div>
          <nav className="md:col-span-3" aria-label={t.footer.quick}>
            <p className="eyebrow text-gold">{t.footer.quick}</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-ivory/80 hover:text-gold-soft" data-testid={`link-footer-${l.href.slice(1)}`}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-4">
            {SOCIALS.length > 0 && <p className="eyebrow text-gold">{t.footer.follow}</p>}
            <div className="mt-5 flex gap-3">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  data-testid={`link-social-${label.toLowerCase()}`}
                  className="grid h-12 w-12 place-items-center rounded-full border border-gold/40 text-ivory transition-all hover:-translate-y-1 hover:border-gold hover:bg-gold hover:text-ink"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
            <img src={asset('university.jpg')} alt="Polifonía seal — Université Abou Bekr Belkaïd, Tlemcen" className="mt-8 h-20 w-auto rounded-full opacity-90" loading="lazy" />
          </div>
        </div>
        <div className="flex flex-col items-start justify-between gap-4 border-t border-gold/20 pt-6 text-xs text-ivory/60 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {t.footer.rights}{' '}
            <span>
              {t.footer.credit}{' '}
              <a
                href="https://www.instagram.com/h.a_rayen/"
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="font-semibold text-ivory/80 underline decoration-gold/50 underline-offset-2 hover:text-gold-soft"
                data-testid="link-credit"
              >
                HOUARI A. Rayen
              </a>
            </span>
          </p>
          <div className="flex items-center gap-5">
            <Link href="/admin" className="hover:text-gold-soft" data-testid="link-admin">
              {t.footer.admin}
            </Link>
            <a href="#top" className="inline-flex items-center gap-1 hover:text-gold-soft" data-testid="link-top">
              <ArrowUp className="h-3.5 w-3.5" /> {t.footer.top}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
