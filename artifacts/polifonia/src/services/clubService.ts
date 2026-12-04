import { GALLERY_BUCKET, isPreviewMode, supabase } from '@/lib/supabase';
import { seedApplications, seedEvents, seedGallery, seedRsvps, seedVoices } from '@/data/seed';
import { CLUB_PHOTOS } from '@/data/clubPhotos';
import type {
  AdminSession,
  ApplicationInput,
  ApplicationStatus,
  ClubEvent,
  EventInput,
  EventRsvp,
  GalleryItem,
  GalleryMetaInput,
  MembershipApplication,
  RsvpInput,
  Voice,
  VoiceInput,
} from '@/types';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export { isPreviewMode };

export function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function sb() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

type SbResult<T> = { data: T | null; error: { message: string } | null };
function unwrap<T>(res: SbResult<T>, fallback?: T): T {
  if (res.error) throw new Error(res.error.message);
  if (res.data === null) {
    if (fallback !== undefined) return fallback;
    throw new Error('No data returned.');
  }
  return res.data;
}

const wait = (ms = 220) => new Promise((r) => setTimeout(r, ms));

export class PreviewStorageFullError extends Error {
  constructor() {
    super('Preview storage is full. Delete a few preview photos or reset the demo data, then try again.');
    this.name = 'PreviewStorageFullError';
  }
}

/* ------------------------------------------------------------------ */
/* Preview (localStorage) store                                        */
/* ------------------------------------------------------------------ */

const STORE_KEY = 'polifonia.preview.v4';
const DEMO_ADMIN_KEY = 'polifonia.preview.demoAdmin';

interface Store {
  events: ClubEvent[];
  rsvps: EventRsvp[];
  gallery: GalleryItem[];
  voices: Voice[];
  applications: MembershipApplication[];
}

let memory: Store | null = null;

function freshSeed(): Store {
  return {
    events: seedEvents(),
    rsvps: seedRsvps(),
    gallery: seedGallery(),
    voices: seedVoices(),
    applications: seedApplications(),
  };
}

function isQuotaError(e: unknown): boolean {
  return (
    e instanceof DOMException &&
    (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014)
  );
}

function readStore(): Store {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      memory = JSON.parse(raw) as Store;
      return memory;
    }
  } catch {
    /* corrupted preview data: reseed */
  }
  memory = freshSeed();
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(memory));
  } catch {
    /* preview still works in memory */
  }
  return memory;
}

function writeStore(next: Store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch (e) {
    if (isQuotaError(e)) throw new PreviewStorageFullError();
    throw e;
  }
  memory = next;
}

export function resetPreviewData() {
  if (!isPreviewMode) return;
  memory = null;
  localStorage.removeItem(STORE_KEY);
  readStore();
}

const byDateAsc = (a: ClubEvent, b: ClubEvent) => a.event_date.localeCompare(b.event_date);
const byCreatedDesc = <T extends { created_at: string }>(a: T, b: T) => b.created_at.localeCompare(a.created_at);

/* ------------------------------------------------------------------ */
/* Public reads                                                        */
/* ------------------------------------------------------------------ */

export async function listEvents(): Promise<ClubEvent[]> {
  if (isPreviewMode) {
    await wait();
    return [...readStore().events].sort(byDateAsc);
  }
  return unwrap(await sb().from('events').select('*').order('event_date', { ascending: true }), []) as ClubEvent[];
}

export async function getSeatCounts(): Promise<Record<string, number>> {
  if (isPreviewMode) {
    await wait(120);
    const counts: Record<string, number> = {};
    for (const r of readStore().rsvps) counts[r.event_id] = (counts[r.event_id] ?? 0) + 1;
    return counts;
  }
  const rows = unwrap(await sb().rpc('event_seat_counts'), []) as Array<{ event_id: string; rsvp_count: number | string }>;
  const counts: Record<string, number> = {};
  for (const row of rows) counts[row.event_id] = Number(row.rsvp_count);
  return counts;
}

/** Uploaded photos (newest first), followed by the club photos bundled with the site. */
export async function listGallery(): Promise<GalleryItem[]> {
  return [...(await listUploadedGallery()), ...CLUB_PHOTOS];
}

async function listUploadedGallery(): Promise<GalleryItem[]> {
  if (isPreviewMode) {
    await wait();
    return [...readStore().gallery].sort(byCreatedDesc);
  }
  return unwrap(await sb().from('gallery_items').select('*').order('created_at', { ascending: false }), []) as GalleryItem[];
}

export async function listVoices(): Promise<Voice[]> {
  if (isPreviewMode) {
    await wait();
    return [...readStore().voices].sort(byCreatedDesc);
  }
  return unwrap(
    await sb().from('voices_wall').select('*').order('created_at', { ascending: false }).limit(150),
    [],
  ) as Voice[];
}

