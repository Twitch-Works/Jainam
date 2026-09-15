-- Today's "Living Today" guidance can optionally point at a real in-app
-- practice (added 2026-09-16, user request — the card should be tappable
-- when it suggests something concrete). Same allowed values as
-- chat_messages.suggested_practice / ask_jainam_seed_messages.
alter table public.daily_guidance
  add column if not exists practice_ref text;
