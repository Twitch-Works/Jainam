import type { FastifyInstance, FastifyPluginAsync } from "fastify";
import {
  SUGGESTED_PRACTICE_REFS,
  chatHistoryQuerySchema,
  sendChatMessageSchema,
  type ChatMessage,
  type SuggestedPracticeRef,
} from "@jainam/shared";
import { serviceClient } from "../lib/supabase.js";
import { assertNoDbError } from "../lib/http.js";
import { getGuruOpener, getGuruReply, type BhajanRef, type GuruReply } from "../lib/guru.js";

const MSG_COLS =
  "id, role, text, sanskrit_text, sanskrit_transliteration, sanskrit_translation, suggested_title, suggested_description, suggested_practice, suggested_bhajan, created_at";

// How long since the last message before reopening counts as "a real gap" —
// short enough that a genuine return visit gets greeted, long enough that
// backgrounding the app for a few seconds/minutes doesn't double-open.
const OPENER_COOLDOWN_MS = 30 * 60_000; // 30 minutes

const SEED_COLS =
  "role, text, sanskrit_text, sanskrit_transliteration, sanskrit_translation, suggested_title, suggested_description, suggested_practice, suggested_bhajan";

type MsgRow = {
  id: string;
  role: "user" | "guru";
  text: string;
  sanskrit_text: string | null;
  sanskrit_transliteration: string | null;
  sanskrit_translation: string | null;
  suggested_title: string | null;
  suggested_description: string | null;
  suggested_practice: string | null;
  suggested_bhajan: number | null;
  created_at: string;
};

// The guru can suggest a bhajan by number, so it needs the catalogue. Small
// and slow-changing → cache it for a few minutes.
let bhajanCache: { at: number; refs: BhajanRef[] } | null = null;
const BHAJAN_CACHE_MS = 5 * 60_000;

async function loadBhajanRefs(): Promise<BhajanRef[]> {
  if (bhajanCache && Date.now() - bhajanCache.at < BHAJAN_CACHE_MS) return bhajanCache.refs;
  const { data, error } = await serviceClient
    .from("bhajans")
    .select("number, title, tune")
    .order("sort_order", { ascending: true });
  if (error) return bhajanCache?.refs ?? [];
  const refs: BhajanRef[] = (data ?? []).map((r) => ({
    number: r.number as number,
    title: (r.title as string | null)?.trim() || (r.tune as string),
  }));
  bhajanCache = { at: Date.now(), refs };
  return refs;
}

const asPracticeRef = (v: string | null): SuggestedPracticeRef | undefined =>
  v && (SUGGESTED_PRACTICE_REFS as readonly string[]).includes(v)
    ? (v as SuggestedPracticeRef)
    : undefined;

const toMessage = (row: MsgRow): ChatMessage => ({
  id: row.id,
  role: row.role,
  text: row.text,
  sanskrit:
    row.sanskrit_text && row.sanskrit_transliteration && row.sanskrit_translation
      ? {
          text: row.sanskrit_text,
          transliteration: row.sanskrit_transliteration,
          translation: row.sanskrit_translation,
        }
      : undefined,
  suggestedPractice:
    row.suggested_title && row.suggested_description
      ? {
          title: row.suggested_title,
          description: row.suggested_description,
          practice: asPracticeRef(row.suggested_practice),
          bhajan: row.suggested_bhajan ?? undefined,
        }
      : undefined,
  createdAt: row.created_at,
});

