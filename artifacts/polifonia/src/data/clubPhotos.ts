import { asset } from '@/lib/supabase';
import type { GalleryItem } from '@/types';
import { OPEN_DAY_DATE, RADIO_DATE } from '@/data/seed';

/**
 * The club's own photographs, bundled with the site (public/assets).
 * They are shown in every mode, after any photos uploaded through /admin,
 * and cannot be edited or deleted from the dashboard.
 */

type Entry = [file: string, title: string, caption: string, category: GalleryItem['category'], featured?: boolean];

const ENTRIES: Entry[] = [
  ['club/team-entrance.jpg', 'La familia at the faculty', 'Club members and teachers together at the entrance of the faculty.', 'community', true],
  ['club/chalkboard-duo.jpg', 'Culture · Art · Partage', 'Two members beside the chalkboard: “Plus qu’un club, une famille.”', 'cultural_days', true],
  ['group.jpg', 'Members and the Tlemcen shirt', 'A group of members showing off the signed Tlemcen shirt.', 'community', true],
  ['club/shirt-signing.jpg', 'Signing the shirt', 'Students and teachers add their names to the Tlemcen shirt in red ink.', 'cultural_days', true],
  ['club/sticky-note-pillar.jpg', 'A pillar of wishes', 'Colourful sticky notes cover one of the tiled pillars of the hall.', 'cultural_days'],
  ['club/cultural-day-hall.jpg', 'Open Day in the great hall', 'Stands, games and crafts filling the hall from end to end.', 'cultural_days'],
  ['club/chalkboard-signatures.jpg', 'A chalkboard full of names', 'By the end of the day the emblem was surrounded by signatures.', 'art_stage'],
  ['club/chalkboard-emblem.jpg', 'The emblem in chalk', 'The Polifonía emblem drawn on the board: Culture, Art, Partage.', 'art_stage'],
  ['plurilingual.jpg', 'Holding the emblem', 'A member presents the framed Polifonía emblem in front of the chalkboard.', 'art_stage'],
  ['stage-poster.jpg', 'On air at Radio Tlemcen', 'Club members at the microphones in the Radio Tlemcen studio, invited by one of its presenters.', 'art_stage'],
  ['club/shirt-proud.jpg', 'Proud of the shirt', 'One more signature, one more member of the family.', 'community'],
  ['club/shirt-chalkboard.jpg', 'In front of the board', 'The signed shirt held up beside the club chalkboard.', 'community'],
  ['club/shirt-laughter.jpg', 'Laughter at the stand', 'Signing, laughing and souvenirs from Tlemcen.', 'community'],
  ['tshirt.jpg', 'Two signatures', 'Two members hold up the Tlemcen shirt in the hall.', 'community'],
  ['chess.jpg', 'Chess in the hall', 'A crowd gathers around a chess match during the Open Day.', 'community'],
  ['club/tasting-table.jpg', 'Tasting table', 'Homemade desserts shared with teachers and students.', 'community'],
  ['club/crafts-stand.jpg', 'Crafts stand', 'Stickers, decorations and handmade pieces on the crafts table.', 'workshops'],
  ['club/colouring-table.jpg', 'Colouring corner', 'Colouring pages and stickers for anyone who wanted to sit and draw.', 'workshops'],
  ['club/flower-stand.jpg', 'Flower stand', 'Roses and teddy bears at one of the stands.', 'cultural_days'],
];

/** Fixed timestamp so bundled photos sort after anything uploaded later. */
const BUNDLED_AT = '2025-01-01T00:00:00.000Z';

export const CLUB_PHOTOS: GalleryItem[] = ENTRIES.map(([file, title, caption, category, featured], i) => ({
  id: `club-${i + 1}`,
  title,
  caption,
  category,
  image_url: asset(file),
  event_date: file === 'stage-poster.jpg' ? RADIO_DATE : OPEN_DAY_DATE,
  featured: !!featured,
  created_at: BUNDLED_AT,
  bundled: true,
}));
