import { z } from "zod";

/** Request payload validation shared by the API (route schemas) and the app. */

export const pratikramanLengthSchema = z.enum(["brief", "complete"]);
export const pratikramanTypeIdSchema = z.enum([
  "devasi",
  "rai",
  "pakkhi",
  "chaumasi",
  "samvatsari",
]);

export const updateProfileSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  role: z.string().min(1).max(120).optional(),
  vows: z.array(z.string().min(1).max(40)).max(12).optional(),
});
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const updatePratikramanProgressSchema = z.object({
  typeSlug: pratikramanTypeIdSchema,
  length: pratikramanLengthSchema,
  completedSteps: z.number().int().min(0).max(500),
});
export type UpdatePratikramanProgressInput = z.infer<
  typeof updatePratikramanProgressSchema
>;

export const updatePratikramanGoalSchema = z.object({
  goal: z.string().min(1).max(400),
});
export type UpdatePratikramanGoalInput = z.infer<typeof updatePratikramanGoalSchema>;

export const sendChatMessageSchema = z.object({
  text: z.string().min(1).max(2000),
});
export type SendChatMessageInput = z.infer<typeof sendChatMessageSchema>;

/** Ask Jainam history is paged newest-first; `before` is a prior page's cursor. */
export const chatHistoryQuerySchema = z.object({
  // A prior page's `nextCursor` — a Postgres `timestamptz` string (has an offset).
  before: z.string().datetime({ offset: true }).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const contentLangSchema = z.enum(["hi", "en"]);

/** Client's local calendar date (device timezone), so "today" matches the
 * seeker's actual day rather than the server's UTC day. */
export const todaySignificanceQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

/** Device coordinates for the Jain Sthanak Locator's "nearby" sort — both
 * given or neither (falls back to the seeded sort order). */
export const nearbySthanaksQuerySchema = z
  .object({
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
  })
  .refine((v) => (v.lat === undefined) === (v.lng === undefined), {
    message: "lat and lng must be given together",
  });

export const sadhanaQuerySchema = z.object({
  lang: contentLangSchema.catch("hi"),
});

export const pratikramanStepsQuerySchema = z.object({
  type: pratikramanTypeIdSchema.default("devasi"),
  length: pratikramanLengthSchema.default("brief"),
  // Which translation to serve; unknown/missing → default, and the API also
  // falls back to English per-step when a row has no row for `lang`.
  lang: contentLangSchema.catch("hi"),
});

export const practiceKindSchema = z.enum(["meditation", "pratikraman", "chant"]);

export const recordPracticeSessionSchema = z.object({
  kind: practiceKindSchema,
  minutes: z.number().int().min(0).max(600).default(0),
  steps: z.number().int().min(0).max(500).default(0),
  mantras: z.number().int().min(0).max(10000).default(0),
});
/** Pre-parse shape — `minutes` / `steps` / `mantras` are optional for callers. */
export type RecordPracticeSessionInput = z.input<typeof recordPracticeSessionSchema>;

export const completeJourneyDaySchema = z.object({
  reflection: z.string().min(1).max(2000),
});
export type CompleteJourneyDayInput = z.infer<typeof completeJourneyDaySchema>;

export const updatePreferencesSchema = z
  .object({
    pratikramanType: pratikramanTypeIdSchema,
    pratikramanLength: pratikramanLengthSchema,
    lastTab: z.string().max(40),
    remindersEnabled: z.boolean(),
  })
  .partial();
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
