import type { FastifyPluginAsync } from "fastify";
import { completeJourneyDaySchema, type ActiveJourney, type CompleteJourneyDayResult, type Journey, type JourneyDayContent, type JourneyDaySummary, type JourneyDetail } from "@jainam/shared";
import { serviceClient } from "../lib/supabase.js";
import { assertNoDbError } from "../lib/http.js";

type JourneyRow = {
  slug: string;
  title: string;
  theme: string;
  length_days: number;
  description: string;
};

type JourneyDayRow = {
  day_number: number;
  title: string;
  practice_slug: string | null;
};

const toJourney = (r: JourneyRow): Journey => ({
  slug: r.slug,
  title: r.title,
  theme: r.theme,
  lengthDays: r.length_days,
  description: r.description,
});

const toDaySummary = (r: JourneyDayRow): JourneyDaySummary => ({
  dayNumber: r.day_number,
  title: r.title,
  practiceSlug: r.practice_slug,
});

const journeyRoutes: FastifyPluginAsync = async (app) => {
  // ── Content ──────────────────────────────────────────────────────────────
  app.get("/journeys", async () => {
    const { data, error } = await serviceClient
      .from("journeys")
      .select("slug, title, theme, length_days, description")
      .order("sort_order", { ascending: true });
    assertNoDbError(app, error, "load journeys");
    return { journeys: ((data ?? []) as JourneyRow[]).map(toJourney) };
  });

  app.get<{ Params: { slug: string } }>("/journeys/:slug", async (request) => {
    const { slug } = request.params;
    const { data: journeyRow, error: journeyError } = await serviceClient
      .from("journeys")
      .select("slug, title, theme, length_days, description")
      .eq("slug", slug)
      .maybeSingle();
    assertNoDbError(app, journeyError, "load journey");
    if (!journeyRow) throw app.httpErrors.notFound(`No journey "${slug}".`);

    const { data: dayRows, error: daysError } = await serviceClient
      .from("journey_days")
      .select("day_number, title, practice_slug")
      .eq("journey_slug", slug)
      .order("day_number", { ascending: true });
    assertNoDbError(app, daysError, "load journey days");

    const detail: JourneyDetail = {
      ...toJourney(journeyRow as JourneyRow),
      days: ((dayRows ?? []) as JourneyDayRow[]).map(toDaySummary),
    };
    return detail;
  });

  // One day's full content — the reflection prompt, plus the user's saved
  // reflection when a valid session is attached (best-effort; not gated
  // behind `authenticate` since the day's copy itself is public content).
  app.get<{ Params: { slug: string; day: string } }>("/journeys/:slug/days/:day", async (request) => {
    const { slug } = request.params;
    const day = Number.parseInt(request.params.day, 10);
    if (!Number.isInteger(day) || day <= 0) {
      throw app.httpErrors.badRequest("Day must be a positive integer.");
    }

    const { data: dayRow, error } = await serviceClient
      .from("journey_days")
      .select("day_number, title, practice_slug, reflection_prompt")
      .eq("journey_slug", slug)
      .eq("day_number", day)
      .maybeSingle();
    assertNoDbError(app, error, "load journey day");
    if (!dayRow) throw app.httpErrors.notFound(`No day ${day} for journey "${slug}".`);

    let reflection: string | null = null;
    if (request.user) {
      const { data: reflectionRow, error: reflectionError } = await serviceClient
        .from("journey_reflections")
        .select("text")
        .eq("user_id", request.user.id)
        .eq("journey_slug", slug)
        .eq("day_number", day)
        .maybeSingle();
      assertNoDbError(app, reflectionError, "load journey reflection");
      reflection = (reflectionRow?.text as string | undefined) ?? null;
    }

    const content: JourneyDayContent = {
      ...toDaySummary(dayRow as JourneyDayRow),
      journeySlug: slug,
      reflectionPrompt: dayRow.reflection_prompt as string,
      reflection,
    };
    return content;
  });

  // ── Per-user progress ────────────────────────────────────────────────────
  // "Active" = the most recently started journey the user hasn't completed.
  // No one-active-journey limit yet — that's a Phase 10 entitlement concern.
  app.get("/journeys/active", { preHandler: app.authenticate }, async (request) => {
    const { data, error } = await serviceClient
      .from("user_journey_progress")
      .select("journey_slug, current_day, started_at, journeys(slug, title, theme, length_days, description)")
      .eq("user_id", request.user!.id)
      .is("completed_at", null)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    assertNoDbError(app, error, "load active journey");
    if (!data || !data.journeys) return { active: null };

    const active: ActiveJourney = {
      journey: toJourney(data.journeys as unknown as JourneyRow),
      currentDay: data.current_day as number,
      startedAt: data.started_at as string,
    };
    return { active };
  });

  app.post<{ Params: { slug: string } }>(
    "/journeys/:slug/start",
    { preHandler: app.authenticate },
    async (request) => {
      const { slug } = request.params;
      const { data: journeyRow, error: journeyError } = await serviceClient
        .from("journeys")
        .select("slug, title, theme, length_days, description")
        .eq("slug", slug)
        .maybeSingle();
      assertNoDbError(app, journeyError, "load journey");
      if (!journeyRow) throw app.httpErrors.notFound(`No journey "${slug}".`);

      // Idempotent: re-"starting" a journey already in progress (not
      // completed) must not reset its current_day — only a fresh start or a
      // restart of a completed journey resets to day 1.
      const { data: existing, error: existingError } = await serviceClient
        .from("user_journey_progress")
        .select("current_day, started_at, completed_at")
        .eq("user_id", request.user!.id)
        .eq("journey_slug", slug)
        .maybeSingle();
      assertNoDbError(app, existingError, "load journey progress");

      if (existing && !existing.completed_at) {
        const active: ActiveJourney = {
          journey: toJourney(journeyRow as JourneyRow),
          currentDay: existing.current_day as number,
          startedAt: existing.started_at as string,
        };
        return { active };
      }

      const startedAt = new Date().toISOString();
      const { error } = await serviceClient.from("user_journey_progress").upsert(
        {
          user_id: request.user!.id,
          journey_slug: slug,
          current_day: 1,
          started_at: startedAt,
          completed_at: null,
        },
        { onConflict: "user_id,journey_slug" },
      );
      assertNoDbError(app, error, "start journey");

      const active: ActiveJourney = {
        journey: toJourney(journeyRow as JourneyRow),
        currentDay: 1,
        startedAt,
      };
      return { active };
    },
  );

  app.post<{ Params: { slug: string; day: string } }>(
    "/journeys/:slug/days/:day/complete",
    { preHandler: app.authenticate },
    async (request) => {
      const { slug } = request.params;
      const day = Number.parseInt(request.params.day, 10);
      if (!Number.isInteger(day) || day <= 0) {
        throw app.httpErrors.badRequest("Day must be a positive integer.");
      }
      const { reflection } = completeJourneyDaySchema.parse(request.body);

      const { data: journeyRow, error: journeyError } = await serviceClient
        .from("journeys")
        .select("length_days")
        .eq("slug", slug)
        .maybeSingle();
      assertNoDbError(app, journeyError, "load journey");
      if (!journeyRow) throw app.httpErrors.notFound(`No journey "${slug}".`);

      const { error: reflectionError } = await serviceClient.from("journey_reflections").upsert(
        { user_id: request.user!.id, journey_slug: slug, day_number: day, text: reflection },
        { onConflict: "user_id,journey_slug,day_number" },
      );
      assertNoDbError(app, reflectionError, "save journey reflection");

      const lengthDays = journeyRow.length_days as number;
      const completed = day >= lengthDays;
      const nextDay = Math.min(day + 1, lengthDays);
      const { error: progressError } = await serviceClient.from("user_journey_progress").upsert(
        {
          user_id: request.user!.id,
          journey_slug: slug,
          current_day: nextDay,
          completed_at: completed ? new Date().toISOString() : null,
        },
        { onConflict: "user_id,journey_slug" },
      );
      assertNoDbError(app, progressError, "advance journey progress");

      const result: CompleteJourneyDayResult = { ok: true, currentDay: nextDay, completed };
      return result;
    },
  );
};

export default journeyRoutes;