/* ------------------------------------------------------------------ */
/* Public inserts (no .select() — private tables)                      */
/* ------------------------------------------------------------------ */

export async function createRsvp(input: RsvpInput): Promise<void> {
  const row: EventRsvp = { ...input, id: uuid(), created_at: new Date().toISOString() };
  if (isPreviewMode) {
    await wait(400);
    const s = readStore();
    const event = s.events.find((e) => e.id === input.event_id);
    if (!event) throw new Error('This event no longer exists.');
    const taken = s.rsvps.filter((r) => r.event_id === input.event_id);
    if (event.max_spots != null && taken.length >= event.max_spots) throw new Error('This event is fully booked.');
    if (taken.some((r) => r.email.toLowerCase() === input.email.toLowerCase()))
      throw new Error('This email already has a seat for this event.');
    writeStore({ ...s, rsvps: [...s.rsvps, row] });
    return;
  }
  const { error } = await sb()
    .from('event_rsvps')
    .insert({ id: row.id, event_id: row.event_id, full_name: row.full_name, email: row.email, department: row.department });
  if (error) throw new Error(error.message);
}

export async function createVoice(input: VoiceInput): Promise<Voice> {
  const row: Voice = { ...input, id: uuid(), created_at: new Date().toISOString() };
  if (isPreviewMode) {
    await wait(350);
    const s = readStore();
    writeStore({ ...s, voices: [row, ...s.voices] });
    return row;
  }
  const { error } = await sb().from('voices_wall').insert({
    id: row.id,
    author_name: row.author_name,
    language_tag: row.language_tag,
    message: row.message,
    ink_color: row.ink_color,
  });
  if (error) throw new Error(error.message);
  return row;
}

