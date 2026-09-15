-- Ask Jainam proactive conversation opener (extends Phase 8 companion mode,
-- added 2026-09-14 per user request: "when the user opens ask jainam, the
-- companion should promptly ask about their day... not just an info pattern").
--
-- One generated opener message per (user, UTC day), tracked here so
-- re-opening the screen the same day doesn't generate another one — the
-- opener itself is a normal row in chat_messages; this table is only the
-- "have we already tried today" marker (message_id null = we checked and
-- there was nothing to open with, e.g. a brand-new user with no real history
-- yet, or they already chatted today).
create table public.ask_jainam_openers (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  message_id uuid references public.chat_messages (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table public.ask_jainam_openers enable row level security;
create policy ask_jainam_openers_select on public.ask_jainam_openers
  for select to authenticated using (auth.uid() = user_id);
create policy ask_jainam_openers_insert on public.ask_jainam_openers
  for insert to authenticated with check (auth.uid() = user_id);
create policy ask_jainam_openers_update on public.ask_jainam_openers
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy ask_jainam_openers_delete on public.ask_jainam_openers
  for delete to authenticated using (auth.uid() = user_id);
