import { asset } from '@/lib/supabase';
import type { ClubEvent, EventRsvp, GalleryItem, MembershipApplication, Voice } from '@/types';

/** Preview-only seed data. Never written to a real Supabase project. */

const DAY = 86_400_000;
function at(offsetDays: number, hour: number, minute = 0): string {
  const d = new Date(Date.now() + offsetDays * DAY);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export const BRAND_PHOTOS = {
  group: asset('group.jpg'),
  plurilingual: asset('plurilingual.jpg'),
  tshirt: asset('tshirt.jpg'),
  classroom: asset('club/chalkboard-emblem.jpg'),
  chess: asset('chess.jpg'),
  stage: asset('stage-poster.jpg'),
};

/** Uploaded-photo store starts empty; the club's own photos come from CLUB_PHOTOS. */
export function seedGallery(): GalleryItem[] {
  return [];
}

/** Calendar date at local midnight: the event card then shows the date without a time. */
function day(y: number, m: number, d: number): string {
  return new Date(y, m - 1, d).toISOString();
}

export const OPEN_DAY_DATE = day(2026, 11, 19);
export const RADIO_DATE = day(2026, 11, 27);

/** The club's real events. */
export function seedEvents(): ClubEvent[] {
  return [
    {
      id: 'e-open-day',
      title: 'Polifonía Open Day',
      description: 'The club opened its doors in the great hall: signing the Tlemcen shirt, the Polifonía chalkboard, chess, a tasting table, crafts, colouring and flower stands.',
      category: 'cultural',
      event_date: OPEN_DAY_DATE,
      location: 'Université Abou Bekr Belkaïd, Tlemcen',
      cover_url: asset('club/cultural-day-hall.jpg'),
      max_spots: null,
      created_at: OPEN_DAY_DATE,
    },
    {
      id: 'e-radio-tlemcen',
      title: 'On air at Radio Tlemcen',
      description: 'Club members were invited to the studio of Radio Tlemcen by one of its presenters to talk about Polifonía on air.',
      category: 'stage',
      event_date: RADIO_DATE,
      location: 'Radio Tlemcen studio',
      cover_url: asset('stage-poster.jpg'),
      max_spots: null,
      created_at: RADIO_DATE,
    },
  ];
}

/** No reservations yet: both real events were open entry. */
export function seedRsvps(): EventRsvp[] {
  return [];
}

/** The voices wall starts empty and fills with real visitors' messages. */
export function seedVoices(): Voice[] {
  return [];
}

export function seedApplications(): MembershipApplication[] {
  return [
    { id: 'a-1', full_name: 'Imane Bensaid', email: 'imane.bensaid@example.com', phone: null, university_department: 'Translation (Master 1)', languages: ['Arabic (native)', 'French (fluent)', 'Spanish (learning)'], interests: ['workshops', 'stage'], motivation: 'I translate poetry as a hobby and I would love to read on stage during the Noche Andalusí.', status: 'Pending', created_at: at(-1, 20) },
    { id: 'a-2', full_name: 'Nassim Taleb', email: 'nassim.taleb@example.com', phone: null, university_department: 'Computer Science (L3)', languages: ['Arabic (native)', 'English (fluent)', 'German (learning)'], interests: ['games', 'projects'], motivation: 'I can help build tools for the club and I want to practise my German with real people.', status: 'Pending', created_at: at(-2, 11) },
    { id: 'a-3', full_name: 'Hiba Mansouri', email: 'hiba.mansouri@example.com', phone: null, university_department: 'Spanish (L2)', languages: ['Arabic (native)', 'Spanish (fluent)', 'French (fluent)'], interests: ['stage', 'cultural', 'meetups'], motivation: 'I sing and I want to organise a flamenco and andalou crossover evening.', status: 'Accepted', created_at: at(-9, 15) },
    { id: 'a-4', full_name: 'Ilyes Ghaouti', email: 'ilyes.ghaouti@example.com', phone: null, university_department: 'Architecture (M2)', languages: ['Arabic (native)', 'Tamazight (native)', 'Italian (learning)'], interests: ['cultural', 'projects'], motivation: 'Heritage of Tlemcen through drawings — I want to run a sketching walk around Agadir.', status: 'Accepted', created_at: at(-15, 9) },
  ];
}