export async function createApplication(input: ApplicationInput): Promise<void> {
  const row: MembershipApplication = { ...input, id: uuid(), status: 'Pending', created_at: new Date().toISOString() };
  if (isPreviewMode) {
    await wait(600);
    const s = readStore();
    writeStore({ ...s, applications: [row, ...s.applications] });
    return;
  }
  const { error } = await sb().from('membership_applications').insert({
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone,
    university_department: row.university_department,
    languages: row.languages,
    interests: row.interests,
    motivation: row.motivation,
    status: 'Pending',
  });
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Admin auth                                                          */
/* ------------------------------------------------------------------ */

type Listener = () => void;
const previewListeners = new Set<Listener>();

export async function getAdminSession(): Promise<AdminSession | null> {
  if (isPreviewMode) {
    return sessionStorage.getItem(DEMO_ADMIN_KEY) === '1'
      ? { email: 'demo-admin@preview.local', isAdmin: true, preview: true }
      : null;
  }
  const { data: sessionData, error: sessionError } = await sb().auth.getSession();
  if (sessionError) throw new Error(sessionError.message);
  if (!sessionData.session) return null;
  // Verify the user against the auth server; app_metadata is only writable by the service role.
  const { data, error } = await sb().auth.getUser();
  if (error) throw new Error(error.message);
  const user = data.user;
  if (!user) return null;
  return { email: user.email ?? '', isAdmin: user.app_metadata?.role === 'admin', preview: false };
}

export function enterDemoAdmin() {
  if (!isPreviewMode) throw new Error('Demo admin is only available in preview mode.');
  sessionStorage.setItem(DEMO_ADMIN_KEY, '1');
  previewListeners.forEach((l) => l());
}

export async function signInAdmin(email: string, password: string): Promise<void> {
  if (isPreviewMode) throw new Error('Password sign-in requires Supabase. Use the demo admin entry in preview mode.');
  const { error } = await sb().auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
}

export async function signOutAdmin(): Promise<void> {
  if (isPreviewMode) {
    sessionStorage.removeItem(DEMO_ADMIN_KEY);
    previewListeners.forEach((l) => l());
    return;
  }
  const { error } = await sb().auth.signOut();
  if (error) throw new Error(error.message);
}

export function onAdminAuthChange(cb: Listener): () => void {
  if (isPreviewMode) {
    previewListeners.add(cb);
    return () => previewListeners.delete(cb);
  }
  const { data } = sb().auth.onAuthStateChange(() => cb());
  return () => data.subscription.unsubscribe();
}

/* ------------------------------------------------------------------ */
/* Admin: events                                                       */
/* ------------------------------------------------------------------ */

export async function saveEvent(input: EventInput, id?: string): Promise<ClubEvent> {
  if (isPreviewMode) {
    await wait(300);
    const s = readStore();
    if (id) {
      const existing = s.events.find((e) => e.id === id);
      if (!existing) throw new Error('Event not found.');
      const updated: ClubEvent = { ...existing, ...input };
      writeStore({ ...s, events: s.events.map((e) => (e.id === id ? updated : e)) });
      return updated;
    }
    const created: ClubEvent = { ...input, id: uuid(), created_at: new Date().toISOString() };
    writeStore({ ...s, events: [...s.events, created] });
    return created;
  }
  if (id) {
    return unwrap(await sb().from('events').update(input).eq('id', id).select().single()) as ClubEvent;
  }
  return unwrap(await sb().from('events').insert(input).select().single()) as ClubEvent;
}

export async function deleteEvent(id: string): Promise<void> {
  if (isPreviewMode) {
    await wait(250);
    const s = readStore();
    writeStore({ ...s, events: s.events.filter((e) => e.id !== id), rsvps: s.rsvps.filter((r) => r.event_id !== id) });
    return;
  }
  const { error } = await sb().from('events').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function listRsvps(): Promise<EventRsvp[]> {
  if (isPreviewMode) {
    await wait();
    return [...readStore().rsvps].sort(byCreatedDesc);
  }
  return unwrap(await sb().from('event_rsvps').select('*').order('created_at', { ascending: false }), []) as EventRsvp[];
}

export async function deleteRsvp(id: string): Promise<void> {
  if (isPreviewMode) {
    const s = readStore();
    writeStore({ ...s, rsvps: s.rsvps.filter((r) => r.id !== id) });
    return;
  }
  const { error } = await sb().from('event_rsvps').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Admin: voices + applications                                        */
/* ------------------------------------------------------------------ */

export async function deleteVoice(id: string): Promise<void> {
  if (isPreviewMode) {
    await wait(200);
    const s = readStore();
    writeStore({ ...s, voices: s.voices.filter((v) => v.id !== id) });
    return;
  }
  const { error } = await sb().from('voices_wall').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function listApplications(): Promise<MembershipApplication[]> {
  if (isPreviewMode) {
    await wait();
    return [...readStore().applications].sort(byCreatedDesc);
  }
  return unwrap(
    await sb().from('membership_applications').select('*').order('created_at', { ascending: false }),
    [],
  ) as MembershipApplication[];
}

export async function setApplicationStatus(id: string, status: ApplicationStatus): Promise<void> {
  if (isPreviewMode) {
    await wait(200);
    const s = readStore();
    writeStore({ ...s, applications: s.applications.map((a) => (a.id === id ? { ...a, status } : a)) });
    return;
  }
  const { error } = await sb().from('membership_applications').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Admin: gallery + storage                                            */
/* ------------------------------------------------------------------ */

async function fileToCompressedDataUrl(file: File, max = 1400, quality = 0.8): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not process the image in this browser.');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', quality);
}

function storagePathFromUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${GALLERY_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length).split('?')[0]);
}

export async function uploadGalleryPhoto(file: File, meta: GalleryMetaInput): Promise<GalleryItem> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Images must be smaller than 10 MB.');

  if (isPreviewMode) {
    const dataUrl = await fileToCompressedDataUrl(file);
    const s = readStore();
    const item: GalleryItem = { ...meta, id: uuid(), image_url: dataUrl, created_at: new Date().toISOString() };
    writeStore({ ...s, gallery: [item, ...s.gallery] });
    return item;
  }

  const client = sb();
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${new Date().getFullYear()}/${uuid()}.${ext}`;
  const { error: upErr } = await client.storage
    .from(GALLERY_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false, cacheControl: '31536000' });
  if (upErr) throw new Error(upErr.message);
  const { data: pub } = client.storage.from(GALLERY_BUCKET).getPublicUrl(path);
  const res = await client
    .from('gallery_items')
    .insert({ ...meta, image_url: pub.publicUrl })
    .select()
    .single();
  if (res.error) {
    await client.storage.from(GALLERY_BUCKET).remove([path]);
    throw new Error(res.error.message);
  }
  return res.data as GalleryItem;
}

export async function updateGalleryItem(id: string, patch: Partial<GalleryMetaInput>): Promise<void> {
  if (isPreviewMode) {
    const s = readStore();
    writeStore({ ...s, gallery: s.gallery.map((g) => (g.id === id ? { ...g, ...patch } : g)) });
    return;
  }
  const { error } = await sb().from('gallery_items').update(patch).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteGalleryItem(item: GalleryItem): Promise<void> {
  if (isPreviewMode) {
    await wait(200);
    const s = readStore();
    writeStore({ ...s, gallery: s.gallery.filter((g) => g.id !== item.id) });
    return;
  }
  const client = sb();
  const { error } = await client.from('gallery_items').delete().eq('id', item.id);
  if (error) throw new Error(error.message);
  const path = storagePathFromUrl(item.image_url);
  if (path) {
    const { error: rmErr } = await client.storage.from(GALLERY_BUCKET).remove([path]);
    if (rmErr) throw new Error(`Photo record deleted, but the file could not be removed: ${rmErr.message}`);
  }
}
