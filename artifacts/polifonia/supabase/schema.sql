-- Run once in your Supabase project's SQL editor.
-- Create administrator accounts in Supabase Auth, then set their app_metadata
-- to {"role":"admin"} through the trusted Supabase Dashboard/Admin API.
-- Never put a service_role key in the browser.
create extension if not exists pgcrypto;

create or replace function public.is_club_admin()
returns boolean language sql stable
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 180),
  description text not null default '',
  category text not null default 'meetups',
  event_date timestamptz not null,
  location text not null,
  cover_url text,
  max_spots integer default 40 check (max_spots > 0),
  created_at timestamptz not null default now()
);
create table if not exists public.event_rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  department text check (char_length(department) <= 180),
  created_at timestamptz not null default now()
);
create unique index if not exists rsvp_event_email_unique
  on public.event_rsvps(event_id, lower(email));
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 180),
  caption text default '',
  category text not null default 'community',
  image_url text not null,
  event_date date,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.voices_wall (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (char_length(author_name) between 2 and 80),
  language_tag text not null check (char_length(language_tag) between 2 and 30),
  message text not null check (char_length(message) between 1 and 280),
  ink_color text not null default 'crimson'
    check (ink_color in ('crimson', 'gold', '#7E0C1D', '#E5A82E')),
  created_at timestamptz not null default now()
);
create table if not exists public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  phone text default '',
  university_department text not null check (char_length(university_department) between 1 and 180),
  languages text[] not null default '{}',
  interests text[] not null default '{}',
  motivation text not null default '' check (char_length(motivation) <= 3000),
  status text not null default 'Pending' check (status in ('Pending', 'Accepted')),
  created_at timestamptz not null default now()
);
create index if not exists events_date_idx on public.events(event_date);
create index if not exists voices_created_idx on public.voices_wall(created_at desc);

-- Serialize RSVP writes per event so concurrent submissions cannot overbook.
create or replace function public.check_event_capacity()
returns trigger language plpgsql security definer
set search_path = ''
as $$
declare
  capacity integer;
  starts_at timestamptz;
  occupied bigint;
begin
  select max_spots, event_date into capacity, starts_at
    from public.events where id = new.event_id for update;
  if not found then raise exception 'Event not found'; end if;
  if starts_at <= now() then raise exception 'Registration has closed for this event'; end if;
  select count(*) into occupied from public.event_rsvps
    where event_id = new.event_id;
  if occupied >= capacity then raise exception 'This event is fully booked'; end if;
  new.created_at := now();
  return new;
end;
$$;
drop trigger if exists enforce_event_capacity on public.event_rsvps;
create trigger enforce_event_capacity before insert on public.event_rsvps
  for each row execute function public.check_event_capacity();

-- Public aggregate reveals counts only, never names, email or departments.
create or replace function public.event_seat_counts()
returns table(event_id uuid, rsvp_count bigint)
language sql stable security definer
set search_path = ''
as $$
  select e.id, count(r.id)
  from public.events e left join public.event_rsvps r on r.event_id = e.id
  group by e.id;
$$;
revoke all on function public.check_event_capacity() from public;
-- Supabase grants EXECUTE to these roles by default; the trigger function must not be an RPC.
revoke execute on function public.check_event_capacity() from anon, authenticated;
revoke all on function public.event_seat_counts() from public;
grant execute on function public.event_seat_counts() to anon, authenticated;
grant execute on function public.is_club_admin() to anon, authenticated;

alter table public.events enable row level security;
alter table public.event_rsvps enable row level security;
alter table public.gallery_items enable row level security;
alter table public.voices_wall enable row level security;
alter table public.membership_applications enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.events, public.gallery_items, public.voices_wall to anon, authenticated;
grant insert on public.event_rsvps, public.voices_wall, public.membership_applications to anon, authenticated;
grant all on public.events, public.event_rsvps, public.gallery_items,
  public.voices_wall, public.membership_applications to authenticated;

drop policy if exists events_public_read on public.events;
create policy events_public_read on public.events for select to anon, authenticated using (true);
drop policy if exists events_admin_write on public.events;
create policy events_admin_write on public.events for all to authenticated
  using (public.is_club_admin()) with check (public.is_club_admin());

drop policy if exists gallery_public_read on public.gallery_items;
create policy gallery_public_read on public.gallery_items for select to anon, authenticated using (true);
drop policy if exists gallery_admin_write on public.gallery_items;
create policy gallery_admin_write on public.gallery_items for all to authenticated
  using (public.is_club_admin()) with check (public.is_club_admin());

drop policy if exists voices_public_read on public.voices_wall;
create policy voices_public_read on public.voices_wall for select to anon, authenticated using (true);
drop policy if exists voices_public_insert on public.voices_wall;
create policy voices_public_insert on public.voices_wall for insert to anon, authenticated
  with check (created_at between now() - interval '1 minute' and now() + interval '1 minute');
drop policy if exists voices_admin_write on public.voices_wall;
create policy voices_admin_write on public.voices_wall for all to authenticated
  using (public.is_club_admin()) with check (public.is_club_admin());

drop policy if exists rsvp_public_insert on public.event_rsvps;
create policy rsvp_public_insert on public.event_rsvps for insert to anon, authenticated
  with check (true);
drop policy if exists rsvp_admin_access on public.event_rsvps;
create policy rsvp_admin_access on public.event_rsvps for all to authenticated
  using (public.is_club_admin()) with check (public.is_club_admin());

drop policy if exists membership_public_insert on public.membership_applications;
create policy membership_public_insert on public.membership_applications for insert to anon, authenticated
  with check (status = 'Pending' and created_at between now() - interval '1 minute' and now() + interval '1 minute');
drop policy if exists membership_admin_access on public.membership_applications;
create policy membership_admin_access on public.membership_applications for all to authenticated
  using (public.is_club_admin()) with check (public.is_club_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('club-gallery', 'club-gallery', true, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists club_gallery_public_read on storage.objects;
create policy club_gallery_public_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'club-gallery');
drop policy if exists club_gallery_admin_insert on storage.objects;
create policy club_gallery_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'club-gallery' and public.is_club_admin());
drop policy if exists club_gallery_admin_update on storage.objects;
create policy club_gallery_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'club-gallery' and public.is_club_admin())
  with check (bucket_id = 'club-gallery' and public.is_club_admin());
drop policy if exists club_gallery_admin_delete on storage.objects;
create policy club_gallery_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'club-gallery' and public.is_club_admin());
