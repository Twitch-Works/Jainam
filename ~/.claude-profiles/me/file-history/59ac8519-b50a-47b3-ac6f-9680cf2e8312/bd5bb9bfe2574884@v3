import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI, SchemaType, type ResponseSchema } from "@google/generative-ai";
import { z } from "zod";
import { SUGGESTED_PRACTICE_REFS, type TodaysSignificance } from "@jainam/shared";
import { env } from "../env.js";
import {
  getAnthropic,
  getGemini,
  getOpenAI,
  providerChain,
  withTimeout,
  PROVIDER_TIMEOUT_MS,
  type Provider,
  type Turn,
} from "./guru.js";

/**
 * Today's Jain-calendar significance, computed via the same LLM providers
 * Ask Jainam uses (added 2026-09-15, user request) rather than a hand-seeded
 * `calendar_events` table — PLAN.md §9 item 4 has no chosen Tithi-computation
 * source, and this reuses the provider infrastructure already in place
 * instead of building a lunisolar calendar engine from scratch.
 *
 * ⚠️ This is a best-effort, model-computed answer, not an authoritative
 * panchang — see REVIEW.md. The prompt is written to bias hard toward "not a
 * special day" over a confident-sounding guess, since a wrong festival claim
 * is worse than none, but nothing code-enforces that; it needs the same eval
 * attention as the rest of Ask Jainam (REVIEW.md §2a).
 */

const SYSTEM_PROMPT = `You determine whether a given Gregorian date is a significant day in the Jain religious calendar, for a Jain spiritual app.

Rules:
- Jain festivals (Paryushan, Das Lakshan, Mahavir Jayanti, Dīvāli/Jain New Year, Akshaya Tritiya, Ayambil Oli, a fortnightly Pakkhi, etc.) follow a lunisolar calendar and shift every Gregorian year — never approximate or guess a date. Only report a day as significant if you are genuinely confident this exact Gregorian date falls on or within that observance for that specific year.
- When in doubt, you MUST treat the day as NOT special. A false "not special" costs nothing; a fabricated festival misleads a seeker about their own religious calendar, which is a serious error. Bias heavily toward isSpecialDay: false.
- If isSpecialDay is true: give occasionTitle (the observance's name) and a one-sentence occasionDescription — warm, respectful, factual.
- If isSpecialDay is false (the common case): instead give livingTodayTitle (a short 2-5 word theme) and livingTodayText (one or two sentences of concrete, practical guidance for living today by Jain principles — Ahimsā, Aparigraha, Anekāntavāda, Satya, equanimity/samatā). Ground it in something a person can actually do today, not generic self-help, and don't reference this being an "ordinary day."
- If — and only if — a specific in-app guided practice genuinely fits the living-today guidance, set practiceRef to its closest match: "samayik" (sitting in equanimity), "pratikraman" (repentance/forgiveness), "khayotsarga" (releasing the body, stillness), "anupreksha" (structured contemplation), "japa" (mantra repetition), "meditate" (free breath-and-stillness sitting). Omit it entirely rather than force a weak match — most days won't need one.
- Never state a Tithi/lunar-date name unless you are confident of it; omit it rather than approximate.
- Reply with the structured object only.`;

const buildPrompt = (date: string) =>
  `Today's Gregorian date is ${date} (YYYY-MM-DD). Determine today's Jain-calendar significance per your instructions.`;

const significanceSchema = z.object({
  isSpecialDay: z.boolean(),
  occasionTitle: z.string().min(1).optional(),
  occasionDescription: z.string().min(1).optional(),
  livingTodayTitle: z.string().min(1).optional(),
  livingTodayText: z.string().min(1).optional(),
  practiceRef: z.enum(SUGGESTED_PRACTICE_REFS).optional(),
});

function stripNulls(raw: unknown): unknown {
  if (raw && typeof raw === "object") {
    const o = raw as Record<string, unknown>;
    for (const key of ["occasionTitle", "occasionDescription", "livingTodayTitle", "livingTodayText", "practiceRef"]) {
      if (o[key] === null || o[key] === "") delete o[key];
    }
  }
  return raw;
}

// ── Anthropic ────────────────────────────────────────────────────────────

const significanceTool: Anthropic.Tool = {
  name: "report_significance",
  description: "Report today's Jain-calendar significance.",
  input_schema: {
    type: "object",
    additionalProperties: false,
    required: ["isSpecialDay"],
    properties: {
      isSpecialDay: { type: "boolean" },
      occasionTitle: { type: "string" },
      occasionDescription: { type: "string" },
      livingTodayTitle: { type: "string" },
      livingTodayText: { type: "string" },
      practiceRef: { type: "string", enum: [...SUGGESTED_PRACTICE_REFS] },
    },
  },
  strict: true,
};

async function anthropicGenerate(turns: Turn[], system: string): Promise<unknown> {
  const res = await getAnthropic().messages.create({
    model: env.ANTHROPIC_MODEL,
    max_tokens: 512,
    system,
    output_config: { effort: "low" },
    tools: [significanceTool],
    tool_choice: { type: "tool", name: "report_significance" },
    messages: turns.map((t) => ({ role: t.role, content: t.content })),
  });
  const toolUse = res.content.find(
    (b): b is Anthropic.ToolUseBlock => b.type === "tool_use" && b.name === "report_significance",
  );
  if (!toolUse) throw new Error("model did not call report_significance");
  return toolUse.input;
}

