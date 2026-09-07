-- Per-step, per-language narration audio for the guided (timed) sādhanās.
-- The object lives in the private `sadhana` Storage bucket; the API hands the
-- app a short-lived signed URL at request time (same pattern as bhajans).
--
-- Nullable: japa / pratikramaṇa carry no guidance rows, and a given step may
-- not have a recording yet. `pnpm db:seed` fills the paths deterministically
-- (`<slug>-<NN>-<lang>.mp3`); `pnpm db:sadhana-audio` uploads the files.

alter table public.sadhana_guidance_translations
  add column audio_path text;
