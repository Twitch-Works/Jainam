-- Normalise Sādhanā content for N languages, same shape as Pratikramaṇa
-- (20260908000000): a language-agnostic parent + a `*_translations` child,
-- one row per (item, language). Adding a language = data insert, no migration.
--
-- Both tables are content-only (no user FK), so they're safe to rebuild.
-- `pnpm db:seed` repopulates everything.

-- ── sadhana_practices: move display text into translations ────────────────
create table public.sadhana_practice_translations (
  practice_slug text not null references public.sadhana_practices (slug) on delete cascade,
  lang text not null,
  title text not null,
  description text not null,
  duration text not null,
  primary key (practice_slug, lang)
);

insert into public.sadhana_practice_translations (practice_slug, lang, title, description, duration)
  select slug, 'en', title, description, duration from public.sadhana_practices;

alter table public.sadhana_practices
  drop column title,
  drop column description,
  drop column duration;

-- ── sadhana_guidance: language-agnostic parent + translations ─────────────
drop table if exists public.sadhana_guidance cascade;

create table public.sadhana_guidance (
  id text primary key,
  practice_slug text not null references public.sadhana_practices (slug) on delete cascade,
  step_no int not null,
  weight int not null default 1,
  unique (practice_slug, step_no)
);
create index sadhana_guidance_practice_idx on public.sadhana_guidance (practice_slug, step_no);

create table public.sadhana_guidance_translations (
  guidance_id text not null references public.sadhana_guidance (id) on delete cascade,
  lang text not null,
  heading text not null,
  body text not null,
  primary key (guidance_id, lang)
);
create index sadhana_guidance_tr_lang_idx on public.sadhana_guidance_translations (lang);

-- ── RLS ─────────────────────────────────────────────────────────────────
alter table public.sadhana_practice_translations enable row level security;
alter table public.sadhana_guidance enable row level security;
alter table public.sadhana_guidance_translations enable row level security;

create policy sadhana_practice_tr_read on public.sadhana_practice_translations
  for select to anon, authenticated using (true);
create policy sadhana_guidance_read on public.sadhana_guidance
  for select to anon, authenticated using (true);
create policy sadhana_guidance_tr_read on public.sadhana_guidance_translations
  for select to anon, authenticated using (true);
