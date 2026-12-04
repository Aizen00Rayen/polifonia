import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { ArrowLeft, KeyRound, LogIn, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'wouter';
import { z } from 'zod';
import { asset, isPreviewMode } from '@/lib/supabase';
import { enterDemoAdmin, signInAdmin, signOutAdmin } from '@/services/clubService';
import { Field, Star, inputClass } from '@/components/brand';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
type V = z.infer<typeof schema>;

export function AdminLogin({ notAdminEmail }: { notAdminEmail?: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const form = useForm<V>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  const onSubmit = form.handleSubmit(async (v) => {
    setError(null);
    setPending(true);
    try {
      await signInAdmin(v.email, v.password);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  });

  return (
    <div className="relative grid min-h-[100dvh] place-items-center overflow-hidden bg-ivory px-4 py-12" dir="ltr">
      <div className="pointer-events-none absolute inset-0 andalus-pattern opacity-60" aria-hidden />
      <div className="pointer-events-none absolute -end-40 -top-40 h-[40rem] w-[40rem] rounded-full hairline-rings opacity-70 animate-slow-spin" aria-hidden />
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="relative w-full max-w-md rounded-[2rem] border border-gold/40 bg-silk p-8 shadow-2xl shadow-crimson/10 sm:p-10">
        <img src={asset('logo.jpg')} alt="Polifonía emblem" className="mx-auto h-20 w-20 rounded-full ring-2 ring-gold/50" />
        <p className="eyebrow mt-6 flex items-center justify-center gap-2 text-crimson">
          <Star className="h-3 w-3 text-gold" /> Bureau access
        </p>
        <h1 className="font-display mt-3 text-center text-4xl text-ink">The club's back office</h1>

        {notAdminEmail ? (
          <div className="mt-8 rounded-2xl border border-crimson/20 bg-crimson/5 p-5 text-sm text-ink" role="alert" data-testid="status-not-admin">
            <p className="flex items-center gap-2 font-semibold text-crimson"><ShieldAlert className="h-4 w-4" /> Not authorised</p>
            <p className="mt-2 text-ink-muted">
              {notAdminEmail} is signed in but does not have the admin role. An existing admin must set <code className="rounded bg-cream px-1">app_metadata.role = "admin"</code> for this account.
            </p>
            <button type="button" onClick={() => void signOutAdmin()} className="mt-4 rounded-full border border-crimson/40 px-4 py-2 font-semibold text-crimson hover:bg-crimson hover:text-ivory" data-testid="button-signout">
              Sign out
            </button>
          </div>
        ) : isPreviewMode ? (
          <div className="mt-8 space-y-4 text-sm">
            <div className="rounded-2xl border border-gold/50 bg-gold-soft/20 p-5 text-ink" data-testid="status-preview-admin">
              <p className="font-semibold">Preview mode — Supabase is not configured</p>
              <p className="mt-2 text-ink-muted">
                There is no real authentication in preview. Enter the demo dashboard to manage the local preview data stored in this browser. Configure <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to enable secure email/password sign-in.
              </p>
            </div>
            <button type="button" onClick={enterDemoAdmin} className="flex w-full items-center justify-center gap-2 rounded-full bg-crimson px-6 py-4 font-semibold text-ivory hover:bg-crimson-hot" data-testid="button-demo-admin">
              <KeyRound className="h-4 w-4" /> Enter demo admin (preview)
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-8 flex flex-col gap-5">
            <Field label="Email" htmlFor="admin-email" error={form.formState.errors.email?.message}>
              <input id="admin-email" type="email" autoComplete="username" className={inputClass} aria-invalid={!!form.formState.errors.email} data-testid="input-admin-email" {...form.register('email')} />
            </Field>
            <Field label="Password" htmlFor="admin-password" error={form.formState.errors.password?.message}>
              <input id="admin-password" type="password" autoComplete="current-password" className={inputClass} aria-invalid={!!form.formState.errors.password} data-testid="input-admin-password" {...form.register('password')} />
            </Field>
            {error && (
              <p role="alert" className="rounded-xl bg-crimson/10 px-4 py-3 text-sm text-crimson-hot" data-testid="text-login-error">
                {error}
              </p>
            )}
            <button type="submit" disabled={pending} className="flex items-center justify-center gap-2 rounded-full bg-crimson px-6 py-4 font-semibold text-ivory hover:bg-crimson-hot disabled:opacity-60" data-testid="button-admin-login">
              <LogIn className="h-4 w-4" /> {pending ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        )}
        <Link href="/" className="mt-8 flex items-center justify-center gap-2 text-sm text-ink-muted hover:text-crimson" data-testid="link-back-home">
          <ArrowLeft className="h-4 w-4" /> Back to the website
        </Link>
      </motion.div>
    </div>
  );
}
