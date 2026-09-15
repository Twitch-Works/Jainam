-- Jain Sthanak Locator (PLAN.md §4.8 addendum, added 2026-09-17, user
-- request) — a content table of Jain sthanaks/community centers, world
-- readable like other content tables. Coordinates are city-level
-- approximations, not verified street addresses — see REVIEW.md §17.
create table public.jain_sthanaks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  note text,
  city text not null,
  region text,
  country text not null,
  latitude double precision not null,
  longitude double precision not null,
  sort_order int not null default 0
);

alter table public.jain_sthanaks enable row level security;
create policy jain_sthanaks_read on public.jain_sthanaks
  for select to anon, authenticated using (true);
