export type Lang = 'en' | 'fr' | 'es' | 'ar';

export type PillarKey = 'workshops' | 'games' | 'cultural' | 'stage' | 'meetups' | 'projects';
export const PILLAR_KEYS: PillarKey[] = ['workshops', 'games', 'cultural', 'stage', 'meetups', 'projects'];

export type GalleryCategory = 'cultural_days' | 'workshops' | 'art_stage' | 'community';
export const GALLERY_CATEGORIES: GalleryCategory[] = ['cultural_days', 'workshops', 'art_stage', 'community'];

export type InkColor = 'crimson' | 'gold';
export type ApplicationStatus = 'Pending' | 'Accepted';
export const APPLICATION_STATUSES: ApplicationStatus[] = ['Pending', 'Accepted'];

export const LANGUAGE_TAGS = ['EN', 'FR', 'ES', 'AR', 'TZM', 'DE', 'IT', 'TR', 'ZH'] as const;
export type LanguageTag = (typeof LANGUAGE_TAGS)[number];

export interface ClubEvent {
  id: string;
  title: string;
  description: string;
  category: string;
  event_date: string;
  location: string;
  cover_url: string | null;
  max_spots: number | null;
  created_at: string;
}

export interface EventRsvp {
  id: string;
  event_id: string;
  full_name: string;
  email: string;
  department: string | null;
  created_at: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string | null;
  category: string;
  image_url: string;
  event_date: string | null;
  featured: boolean;
  created_at: string;
  /** True for the club photos shipped with the site (not stored in Supabase). */
  bundled?: boolean;
}

export interface Voice {
  id: string;
  author_name: string;
  language_tag: string;
  message: string;
  ink_color: InkColor;
  created_at: string;
}

export interface MembershipApplication {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  university_department: string;
  languages: string[];
  interests: string[];
  motivation: string;
  status: ApplicationStatus;
  created_at: string;
}

export type EventInput = Omit<ClubEvent, 'id' | 'created_at'>;
export type RsvpInput = Omit<EventRsvp, 'id' | 'created_at'>;
export type VoiceInput = Omit<Voice, 'id' | 'created_at'>;
export type ApplicationInput = Omit<MembershipApplication, 'id' | 'created_at' | 'status'>;
export type GalleryMetaInput = Omit<GalleryItem, 'id' | 'created_at' | 'image_url'>;

export interface AdminSession {
  email: string;
  isAdmin: boolean;
  preview: boolean;
}
