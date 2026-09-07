import type { FastifyPluginAsync } from "fastify";
import { sadhanaQuerySchema, type IconKey, type PracticeKind, type SadhanaPractice } from "@jainam/shared";
import { serviceClient } from "../lib/supabase.js";
import { assertNoDbError } from "../lib/http.js";

const AUDIO_BUCKET = "sadhana";
const SIGNED_URL_TTL = 60 * 60 * 6; // 6h — comfortably longer than any session

type Tr = { lang: string };
type GuidanceRow = {
  step_no: number;
  weight: number;
  sadhana_guidance_translations:
    | (Tr & { heading: string; body: string; audio_path: string | null })[]
    | null;
};
type Row = {
  slug: string;
  icon: string;
  featured_on_home: boolean;
  session_kind: string | null;
  session_minutes: number;
  session_mantras: number;
  mantra_text: string | null;
  mantra_transliteration: string | null;
  mantra_translation: string | null;
  sadhana_practice_translations:
    | (Tr & { title: string; description: string; duration: string })[]
    | null;
  sadhana_guidance: GuidanceRow[] | null;
};

/** Pick the row for `lang`, falling back to English, then to whatever exists. */
const pick = <T extends Tr>(rows: T[] | null | undefined, lang: string): T | undefined => {
  const list = rows ?? [];
  return list.find((r) => r.lang === lang) ?? list.find((r) => r.lang === "en") ?? list[0];
};

const toPractice = (row: Row, lang: string, signed: Map<string, string>): SadhanaPractice => {
  const t = pick(row.sadhana_practice_translations, lang);
  return {
    id: row.slug,
    icon: row.icon as IconKey,
    title: t?.title ?? "",
    description: t?.description ?? "",
    duration: t?.duration ?? "",
    sessionKind: (row.session_kind as PracticeKind | null) ?? undefined,
    sessionMinutes: row.session_minutes || undefined,
    sessionMantras: row.session_mantras || undefined,
    guidance:
      row.sadhana_guidance && row.sadhana_guidance.length > 0
        ? [...row.sadhana_guidance]
            .sort((a, b) => a.step_no - b.step_no)
            .map((g) => {
              const gt = pick(g.sadhana_guidance_translations, lang);
              return {
                heading: gt?.heading ?? "",
                body: gt?.body ?? "",
                weight: g.weight,
                audioUrl: gt?.audio_path ? (signed.get(gt.audio_path) ?? null) : null,
              };
            })
        : undefined,
    mantra:
      row.mantra_text && row.mantra_transliteration && row.mantra_translation
        ? {
            text: row.mantra_text,
            transliteration: row.mantra_transliteration,
            translation: row.mantra_translation,
          }
        : undefined,
  };
};

const sadhanaRoutes: FastifyPluginAsync = async (app) => {
  app.get("/sadhana", async (request) => {
    const { lang } = sadhanaQuerySchema.parse(request.query);
    const { data, error } = await serviceClient
      .from("sadhana_practices")
      .select(
        "slug, icon, featured_on_home, session_kind, session_minutes, session_mantras, mantra_text, mantra_transliteration, mantra_translation, sadhana_practice_translations(lang, title, description, duration), sadhana_guidance(step_no, weight, sadhana_guidance_translations(lang, heading, body, audio_path))",
      )
      .order("sort_order", { ascending: true });
    assertNoDbError(app, error, "load sadhana practices");

    const rows = (data ?? []) as unknown as Row[];

    // Swap the guidance audio object paths (for the requested language only)
    // for short-lived signed URLs in a single batch call.
    const wantedPaths = new Set<string>();
    for (const row of rows) {
      for (const g of row.sadhana_guidance ?? []) {
        const p = pick(g.sadhana_guidance_translations, lang)?.audio_path;
        if (p) wantedPaths.add(p);
      }
    }
    const signed = new Map<string, string>();
    if (wantedPaths.size > 0) {
      const { data: urls } = await serviceClient.storage
        .from(AUDIO_BUCKET)
        .createSignedUrls([...wantedPaths], SIGNED_URL_TTL);
      for (const u of urls ?? []) {
        if (u.path && u.signedUrl) signed.set(u.path, u.signedUrl);
      }
    }

    const featured = rows.find((r) => r.featured_on_home);
    return {
      practices: rows.filter((r) => !r.featured_on_home).map((r) => toPractice(r, lang, signed)),
      suggested: featured ? toPractice(featured, lang, signed) : null,
    };
  });
};

export default sadhanaRoutes;
