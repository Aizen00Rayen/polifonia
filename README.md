<div align="center">

<img src="artifacts/polifonia/public/assets/logo.jpg" alt="Polifonía emblem" width="140" />

# Polifonía

**Muchas lenguas, una sola familia · Plus qu'un club — Culture • Art • Partage**

The website of **Polifonía**, the languages, arts and intercultural student club of
**Université Abou Bekr Belkaïd, Tlemcen (Algeria)**.

**Live site:** [polifonia-tlemcen.vercel.app](https://polifonia-tlemcen.vercel.app) ·
**Instagram:** [@polifonia.club](https://www.instagram.com/polifonia.club/)

</div>

---

## Contents

- [What the website does](#what-the-website-does)
- [Tech stack](#tech-stack)
- [Repository layout](#repository-layout)
- [Run it on your computer](#run-it-on-your-computer)
- [Environment variables](#environment-variables)
- [Supabase backend](#supabase-backend)
- [The admin dashboard](#the-admin-dashboard)
- [Deploying to Vercel](#deploying-to-vercel)
- [Editing content](#editing-content)
- [Languages and translations](#languages-and-translations)
- [Security notes](#security-notes)
- [Credits](#credits)

---

## What the website does

A single, animated page in **four languages** (English, French, Spanish and Arabic with
right-to-left layout), plus a private dashboard for the club's bureau.

| Section | What visitors see |
|---|---|
| **Hero** | The club's motto, a group photo and "Hola / مرحباً / Bonjour…" greetings that follow the mouse |
| **Manifesto** | What *polifonía* means for the club, key figures and a scrolling motto banner |
| **Six pillars** | Workshops & language courses, games, cultural days, stage, meetups, members' talents |
| **Moments (gallery)** | The club's own photos, filterable by category, with a full-screen viewer, download and share |
| **Stage** | Video of the club's visit to the Radio Tlemcen studio |
| **Voices wall** | Visitors leave a short message in any language — the digital version of the signed Tlemcen shirt |
| **Events** | Upcoming and past events, with seat reservations and live seat counts |
| **Join** | A three-step membership application (identity → languages → interests & motivation) |

### Two modes

| Mode | When | Where data lives |
|---|---|---|
| **Live** | `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set | Supabase — shared by every visitor; real admin login |
| **Preview** | Those variables are missing | The visitor's own browser (`localStorage`) with demo data and a demo admin. A "Preview mode" badge is shown. Never use it to collect real applications. |

## Tech stack

- **Frontend:** React 19, TypeScript 5.9, Vite 7, Tailwind CSS 4, Framer Motion, Radix UI, TanStack Query, React Hook Form + Zod, Wouter (routing)
- **Backend:** [Supabase](https://supabase.com) — Postgres with row-level security, Auth (email + password), Storage (photo bucket)
- **Hosting:** [Vercel](https://vercel.com) (static site)
- **Tooling:** pnpm workspaces (Node 20.19+ or 22+)

## Repository layout

```
.
├── artifacts/
│   ├── polifonia/              ← THE WEBSITE (everything that matters is here)
│   │   ├── public/
│   │   │   ├── assets/         logo, club photos (assets/club/), stage video
│   │   │   └── vercel.json     single-page-app routing for Vercel
│   │   ├── src/
│   │   │   ├── sections/       Hero, Manifesto, Pillars, Gallery, Stage, Voices, Events, Join
│   │   │   ├── components/     Navbar, Footer, Preloader, shared UI, admin/ dashboard panels
│   │   │   ├── pages/          Home ("/") and Admin ("/admin")
│   │   │   ├── services/       clubService.ts — every read/write (Supabase or preview storage)
│   │   │   ├── hooks/          use-club.ts — React Query hooks around the service
│   │   │   ├── data/           clubPhotos.ts (built-in gallery), seed.ts (events + preview demo data)
│   │   │   ├── i18n/           translations.ts (EN/FR/ES/AR) and the language provider
│   │   │   ├── lib/supabase.ts Supabase client + preview-mode switch
│   │   │   └── types/          shared TypeScript types
│   │   └── supabase/
│   │       ├── schema.sql      full database schema — run once in a new project
│   │       └── SETUP.md        step-by-step Supabase setup
│   ├── api-server/             unused Express template (health check only)
│   └── mockup-sandbox/         unused component sandbox
├── lib/                        unused shared API/DB packages from the original template
├── scripts/                    workspace helper scripts
├── pnpm-workspace.yaml
└── package.json
```

> The project was started from a Replit pnpm-workspace template. Only
> `artifacts/polifonia` is used by the website; the other packages are template
> leftovers and can be removed later.

## Run it on your computer

Requirements: **Node.js 20.19+** (or 22+) and **pnpm 9+**.

```bash
git clone https://github.com/Aizen00Rayen/polifonia.git
cd polifonia
pnpm install
```

Create `artifacts/polifonia/.env` (see [Environment variables](#environment-variables)), then:

```bash
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/polifonia run dev
```

Open <http://localhost:5173>. Without a `.env` file the site starts in **preview mode**.

Other commands:

```bash
pnpm --filter @workspace/polifonia run typecheck                       # TypeScript check
PORT=3000 BASE_PATH=/ pnpm --filter @workspace/polifonia run build      # production build → artifacts/polifonia/dist/public
```

`PORT` and `BASE_PATH` are required by `vite.config.ts`, even for builds.

> ⚠️ A local `.env` that points to the real Supabase project means anything you
> test locally appears on the live site.

## Environment variables

Put these in `artifacts/polifonia/.env` locally and in **Vercel → Project → Settings → Environment Variables** for production. They are read at **build time**, so rebuild after changing them.

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | for live mode | Supabase project URL, e.g. `https://<ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | for live mode | Supabase **publishable** (`sb_publishable_…`) or legacy anon key — safe for the browser |
| `VITE_INSTAGRAM_URL` | optional | Overrides the footer Instagram link (default: `@polifonia.club`) |
| `VITE_FACEBOOK_URL` | optional | Shows a Facebook link in the footer |
| `VITE_TIKTOK_URL` | optional | Shows a TikTok link in the footer |

**Never** put the Supabase `service_role` / secret key in a `VITE_` variable — everything prefixed `VITE_` ends up in the public JavaScript.

## Supabase backend

The full schema is in [`artifacts/polifonia/supabase/schema.sql`](artifacts/polifonia/supabase/schema.sql); detailed instructions are in [`SETUP.md`](artifacts/polifonia/supabase/SETUP.md).

### Tables

| Table | Holds | Visitors can… | Admins can… |
|---|---|---|---|
| `events` | Club events (title, description, category, date, location, cover, capacity) | read | create, edit, delete |
| `event_rsvps` | Seat reservations | create (no reading) | read, delete, export CSV |
| `membership_applications` | Join-form submissions, status `Pending`/`Accepted` | create as `Pending` only | read, accept |
| `voices_wall` | Voices-wall messages (max 280 characters) | read, create | delete |
| `gallery_items` | Photos uploaded from the dashboard | read | upload, feature, delete |

### Protections built into the database

- **Row-level security** on every table; only users whose `app_metadata.role` is `admin` can read private data or change content.
- **No overbooking:** a trigger locks the event row and rejects a reservation when the event is full or has already started. Each email can reserve one seat per event.
- **Public seat counts** come from `event_seat_counts()`, which returns numbers only — never names or emails.
- **Storage bucket `club-gallery`:** public read, admin-only upload/delete, images only (JPEG, PNG, WebP, GIF), 10 MB max.

### Setting up a new Supabase project

1. Run `schema.sql` in the Supabase **SQL Editor**.
2. Copy the project URL and publishable key into the environment variables above.
3. Create the admin account (next section).

## The admin dashboard

Open **`/admin`** (there is also a discreet link in the footer) and sign in with the bureau account.

| Tab | What you can do |
|---|---|
| **Applications** | Read membership applications and mark them **Accepted** |
| **Events** | Create, edit and delete events; jump to an event's reservations |
| **RSVPs** | See who reserved a seat, filter by event, delete, **export to CSV** |
| **Gallery** | Upload photos (title, caption, category, date, featured) and remove them |
| **Voices wall** | Remove inappropriate messages |

### Creating or promoting an admin

1. Supabase dashboard → **Authentication → Users → Add user** (email + password, auto-confirm).
2. Give that user the admin role in the **SQL Editor**:

   ```sql
   update auth.users
   set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'
   where email = 'admin-email@example.com';
   ```

3. Sign out and back in on `/admin` so the new role is picked up.

The role lives in `app_metadata`, which users cannot edit themselves — `user_metadata` would not be safe.

**Changing an admin password** (useful when the email address cannot receive reset emails):

```sql
update auth.users
set encrypted_password = extensions.crypt('NEW_PASSWORD', extensions.gen_salt('bf'))
where email = 'admin-email@example.com';
```

> Registrations and reservations do **not** send emails — they appear in the dashboard.

## Deploying to Vercel

The site is a static build hosted on Vercel in the project **`polifonia`**
(production address: `polifonia-tlemcen.vercel.app`). The Supabase variables are
already saved in the Vercel project.

### Option A — deploy from your computer (how it is deployed today)

```bash
cd artifacts/polifonia
PORT=3000 BASE_PATH=/ pnpm --filter @workspace/polifonia run build
cp public/vercel.json dist/public/
cd dist/public
npx vercel deploy --prod --yes --project polifonia --scope aizen00rayens-projects
rm -f .env.local   # the CLI writes a short-lived token here; don't keep it
```

### Option B — automatic deploys from GitHub

In Vercel → `polifonia` → **Settings → Git**, connect this repository, then set:

| Setting | Value |
|---|---|
| Root Directory | `artifacts/polifonia` (with "Include files outside the root directory" enabled) |
| Install Command | `pnpm install` |
| Build Command | `PORT=3000 BASE_PATH=/ pnpm run build` |
| Output Directory | `dist/public` |

Every push to `main` will then redeploy the site.

`public/vercel.json` rewrites every path to `index.html`, so links like `/admin` work when opened directly or refreshed.

## Editing content

| What | Where |
|---|---|
| **Events** | `/admin` → Events (stored in Supabase). `src/data/seed.ts` only feeds preview mode. |
| **Built-in gallery photos** | Add the image to `public/assets/club/` and a line to `src/data/clubPhotos.ts` (title, caption, category, featured). These always show and can't be deleted from the dashboard. |
| **Extra photos** | `/admin` → Gallery (uploaded to Supabase Storage, shown before the built-in ones). |
| **All page text** | `src/i18n/translations.ts` — edit **all four languages** together. |
| **Logo / seal** | `public/assets/logo.jpg` and `public/assets/university.jpg` |
| **Stage video** | `public/assets/stage.mp4` and its poster `stage-poster.jpg` |
| **Footer links & credit** | `src/components/Footer.tsx` |

Gallery categories: `cultural_days`, `workshops`, `art_stage`, `community`.
Event categories follow the pillars: `workshops`, `games`, `cultural`, `stage`, `meetups`, `projects`.

## Languages and translations

- Supported: **English (`en`), Français (`fr`), Español (`es`), العربية (`ar`)**.
- The first visit follows the browser language; the choice is remembered in `localStorage`.
- Arabic switches the whole page to right-to-left.
- Event titles, photo captions and voices-wall messages are shown exactly as entered (not translated).

## Security notes

- The browser only ever receives the **publishable** Supabase key; all permissions are enforced by row-level security in the database.
- Visitors can submit forms anonymously. Before a large public launch, consider adding a CAPTCHA / rate limit through a Supabase Edge Function.
- Recommended Supabase settings: enable **leaked password protection** and **disable public sign-ups** (only the bureau needs accounts).
- Add a short privacy notice explaining how membership and reservation data is used and how long it is kept.
- `.env`, `.env.*`, `.vercel/`, `dist/` and `node_modules/` are git-ignored — keep it that way.

## Credits

- Website created by **[HOUARI A. Rayen](https://www.instagram.com/h.a_rayen/)**.
- Photos and video: Polifonía members, Université Abou Bekr Belkaïd, Tlemcen.
- Club: [@polifonia.club](https://www.instagram.com/polifonia.club/)

<div align="center">

*Muchas lenguas, una sola familia.* ✦

</div>
