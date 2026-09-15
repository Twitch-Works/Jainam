-- Journeys — named multi-day guided pathways (PLAN.md §4.11, Phase 7 of the
-- 2026-09-13 strategic-pivot). Content tables (journeys, journey_days) are
-- world-readable, same as sadhana_practices; per-user progress and
-- reflections follow the existing user-owned-table RLS pattern
-- (auth.uid() = user_id, see user_pratikraman_progress in the init migration).

create table public.journeys (
  slug text primary key,
  title text not null,
  theme text not null,
  length_days int not null,
  description text not null,
  sort_order int not null default 0
);

create table public.journey_days (
  journey_slug text not null references public.journeys (slug) on delete cascade,
  day_number int not null,
  title text not null,
  -- References sadhana_practices.slug — the day's core content reuses the
  -- existing guided session (timer/cue-cards/mala counter), not a new player.
  practice_slug text references public.sadhana_practices (slug),
  reflection_prompt text not null,
  primary key (journey_slug, day_number)
);

alter table public.journeys enable row level security;
alter table public.journey_days enable row level security;

create policy journeys_read on public.journeys
  for select to anon, authenticated using (true);
create policy journey_days_read on public.journey_days
  for select to anon, authenticated using (true);

-- ── Per-user progress ────────────────────────────────────────────────────────
create table public.user_journey_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  journey_slug text not null references public.journeys (slug) on delete cascade,
  current_day int not null default 1,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  primary key (user_id, journey_slug)
);

-- "Active journey" for the Today screen = most recently started, not
-- completed. No app-level limit to one active journey yet — that's a Phase
-- 10 (monetization/entitlement) concern, not enforced here.
create index user_journey_progress_active_idx
  on public.user_journey_progress (user_id, started_at desc)
  where completed_at is null;

create table public.journey_reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  journey_slug text not null references public.journeys (slug) on delete cascade,
  day_number int not null,
  text text not null,
  created_at timestamptz not null default now(),
  unique (user_id, journey_slug, day_number)
);

do $$
declare
  t text;
begin
  foreach t in array array['user_journey_progress', 'journey_reflections']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using (auth.uid() = user_id)',
      t || '_select', t
    );
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (auth.uid() = user_id)',
      t || '_insert', t
    );
    execute format(
      'create policy %I on public.%I for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)',
      t || '_update', t
    );
    execute format(
      'create policy %I on public.%I for delete to authenticated using (auth.uid() = user_id)',
      t || '_delete', t
    );
  end loop;
end $$;
