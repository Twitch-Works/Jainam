-- "Living Today" guidance pool for Today's new significance card (added
-- 2026-09-14, user request). Priority on that card is: a real Jain-calendar
-- occasion for today (calendar_events.event_date = today) first; if none,
-- a rotating practical "how to live today" tip from this pool instead — see
-- GET /api/calendar/today. Same rotation shape as wisdom_thoughts
-- (for_date pin > epoch-day rotation through the active pool).
--
-- calendar_events.event_date is currently unpopulated (REVIEW.md §4 — no
-- authoritative Tithi-based source chosen yet), so the occasion branch is
-- inert until that's resolved; the guidance branch is what actually shows
-- today and is fully real content, not a placeholder.
create table public.daily_guidance (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  text text not null,
  active boolean not null default true,
  sort_order int not null default 0,
  for_date date
);

create unique index daily_guidance_for_date_idx
  on public.daily_guidance (for_date)
  where for_date is not null;

alter table public.daily_guidance enable row level security;
create policy daily_guidance_read on public.daily_guidance
  for select to anon, authenticated using (true);
