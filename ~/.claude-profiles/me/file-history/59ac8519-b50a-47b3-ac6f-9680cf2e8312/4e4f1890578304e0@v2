-- Ask Jainam companion mode (PLAN.md §4.2 addendum, Phase 8 of the
-- 2026-09-13 strategic-pivot). Two small per-user tables:
--
-- guru_memory      — one evolving, model-consolidated summary per user
--                     (vows / recurring struggles / question themes), fed
--                     back into the system prompt each turn so replies
--                     compound instead of resetting.
-- ask_jainam_checkins — the day's proactive-prompt text, computed once and
--                     cached (see GET /api/ask-jainam/checkin) rather than
--                     via a real scheduled job — this repo has no cron
--                     infrastructure yet.

create table public.guru_memory (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  summary text not null default '',
  updated_at timestamptz not null default now()
);

create table public.ask_jainam_checkins (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  -- null = computed for the day, nothing concrete to say (don't show a card).
  text text,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);

do $$
declare
  t text;
begin
  foreach t in array array['guru_memory', 'ask_jainam_checkins']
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
