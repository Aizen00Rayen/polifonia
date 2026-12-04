import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

/**
 * Preview mode is ONLY enabled when the Supabase env vars are missing.
 * Real connection / RLS errors in configured mode are always surfaced, never hidden.
 */
export const isPreviewMode = !url || !anonKey;

export const supabase: SupabaseClient | null = isPreviewMode
  ? null
  : createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });

export const GALLERY_BUCKET = 'club-gallery';

export function asset(name: string): string {
  return `${import.meta.env.BASE_URL}assets/${name}`;
}
