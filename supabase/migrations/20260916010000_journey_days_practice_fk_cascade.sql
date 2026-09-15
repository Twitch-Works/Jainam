-- journey_days.practice_slug referenced sadhana_practices.slug without
-- ON DELETE CASCADE, so `pnpm db:seed` (which clears-then-reinserts each
-- content table, sadhana_practices before journey_days) failed: deleting
-- sadhana_practices was blocked by existing journey_days rows still
-- pointing at those slugs. Cascade lets the transient delete-all-then-
-- reinsert cycle proceed — journey_days is itself cleared and reinserted
-- later in the same seed run, immediately after, so nothing is lost.
alter table public.journey_days
  drop constraint journey_days_practice_slug_fkey,
  add constraint journey_days_practice_slug_fkey
    foreign key (practice_slug) references public.sadhana_practices (slug)
    on delete cascade;
