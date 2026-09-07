-- Hindi / Devanāgarī variants for the Pratikramaṇa step player. Nullable —
-- the app falls back to the base (English / IAST) column while in Hindi mode
-- until these are filled in (see REVIEW.md §1).
alter table public.pratikraman_steps
  add column if not exists title_hi text,
  add column if not exists instruction_hi text,
  add column if not exists recitation_hi text;
