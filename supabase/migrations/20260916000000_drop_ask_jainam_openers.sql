-- The daily "have we already opened today" tracking table is no longer
-- needed. Gating moved (2026-09-16, user request — Ask Jainam should
-- prompt "as soon as user opens it", not just once a day) from a daily cap
-- to a simple inactivity check against chat_messages.created_at, which
-- self-throttles without needing separate state: the opener itself becomes
-- the newest message, so an immediate reopen sees a recent "last message"
-- and stays quiet, while a real gap triggers a fresh one.
drop table if exists public.ask_jainam_openers;
