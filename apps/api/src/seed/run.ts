/**
 * Seeds the content tables. Destructive to CONTENT only — never touches user
 * data. Idempotent: clears each table then inserts the canonical rows.
 *
 *   pnpm db:seed        (from repo root)
 *   pnpm --filter @jainam/api db:seed
 */
import { serviceClient } from "../lib/supabase.js";
import * as data from "./data.js";

type Table = string;

async function replace(table: Table, rows: Record<string, unknown>[], key = "id") {
  const del = await serviceClient.from(table).delete().not(key, "is", null);
  if (del.error) throw new Error(`clear ${table}: ${del.error.message}`);
  if (rows.length === 0) return;
  const ins = await serviceClient.from(table).insert(rows);
  if (ins.error) throw new Error(`insert ${table}: ${ins.error.message}`);
  console.log(`  ${table.padEnd(30)} ${rows.length} rows`);
}

async function main() {
  console.log("Seeding content into", process.env.SUPABASE_URL);
  await replace("sadhana_practices", data.sadhanaPractices);
  await replace("sadhana_practice_translations", data.sadhanaPracticeTranslations, "practice_slug");
  await replace("sadhana_guidance", data.sadhanaGuidance); // FK → sadhana_practices, seed after
  await replace("sadhana_guidance_translations", data.sadhanaGuidanceTranslations, "guidance_id");
  await replace("wisdom_thoughts", data.wisdomThoughts);
  await replace("library_categories", data.libraryCategories);
  await replace("featured_scriptures", data.featuredScriptures);
  await replace("core_beliefs", data.coreBeliefs);
  await replace("continue_reading", data.continueReading);
  await replace("calendar_events", data.calendarEvents);
  await replace("daily_guidance", data.dailyGuidance);
  await replace("pratikraman_types", data.pratikramanTypes);
  await replace("pratikraman_steps", data.pratikramanSteps); // cascade clears its translations
  await replace("pratikraman_step_translations", data.pratikramanStepTranslations, "step_id");
  await replace("six_avashyaka", data.sixAvashyaka);
  await replace("kundli_life_themes", data.kundliLifeThemes);
  await replace("kundli_guidance", data.kundliGuidance);
  await replace("ask_jainam_seed_messages", data.askJainamSeedMessages);
  await replace("meditation_sounds", data.meditationSounds);
  await replace("journeys", data.journeys, "slug");
  await replace("journey_days", data.journeyDays, "journey_slug"); // FK → journeys, seed after
  await replace("jain_sthanaks", data.jainSthanaks);
  console.log("✓ content seeded");
}

main().catch((err) => {
  console.error("✖ seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