// ── OpenAI ───────────────────────────────────────────────────────────────

const openaiSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "isSpecialDay",
    "occasionTitle",
    "occasionDescription",
    "livingTodayTitle",
    "livingTodayText",
    "practiceRef",
  ],
  properties: {
    isSpecialDay: { type: "boolean" },
    occasionTitle: { type: ["string", "null"] },
    occasionDescription: { type: ["string", "null"] },
    livingTodayTitle: { type: ["string", "null"] },
    livingTodayText: { type: ["string", "null"] },
    practiceRef: { type: ["string", "null"], enum: [...SUGGESTED_PRACTICE_REFS, null] },
  },
} as const;

async function openaiGenerate(turns: Turn[], system: string): Promise<unknown> {
  const res = await getOpenAI().chat.completions.create({
    model: env.OPENAI_MODEL,
    max_completion_tokens: 512,
    messages: [{ role: "system", content: system }, ...turns.map((t) => ({ role: t.role, content: t.content }))],
    response_format: {
      type: "json_schema",
      json_schema: { name: "jain_calendar_significance", strict: true, schema: openaiSchema },
    },
  });
  const choice = res.choices[0];
  if (choice?.message.refusal) throw new Error(`model refused: ${choice.message.refusal}`);
  const content = choice?.message.content;
  if (!content) throw new Error("empty completion");
  return JSON.parse(content);
}

// ── Google Gemini ────────────────────────────────────────────────────────

const geminiSchema: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    isSpecialDay: { type: SchemaType.BOOLEAN },
    occasionTitle: { type: SchemaType.STRING, nullable: true },
    occasionDescription: { type: SchemaType.STRING, nullable: true },
    livingTodayTitle: { type: SchemaType.STRING, nullable: true },
    livingTodayText: { type: SchemaType.STRING, nullable: true },
    practiceRef: {
      type: SchemaType.STRING,
      format: "enum",
      enum: [...SUGGESTED_PRACTICE_REFS],
      nullable: true,
    },
  },
  required: ["isSpecialDay"],
};

async function geminiGenerate(turns: Turn[], system: string): Promise<unknown> {
  const generationConfig = {
    maxOutputTokens: 2048,
    responseMimeType: "application/json",
    responseSchema: geminiSchema,
    thinkingConfig: { thinkingBudget: 128 },
  } as unknown as Parameters<GoogleGenerativeAI["getGenerativeModel"]>[0]["generationConfig"];

  const model = getGemini().getGenerativeModel({
    model: env.GEMINI_MODEL,
    systemInstruction: system,
    generationConfig,
  });
  const last = turns[turns.length - 1];
  const chat = model.startChat({
    history: turns.slice(0, -1).map((t) => ({
      role: t.role === "assistant" ? "model" : "user",
      parts: [{ text: t.content }],
    })),
  });
  const res = await chat.sendMessage(last.content);
  const raw = res.response.text().trim();
  if (!raw) throw new Error("empty response");
  return JSON.parse(raw);
}

const providers: Record<Provider, { hasKey: () => boolean; generate: (turns: Turn[], system: string) => Promise<unknown> }> = {
  anthropic: { hasKey: () => Boolean(env.ANTHROPIC_API_KEY), generate: anthropicGenerate },
  openai: { hasKey: () => Boolean(env.OPENAI_API_KEY), generate: openaiGenerate },
  gemini: { hasKey: () => Boolean(env.GEMINI_API_KEY), generate: geminiGenerate },
};

/**
 * `null` means every provider failed (or none is configured) — the caller
 * should fall through to a static fallback so the card never shows empty.
 */
export async function getJainCalendarSignificance(date: string): Promise<TodaysSignificance | null> {
  const turns: Turn[] = [{ role: "user", content: buildPrompt(date) }];
  // providerChain() already filters to providers with a key configured.
  const chain = providerChain();

  for (const provider of chain) {
    try {
      const raw = await withTimeout(providers[provider].generate(turns, SYSTEM_PROMPT), PROVIDER_TIMEOUT_MS, provider);
      const parsed = significanceSchema.parse(stripNulls(raw));
      if (parsed.isSpecialDay && parsed.occasionTitle && parsed.occasionDescription) {
        return {
          occasion: { id: `ai:${date}`, title: parsed.occasionTitle, description: parsed.occasionDescription, date },
          guidance: null,
        };
      }
      if (parsed.livingTodayTitle && parsed.livingTodayText) {
        return {
          occasion: null,
          guidance: {
            title: parsed.livingTodayTitle,
            text: parsed.livingTodayText,
            practiceRef: parsed.practiceRef,
          },
        };
      }
      // Well-formed but empty (e.g. isSpecialDay:false with no guidance) —
      // try the next provider rather than caching a blank result.
    } catch (err) {
      console.error(`[calendar] ${provider} failed for today's significance:`, err instanceof Error ? err.message : err);
    }
  }
  return null;
}