/** Existing per-user memory + active-Journey theme (companion-mode context, Phase 8). */
async function loadCompanionContext(userId: string): Promise<{ memory?: string; journeyTheme?: string }> {
  const [memoryRes, activeJourneyRes] = await Promise.all([
    serviceClient.from("guru_memory").select("summary").eq("user_id", userId).maybeSingle(),
    serviceClient
      .from("user_journey_progress")
      .select("journeys(theme)")
      .eq("user_id", userId)
      .is("completed_at", null)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  return {
    memory: (memoryRes.data?.summary as string | undefined) || undefined,
    journeyTheme: (activeJourneyRes.data?.journeys as { theme?: string } | null)?.theme ?? undefined,
  };
}

async function saveMemoryUpdate(app: FastifyInstance, userId: string, reply: GuruReply): Promise<void> {
  if (!reply.memoryUpdate) return;
  const { error } = await serviceClient
    .from("guru_memory")
    .upsert(
      { user_id: userId, summary: reply.memoryUpdate, updated_at: new Date().toISOString() },
      { onConflict: "user_id" },
    );
  if (error) app.log.error({ err: error }, "failed to save guru memory");
}

const guruReplyRow = (userId: string, reply: GuruReply, createdAt: string) => ({
  user_id: userId,
  role: "guru" as const,
  text: reply.text,
  sanskrit_text: reply.sanskrit?.text ?? null,
  sanskrit_transliteration: reply.sanskrit?.transliteration ?? null,
  sanskrit_translation: reply.sanskrit?.translation ?? null,
  suggested_title: reply.suggestedPractice?.title ?? null,
  suggested_description: reply.suggestedPractice?.description ?? null,
  suggested_practice: reply.suggestedPractice?.practice ?? null,
  suggested_bhajan: reply.suggestedPractice?.bhajan ?? null,
  created_at: createdAt,
});

const askJainamRoutes: FastifyPluginAsync = async (app) => {
  // Paged newest-first. `?limit=` (default 10) caps the page; `?before=<ISO>`
  // (a prior page's `nextCursor`) fetches the next older page. The app loads
  // one page on open and pulls older pages as the user scrolls up.
  app.get("/ask-jainam/messages", { preHandler: app.authenticate }, async (request) => {
    const { before, limit } = chatHistoryQuerySchema.parse(request.query);
    const userId = request.user!.id;

    let query = serviceClient
      .from("chat_messages")
      .select(MSG_COLS)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit + 1); // one extra row → tells us whether an older page exists
    if (before) query = query.lt("created_at", before);

    const { data, error } = await query;
    assertNoDbError(app, error, "load chat history");
    const rows = (data ?? []) as MsgRow[];

    // Brand-new user (no history, first page): show the seed conversation.
    if (rows.length === 0 && !before) {
      const seed = await serviceClient
        .from("ask_jainam_seed_messages")
        .select(`id, ${SEED_COLS}`)
        .order("sort_order", { ascending: false });
      assertNoDbError(app, seed.error, "load seed conversation");
      return {
        messages: (seed.data ?? []).map((row) =>
          toMessage({
            ...(row as Omit<MsgRow, "created_at">),
            created_at: new Date(0).toISOString(),
          }),
        ),
        hasMore: false,
        nextCursor: null,
      };
    }

    const hasMore = rows.length > limit;
    const page = hasMore ? rows.slice(0, limit) : rows;
    return {
      messages: page.map(toMessage),
      hasMore,
      nextCursor: page.length > 0 ? page[page.length - 1].created_at : null,
    };
  });

  app.post("/ask-jainam/messages", { preHandler: app.authenticate }, async (request) => {
    const { text } = sendChatMessageSchema.parse(request.body);
    const userId = request.user!.id;

    // Recent turns for conversational context.
    const historyRes = await serviceClient
      .from("chat_messages")
      .select(MSG_COLS)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10);
    assertNoDbError(app, historyRes.error, "load chat context");
    const history = ((historyRes.data ?? []) as MsgRow[]).reverse().map(toMessage);

    // Companion-mode context (PLAN.md §4.2 addendum, Phase 8) — the
    // consolidated per-user memory and the theme of any active Journey.
    const { memory, journeyTheme } = await loadCompanionContext(userId);

    const bhajans = await loadBhajanRefs();
    const reply = await getGuruReply(text, history, { bhajans, memory, journeyTheme });
    const now = Date.now();

    await saveMemoryUpdate(app, userId, reply);

    // First real message: also persist the seed exchange so history stays
    // continuous (matches what a brand-new user saw on GET).
    if (history.length === 0) {
      const seed = await serviceClient
        .from("ask_jainam_seed_messages")
        .select(`${SEED_COLS}, sort_order`)
        .order("sort_order", { ascending: true });
      assertNoDbError(app, seed.error, "load seed conversation");
      if (seed.data?.length) {
        const seedRows = seed.data.map((r, i) => ({
          user_id: userId,
          role: r.role as "user" | "guru",
          text: r.text as string,
          sanskrit_text: (r.sanskrit_text as string | null) ?? null,
          sanskrit_transliteration: (r.sanskrit_transliteration as string | null) ?? null,
          sanskrit_translation: (r.sanskrit_translation as string | null) ?? null,
          suggested_title: (r.suggested_title as string | null) ?? null,
          suggested_description: (r.suggested_description as string | null) ?? null,
          suggested_practice: (r.suggested_practice as string | null) ?? null,
          suggested_bhajan: (r.suggested_bhajan as number | null) ?? null,
          created_at: new Date(now - 60_000 + i).toISOString(),
        }));
        const seeded = await serviceClient.from("chat_messages").insert(seedRows);
        assertNoDbError(app, seeded.error, "persist seed conversation");
      }
    }

    const { data, error } = await serviceClient
      .from("chat_messages")
      .insert([
        { user_id: userId, role: "user", text, created_at: new Date(now).toISOString() },
        guruReplyRow(userId, reply, new Date(now + 1).toISOString()),
      ])
      .select(MSG_COLS)
      .order("created_at", { ascending: true });
    assertNoDbError(app, error, "save chat messages");

    const rows = (data ?? []) as MsgRow[];
    const userRow = rows.find((r) => r.role === "user");
    const guruRow = rows.find((r) => r.role === "guru");
    return {
      userMessage: userRow ? toMessage(userRow) : null,
      guruMessage: guruRow ? toMessage(guruRow) : null,
    };
  });

  // Proactive daily check-in (PLAN.md §4.2 addendum, Phase 8) — surfaced on
  // Today. Computed once per (user, UTC day) and cached in
  // ask_jainam_checkins rather than via a real scheduled job (no cron
  // infrastructure in this repo yet). Grounded in a concrete DB fact only —
  // an active Journey whose current day hasn't been reflected on today —
  // rather than an LLM guess, so it never references something that didn't
  // actually happen.
  app.get("/ask-jainam/checkin", { preHandler: app.authenticate }, async (request) => {
    const userId = request.user!.id;
    const today = new Date().toISOString().slice(0, 10); // UTC date

    const existing = await serviceClient
      .from("ask_jainam_checkins")
      .select("text")
      .eq("user_id", userId)
      .eq("day", today)
      .maybeSingle();
    assertNoDbError(app, existing.error, "load check-in");
    if (existing.data) return { checkin: (existing.data.text as string | null) ?? null };

    const active = await serviceClient
      .from("user_journey_progress")
      .select("journey_slug, current_day, journeys(title)")
      .eq("user_id", userId)
      .is("completed_at", null)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    assertNoDbError(app, active.error, "load active journey for check-in");

    let text: string | null = null;
    if (active.data) {
      const reflected = await serviceClient
        .from("journey_reflections")
        .select("id")
        .eq("user_id", userId)
        .eq("journey_slug", active.data.journey_slug as string)
        .eq("day_number", active.data.current_day as number)
        .gte("created_at", `${today}T00:00:00.000Z`)
        .maybeSingle();
      assertNoDbError(app, reflected.error, "check today's reflection");
      if (!reflected.data) {
        const title = (active.data.journeys as { title?: string } | null)?.title ?? "your Journey";
        text = `You haven't continued "${title}" yet today — want to pick it back up?`;
      }
    }

    const { error: saveError } = await serviceClient
      .from("ask_jainam_checkins")
      .upsert({ user_id: userId, day: today, text }, { onConflict: "user_id,day" });
    assertNoDbError(app, saveError, "save check-in");

    return { checkin: text };
  });

  // Proactive conversation opener (added 2026-09-14; gating loosened
  // 2026-09-16 per user request — "as soon as user opens it, it should
  // promptly ask... it can be random but not repeated"). Fires basically
  // every time the seeker opens Ask Jainam after a real gap in the
  // conversation, not just once a day: gated purely by how long it's been
  // since the *last message in the thread* (which the opener itself
  // becomes), so it self-throttles without a separate "already asked
  // today" table — reopening the screen seconds later sees its own fresh
  // opener as the last message and correctly stays quiet, while reopening
  // after OPENER_COOLDOWN_MS of real inactivity gets a new one. A brand-new
  // user with no real history yet gets null here — their seed conversation
  // already serves as the opener.
  app.post("/ask-jainam/opener", { preHandler: app.authenticate }, async (request) => {
    const userId = request.user!.id;

    const historyRes = await serviceClient
      .from("chat_messages")
      .select(MSG_COLS)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10);
    assertNoDbError(app, historyRes.error, "load chat history for opener");
    const rows = (historyRes.data ?? []) as MsgRow[];
    if (rows.length === 0) return { opener: null };

    const msSinceLastMessage = Date.now() - new Date(rows[0].created_at).getTime();
    if (msSinceLastMessage < OPENER_COOLDOWN_MS) return { opener: null };

    const history = rows.slice().reverse().map(toMessage);
    const { memory, journeyTheme } = await loadCompanionContext(userId);
    const bhajans = await loadBhajanRefs();
    // Avoid repeating the same offline-fallback greeting back-to-back —
    // real LLM replies vary naturally, but the small template pool doesn't.
    const lastGuruText = rows.find((r) => r.role === "guru")?.text;
    const reply = await getGuruOpener(history, { bhajans, memory, journeyTheme, avoidOfflineText: lastGuruText });
    await saveMemoryUpdate(app, userId, reply);

    const { data: inserted, error: insertError } = await serviceClient
      .from("chat_messages")
      .insert(guruReplyRow(userId, reply, new Date().toISOString()))
      .select(MSG_COLS)
      .single();
    assertNoDbError(app, insertError, "save opener message");

    return { opener: toMessage(inserted as MsgRow) };
  });
};

export default askJainamRoutes;
