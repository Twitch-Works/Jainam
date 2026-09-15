import type { FastifyPluginAsync } from "fastify";
import {
  todaySignificanceQuerySchema,
  type CalendarEvent,
  type DailyGuidance,
  type SuggestedPracticeRef,
  type TodaysSignificance,
} from "@jainam/shared";
import { serviceClient } from "../lib/supabase.js";
import { assertNoDbError } from "../lib/http.js";
import { getJainCalendarSignificance } from "../lib/jainCalendar.js";

type GuidanceRow = { title: string; text: string; practice_ref: string | null };
const toGuidance = (row: GuidanceRow): DailyGuidance => ({
  title: row.title,
  text: row.text,
  practiceRef: (row.practice_ref as SuggestedPracticeRef | null) ?? undefined,
});

const calendarRoutes: FastifyPluginAsync = async (app) => {
  // NOTE: static seed list — see REVIEW.md §4. Needs an authoritative
  // Tithi-based Jain calendar feed.
  app.get("/calendar", async () => {
    const { data, error } = await serviceClient
      .from("calendar_events")
      .select("id, title, description, event_date")
      .order("sort_order", { ascending: true });
    assertNoDbError(app, error, "load calendar events");

    const events: CalendarEvent[] = (data ?? []).map((row) => ({
      id: row.id as string,
      title: row.title as string,
      description: row.description as string,
      date: (row.event_date as string | null) ?? undefined,
    }));
    return { events };
  });

  // Today's significance (added 2026-09-14, AI-computed since 2026-09-15
  // per user request). `?date=` is the client's LOCAL calendar date
  // (device timezone) so "today" matches the seeker's actual day, not the
  // server's UTC day — falls back to the server's UTC date if omitted.
  //
  // Order: (1) a curated `calendar_events` row for this date, if one's ever
  // been added — takes priority as the most trustworthy source; (2) a
  // `daily_guidance` row already pinned to this date — either hand-seeded,
  // or an AI answer cached earlier today (see below); (3) ask the same LLM
  // providers Ask Jainam uses (`getJainCalendarSignificance`) — a "living
  // today" answer gets cached into `daily_guidance` with `for_date` so the
  // rest of the day (and every later visitor) reuses it instead of
  // re-asking the model; a detected festival is returned but NOT cached
  // into `calendar_events`, so an unverified AI guess never contaminates
  // the curated Jain Calendar screen (§4.9) — see REVIEW.md §16; (4) if
  // every provider fails (or none is configured), the existing rotating
  // `daily_guidance` pool, so the card never shows empty.
  app.get("/calendar/today", async (request) => {
    const { date: queryDate } = todaySignificanceQuerySchema.parse(request.query);
    const today = queryDate ?? new Date().toISOString().slice(0, 10);

    const occasionRes = await serviceClient
      .from("calendar_events")
      .select("id, title, description, event_date")
      .eq("event_date", today)
      .order("sort_order", { ascending: true })
      .limit(1)
      .maybeSingle();
    assertNoDbError(app, occasionRes.error, "load today's occasion");
    if (occasionRes.data) {
      const payload: TodaysSignificance = {
        occasion: {
          id: occasionRes.data.id as string,
          title: occasionRes.data.title as string,
          description: occasionRes.data.description as string,
          date: occasionRes.data.event_date as string,
        },
        guidance: null,
      };
      return payload;
    }

    const pinned = await serviceClient
      .from("daily_guidance")
      .select("title, text, practice_ref")
      .eq("for_date", today)
      .maybeSingle();
    assertNoDbError(app, pinned.error, "load daily guidance");
    if (pinned.data) {
      return { occasion: null, guidance: toGuidance(pinned.data as GuidanceRow) } satisfies TodaysSignificance;
    }

    const ai = await getJainCalendarSignificance(today);
    if (ai?.occasion) return ai;
    if (ai?.guidance) {
      const { error: cacheError } = await serviceClient
        .from("daily_guidance")
        .upsert(
          {
            title: ai.guidance.title,
            text: ai.guidance.text,
            practice_ref: ai.guidance.practiceRef ?? null,
            for_date: today,
            active: true,
          },
          { onConflict: "for_date" },
        );
      if (cacheError) app.log.error({ err: cacheError }, "failed to cache today's AI guidance");
      return ai;
    }

    const pool = await serviceClient
      .from("daily_guidance")
      .select("title, text, practice_ref")
      .eq("active", true)
      .is("for_date", null)
      .order("sort_order", { ascending: true });
    assertNoDbError(app, pool.error, "load daily guidance");
    const rows = (pool.data ?? []) as GuidanceRow[];
    if (rows.length === 0) return { occasion: null, guidance: null } satisfies TodaysSignificance;

    const epochDay = Math.floor(Date.now() / 86_400_000);
    return { occasion: null, guidance: toGuidance(rows[epochDay % rows.length]) } satisfies TodaysSignificance;
  });
};

export default calendarRoutes;
