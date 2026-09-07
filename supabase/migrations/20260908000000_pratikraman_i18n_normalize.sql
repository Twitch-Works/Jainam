-- Normalise Pratikramaṇa step content for N languages.
--
-- Before: one `pratikraman_steps` row per step, with English columns plus
-- bolt-on `*_hi` columns — doesn't scale past two languages.
--
-- After: `pratikraman_steps` holds only the language-agnostic shape (id,
-- length, step_no, phase, sort_order); all human-readable text lives in
-- `pratikraman_step_translations`, one row per (step, language). Adding a
-- language is a data insert, not a migration. `pnpm db:seed` repopulates both.
--
-- `pratikraman_steps` is content-only (no user FK), so it's safe to rebuild.

drop table if exists public.pratikraman_steps cascade;

create table public.pratikraman_steps (
  id text primary key,
  length text not null check (length in ('brief', 'complete')),
  step_no int not null,
  phase text not null,
  sort_order int not null default 0,
  unique (length, step_no)
);

create table public.pratikraman_step_translations (
  step_id text not null references public.pratikraman_steps (id) on delete cascade,
  lang text not null,
  title text not null,
  instruction text not null,
  recitation text,
  primary key (step_id, lang)
);

create index pratikraman_step_tr_lang_idx on public.pratikraman_step_translations (lang);

alter table public.pratikraman_steps enable row level security;
alter table public.pratikraman_step_translations enable row level security;

create policy pratikraman_steps_read on public.pratikraman_steps
  for select to anon, authenticated using (true);
create policy pratikraman_step_tr_read on public.pratikraman_step_translations
  for select to anon, authenticated using (true);
