/**
 * Uploads the per-step sādhanā narration into the private `sadhana` Storage
 * bucket. Source files live beside this module:
 *
 *   src/seed/audio/<slug>-<NN>-<lang>.mp3
 *
 * one per guidance step per language (e.g. `samayik-01-en.mp3`,
 * `anupreksha-5-03-hi.mp3`). The object name in the bucket is the file name.
 *
 * The DB mapping (`sadhana_guidance_translations.audio_path`) is written by
 * `pnpm db:seed` from the same deterministic naming — run that first (or after
 * changing the guidance list). This script only moves the audio blobs:
 *
 *   pnpm db:sadhana-audio        (from repo root)
 *
 * Idempotent — re-run any time. The app never bundles these; it fetches a
 * signed URL via /api/sadhana.
 */
import { readdirSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { serviceClient } from "../lib/supabase.js";

const BUCKET = "sadhana";

// dist/seed/sadhana-audio.js → the source audio dir is under src/, not dist/.
const audioDir =
  process.env.SADHANA_AUDIO_DIR ??
  resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "src", "seed", "audio");

async function ensureBucket() {
  const { data: existing } = await serviceClient.storage.getBucket(BUCKET);
  if (existing) return;
  const { error } = await serviceClient.storage.createBucket(BUCKET, {
    public: false,
    fileSizeLimit: "10MB",
    allowedMimeTypes: ["audio/mpeg"],
  });
  if (error && !/already exists/i.test(error.message)) {
    throw new Error(`create bucket ${BUCKET}: ${error.message}`);
  }
  console.log(`  created private bucket "${BUCKET}"`);
}

async function main() {
  console.log("Uploading sādhanā audio to", process.env.SUPABASE_URL);
  const files = readdirSync(audioDir)
    .filter((f) => f.toLowerCase().endsWith(".mp3"))
    .sort();
  if (files.length === 0) throw new Error(`no .mp3 files in ${audioDir}`);

  await ensureBucket();

  let ok = 0;
  for (const name of files) {
    const { error } = await serviceClient.storage
      .from(BUCKET)
      .upload(name, readFileSync(resolve(audioDir, name)), {
        contentType: "audio/mpeg",
        upsert: true,
      });
    if (error) throw new Error(`upload ${name}: ${error.message}`);
    ok += 1;
  }

  console.log(`✓ ${ok} sādhanā audio files uploaded to "${BUCKET}"`);
}

main().catch((err) => {
  console.error("✖ sādhanā audio upload failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
