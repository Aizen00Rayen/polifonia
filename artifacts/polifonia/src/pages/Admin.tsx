import { motion } from 'framer-motion';
import { CalendarDays, ExternalLink, Images, LogOut, MessageSquareQuote, RefreshCcw, Ticket, UserRoundCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import { asset, isPreviewMode } from '@/lib/supabase';
import { resetPreviewData, signOutAdmin } from '@/services/clubService';
import { useAdminSession } from '@/hooks/use-club';
import { useToast } from '@/hooks/use-toast';
import { Star } from '@/components/brand';
import { AdminLogin } from '@/components/admin/AdminLogin';
import { AdminError } from '@/components/admin/shared';
import { GalleryManager } from '@/components/admin/GalleryManager';
import { EventsManager } from '@/components/admin/EventsManager';
import { RsvpList } from '@/components/admin/RsvpList';
import { VoicesModeration } from '@/components/admin/VoicesModeration';
import { MembersReview } from '@/components/admin/MembersReview';

type Tab = 'members' | 'events' | 'rsvps' | 'gallery' | 'voices';
const TABS: Array<{ id: Tab; label: string; Icon: typeof Images }> = [
  { id: 'members', label: 'Applications', Icon: UserRoundCheck },
  { id: 'events', label: 'Events', Icon: CalendarDays },
  { id: 'rsvps', label: 'RSVPs', Icon: Ticket },
  { id: 'gallery', label: 'Gallery', Icon: Images },
  { id: 'voices', label: 'Voices wall', Icon: MessageSquareQuote },
];

export default function Admin() {
  const session = useAdminSession();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>('members');
  const [rsvpEvent, setRsvpEvent] = useState('all');

  useEffect(() => {
    document.title = 'Bureau — Polifonía admin';
  }, []);

  if (session.isLoading) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-ivory">
        <Star className="h-8 w-8 animate-twinkle text-gold" />
      </div>
    );
  }
  if (session.isError) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-ivory p-6" dir="ltr">
        <div className="w-full max-w-md"><AdminError error={session.error} onRetry={() => session.refetch()} /></div>
      </div>
    );
  }
  if (!session.data) return <AdminLogin />;
  if (!session.data.isAdmin) return <AdminLogin notAdminEmail={session.data.email} />;

  async function signOut() {
    try {
      await signOutAdmin();
      qc.removeQueries({ queryKey: ['admin'] });
    } catch (e) {
      toast({ title: 'Sign out failed', description: (e as Error).message, variant: 'destructive' });
    }
  }

  return (
    <div className="min-h-[100dvh] bg-ivory" dir="ltr" lang="en">
      <div className="pointer-events-none fixed inset-0 andalus-pattern opacity-30" aria-hidden />
      <header className="sticky top-0 z-40 border-b border-gold/30 bg-ivory/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <Link href="/" className="flex items-center gap-3" data-testid="link-admin-home">
            <img src={asset('logo.jpg')} alt="Polifonía" className="h-10 w-10 rounded-full ring-1 ring-gold/50" />
            <span className="hidden sm:block">
              <span className="block font-display text-xl leading-none text-crimson">Polifonía</span>
              <span className="text-xs text-ink-muted">Bureau dashboard</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            {isPreviewMode && (
              <>
                <span className="hidden rounded-full border border-gold/60 bg-gold-soft/30 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-ink md:inline" data-testid="badge-admin-preview">Preview data · localStorage</span>
                <button
                  type="button"
                  onClick={() => { resetPreviewData(); qc.invalidateQueries(); toast({ title: 'Preview data reset' }); }}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 px-3 text-sm font-semibold hover:border-gold"
                  data-testid="button-reset-preview"
                >
                  <RefreshCcw className="h-4 w-4" /> <span className="hidden sm:inline">Reset demo</span>
                </button>
              </>
            )}
            <span className="hidden text-sm text-ink-muted lg:inline" data-testid="text-admin-email">{session.data.email}</span>
            <Link href="/" className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 hover:border-gold" aria-label="View website" data-testid="link-view-site"><ExternalLink className="h-4 w-4" /></Link>
            <button type="button" onClick={signOut} className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-ivory hover:bg-crimson" data-testid="button-admin-signout">
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">{session.data.preview ? 'Leave demo' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
        <p className="eyebrow flex items-center gap-2 text-crimson"><Star className="h-3 w-3 text-gold" /> Back office</p>
        <h1 className="font-display mt-2 text-5xl text-ink sm:text-6xl">Bonjour, bureau.</h1>

        <nav role="tablist" aria-label="Admin sections" className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-2">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              data-testid={`tab-admin-${id}`}
              className={cn('relative inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors', tab === id ? 'border-crimson text-ivory' : 'border-ink/10 bg-silk text-ink-muted hover:text-crimson')}
            >
              {tab === id && <motion.span layoutId="admin-tab" className="absolute inset-0 rounded-full bg-crimson" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              <Icon className="relative h-4 w-4" />
              <span className="relative">{label}</span>
            </button>
          ))}
        </nav>

        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="mt-6" role="tabpanel">
          {tab === 'members' && <MembersReview />}
          {tab === 'events' && <EventsManager onViewRsvps={(id) => { setRsvpEvent(id); setTab('rsvps'); }} />}
          {tab === 'rsvps' && <RsvpList eventId={rsvpEvent} onEventChange={setRsvpEvent} />}
          {tab === 'gallery' && <GalleryManager />}
          {tab === 'voices' && <VoicesModeration />}
        </motion.div>
      </div>
    </div>
  );
}
