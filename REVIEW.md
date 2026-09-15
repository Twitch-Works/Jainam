# REVIEW.md — content pending verification

Everything in this file is **placeholder, mock, or AI-drafted content that has
not been verified** by a subject-matter expert. None of it is a code bug —
it's the list of things a knowledgeable reviewer (a Jain scholar / practitioner
for the devotional content, a designer for the brand, the product owner for
sample data) needs to check or replace before the app is shown as
authoritative.

Work top-down: items are ordered by how much harm an error would do.

**Legend**

| Mark | Meaning |
|---|---|
| 🔴 | Devotional / scriptural accuracy — wrong content is genuinely harmful |
| 🟠 | Brand / editorial — wrong content looks unprofessional |
| 🟡 | Sample data — obviously fake, just needs real values eventually |
| 🔌 | Integration seam — needs a backend / data source, not a content review |

Each section names the **file(s)** to edit.

> **Path update (2026-09-02, monorepo migration):** the content that used to
> live in `apps/mobile/src/data/*.ts` now lives in **`apps/api/src/seed/data.ts`**
> (+ `pratikraman-steps.ts`) and is written to Postgres by `pnpm db:seed`. The
> Sanskrit reply templates moved to **`apps/api/src/lib/guru.ts`**. Domain
> types are in **`packages/shared/src/domain.ts`**. Where a section below says
> `src/data/...`, read the corresponding seed/shared file. After editing seed
> data, run `pnpm db:seed` to push it.

---

## 1. 🔴 Daily Pratikramaṇa — step sequences & recitations

**Files:** `src/data/pratikraman.ts` · UI in `app/pratikraman.tsx`

Built at user request as a guided player (Śvetāmbar Mūrtipūjak). The whole
data file carries a `⚠️ NEEDS REVIEW` header. Verify against an authoritative
pratikramaṇa pothī:

- [ ] **Step ordering** of `completePratikraman` (48) — the sequence is
  reconstructed from the six-Āvaśyaka framework and the standard vidhi, not
  copied from a source.
- [ ] **The 12 vs 48 split** — `briefPratikraman` is a hand-picked skeleton.
  Confirm these are the right 12, and that "48" is the intended count (the
  number came from the product brief, not a verified source; traditional
  recitation has more discrete sūtras).
- [ ] **`recitation` snippets** — only opening lines are shown, and each is
  tagged "(opening only — verify)". Check the four that appear:
  - `NAVKAR` constant — Namaskāra Mantra (believed correct, still confirm)
  - `KHAMEMI` constant — "Khāmemi savva-jīve…" verse
  - Logassa opening line (steps `c10`, `b05`)
  - Karemi Bhante opening line (steps `c11`, `b06`)
- [ ] **Full sūtra bodies are intentionally omitted.** Decide whether to add
  them (verified transcription, with Devanāgarī + transliteration +
  translation) or link out to a trusted source.
- [ ] **`instruction` wording** for every step — plain-language summaries of
  what each sūtra/action is; check nothing is misdescribed (especially the
  atichār of the 12 vratas, steps `c33`–`c44`).
- [ ] **Other Pratikramaṇa types** — `pratikramanTypes` lists Rāi, Pakkhī,
  Chaumāsī, Sāṃvatsarī with `contentReady: false`. `getPratikramanSteps()`
  currently returns the Devasi sequence for all of them. Each needs its own
  additions (e.g. Pakkhī Sūtra, Sāṃvatsarī Bārasā Sūtra, different
  renunciation lengths).
- [ ] **`sixAvashyaka` glosses** — the one-line descriptions shown on the
  overview screen.
- [ ] **Hindi translations — machine-drafted, unverified.** The step player has
  a language toggle (Hindi default — floating "हिं / EN" button). Content is
  stored normalised: `pratikraman_steps` (language-agnostic) +
  `pratikraman_step_translations` (one row per step × language), migration
  `20260908000000`. `apps/api/src/seed/pratikraman-steps.ts` now carries an
  **`en` and a `hi` block for every one of the 60 steps** — titles,
  instructions, and the Devanāgarī recitations. **All 60 Hindi entries were
  auto-translated and need a fluent Śvetāmbar practitioner to check** —
  especially the sūtra names (e.g. is "खमासमण" / "अब्भुट्ठिओ" the form the
  community expects?), the atichār descriptions (`c33`–`c44`), and the
  Devanāgarī of the Logassa / Karemi Bhante openings (still partial —
  "(केवल आरंभिक पंक्ति …)"). Adding a third language = insert rows for
  `lang='gu'` etc.; no migration needed.

---

## 2. 🔴 Ask Jainam — reply engine & Sanskrit citations

**Files:** `apps/api/src/lib/guru.ts` · `apps/api/src/seed/data.ts`
(`askJainamSeedMessages`) · UI in `apps/mobile/app/ask-jainam.tsx`

### 2a. 🔌 Reply engine — DONE (needs eval)

`getGuruReply()` runs a **provider fallback chain**: it tries the primary
(**`LLM_PROVIDER`**, default `anthropic`), then on any error/timeout
(30 s/provider) falls through to every other provider that has an API key set
(order `anthropic → openai → gemini`), then finally to the offline keyword
engine — so the endpoint always answers. All providers are handed the same
`SYSTEM_PROMPT` (grounds the reply in Jain scripture + guru voice) and the
same structured-output contract — Anthropic via a forced `deliver_guidance`
tool, OpenAI via strict `json_schema` response format, Gemini via
`responseSchema` — and every reply is re-validated against
`guidanceInputSchema` (zod) before it leaves the module. Per-provider model +
key:

| `LLM_PROVIDER` | key | model env (default) |
|---|---|---|
| `anthropic` | `ANTHROPIC_API_KEY` (+ `ANTHROPIC_WORKSPACE_ID` if workspace-linked) | `ANTHROPIC_MODEL` (`claude-opus-5`) |
| `openai` | `OPENAI_API_KEY` (+ optional `OPENAI_BASE_URL` for a gateway) | `OPENAI_MODEL` (`gpt-4o-mini`) |
| `gemini` | `GEMINI_API_KEY` | `GEMINI_MODEL` (`gemini-3.6-flash`) |

The offline keyword engine (`getMockGuruReply`) is the last link in the chain
— reached only when no provider has a key **or** every configured provider
errors. Current state: the Anthropic account 400s on `credit balance is too
low`, so with only `ANTHROPIC_API_KEY` set the chain is anthropic → offline.
Add an `OPENAI_API_KEY` or `GEMINI_API_KEY` and real replies start flowing
without touching `LLM_PROVIDER`.

- [ ] **Evaluate real replies** for doctrinal soundness, tone, and whether the
  model quotes verses accurately — the system prompt asks it to omit a verse
  unless confident, but this needs spot-checking on real traffic before it's
  trusted. Consider a small eval set of seeker questions. Run it against each
  provider you might ship.
- [ ] **Companion-mode additions (2026-09-13, Phase 8) — needs its own eval
  pass, not just the base reply quality above.** `SYSTEM_PROMPT` now also
  carries explicit guardrail rules (never invent a citation/lineage/
  authority; phrase contested points as "one interpretation holds…"; point
  toward a real teacher for sensitive questions — not on every reply) and a
  `memoryUpdate` field the model fills in to consolidate a per-user summary
  (`guru_memory` table) across turns. Both are prompt-only — nothing
  code-enforces them. Before trusting this in production: (a) test the
  guardrail wording actually holds under adversarial/leading questions, not
  just cooperative ones; (b) spot-check that `memoryUpdate` summaries stay
  accurate and don't drift/hallucinate details the seeker never said,
  especially over many turns; (c) the offline fallback (`getMockGuruReply`)
  never updates memory or applies the guardrail language, since it doesn't
  go through the model — acceptable for now (it's template text, not
  freeform generation) but note the gap if the fallback becomes the
  common path (see the credit-balance issue above).
- [ ] **Proactive opener (2026-09-14) — same eval gap, plus its own risk.**
  `getGuruOpener()` (`apps/api/src/lib/guru.ts`) generates the guru's
  in-chat greeting to a returning seeker, once per UTC day
  (`POST /api/ask-jainam/opener`), from the seeker's memory summary and a
  rendered note of the most recent exchange — not a real user message. This
  is a *higher* hallucination-risk surface than a normal reply: a normal
  reply responds to something the seeker actually said, while an opener is
  the model speaking first, with more room to imagine detail it doesn't
  actually have (the wrong day-of-week, a fabricated "you mentioned…", an
  invented name). The prompt explicitly forbids inventing a name or a
  memory detail (`OPENER_INSTRUCTIONS`), but — same as the rest of this
  section — that's prompt-only, not code-enforced. Spot-check real openers
  for fabricated specifics before trusting this in production, and confirm
  the cadence (once per UTC day, on the seeker's first visit that day) is
  the desired frequency, not too naggy or too sparse. The offline fallback
  (`getMockGuruOpener`) is fully generic (no memory access at all) so it
  can't hallucinate, but also can't personalize — acceptable trade-off
  while it's rare, same caveat as above if it becomes the common path.
- [ ] **Cost / model** — defaults above are conservative-cheap for OpenAI /
  Gemini and house-default (`claude-opus-5`) for Anthropic. Measure quality on
  the eval set before locking a provider/model in.
- [ ] **Rate limiting / abuse** — the endpoint is auth-gated but has no
  per-user quota; add one before public launch.
- [ ] **Suggested-practice deep-link mapping** — the guru reply can tag a
  suggestion with `practice` (`samayik` | `khayotsarga` | `anupreksha` |
  `japa` | `meditate` | `pratikraman`); the app renders those as tappable
  tiles that open the matching screen. Model picks the ref; a keyword
  resolver in `guru.ts` (`PRACTICE_KEYWORDS`) backfills when it's blank.
  Review that the resolver's regexes route sensibly and that the model's
  choices land on the right practice (e.g. a forgiveness suggestion →
  `pratikraman`, not `anupreksha`).
- [ ] **Bhajan suggestions** — the reply can instead carry
  `suggestedPractice.bhajan` (a number). The bhajan catalogue is injected
  into the system prompt and the server re-validates the number + rewrites
  the tile title from the catalogue, so a wrong/hallucinated number is
  dropped. Still worth checking on real traffic that the guru picks a
  *fitting* song for the mood, and that it doesn't over-suggest bhajans in
  place of scriptural guidance. Tied to §13 (unverified bhajan lyrics).

### 2b. Sanskrit / Prākṛt quotations in the offline fallback + seed (AI-drafted, unverified)

Used only when the API is unavailable, plus the opening seed conversation.

| Where | Devanāgarī | Transliteration | Translation given |
|---|---|---|---|
| seed message + `fallback` | समता सर्वत्र भूयात् | Samata sarvatra bhuyat | "Let equanimity prevail everywhere." |
| anger reply | क्षमा वीरस्य भूषणम् | Kshama virasya bhushanam | "Forgiveness is the ornament of the brave." |
| attachment reply | इच्छा हु आगाससमा अणंतिया | Ichha hu agasasama anantiya | "Desire is as endless as the sky." (Uttarādhyayana 9.48 — confirm) |
| fear reply | न हि जीवो न हि मरणं | Na hi jivo na hi maranam | "For the soul, there is neither birth nor death." |
| purpose reply | सम्यग्दर्शनज्ञानचारित्राणि मोक्षमार्गः | Samyak-darshana-jnana-charitrani mokshamargah | "Right faith, knowledge and conduct are the path to liberation." (Tattvārtha Sūtra 1.1) |

- [ ] Confirm each quotation is real, correctly spelled/transliterated/
  translated, and add a source citation.
- [ ] Review the fallback **reply prose** (`templates[].text`, `fallback.text`)
  for doctrinal soundness.

---

## 3. 🔴 / 🔌 Kundli (Jain Jyotiṣ)

**Files:** `app/kundli.tsx` · `src/data/mockUser.ts`

- [ ] 🔌 The North-Indian diamond chart is **static/illustrative** — house
  numbers are placed decoratively, nothing is computed from birth data.
  Needs a chosen Jain-jyotiṣ computation source. (`app/kundli.tsx` has the
  `TODO (integration)` and an on-screen "illustrative chart" disclaimer.)
- [ ] 🔴 `todayGuidance` (`mockUser.ts`) — the status ("Favorable"), the
  note, and especially the **remedy** ("Recite the Navkar Mantra 27 times at
  sunrise, facing east") are invented. Prescribing rituals/remedies should
  be reviewed for appropriateness and accuracy, or sourced.
- [ ] 🟡 `kundliLifeThemes` (Spiritual Growth: Strong, etc.) — sample values.

---

## 4. 🔌 Jain Calendar — dates

**Files:** `src/data/mockUser.ts` (`calendarEvents`) · `app/calendar.tsx`

- [ ] Static seed list of four events (Paryushan, Mahavir Jayanti, Ayambil
  Oli, Das Lakshan) with **no actual dates**. Needs an authoritative
  Tithi-based Jain calendar data feed. `date?` field is defined but unused.
- [ ] Event descriptions are from PLAN.md — confirm wording.

---

## 5. 🔴 / 🟠 Wisdom Library — citations & copy

**Files:** `apps/api/src/seed/data.ts` (`wisdomThoughts`, `featuredScriptures`,
`coreBeliefs`, `corePractices`, `continueReading`, `libraryCategories`) ·
route `apps/api/src/routes/wisdom.ts`

- [ ] 🔴 **`wisdomThoughts`** — the "Thought of the Day" is now a **26-entry
  pool that rotates one-per-day** (UTC epoch-day mod pool size; a row with
  `for_date = today` pins a specific day, e.g. a festival). The entries are
  AI-drafted English renderings of authentic structures — the six core
  lines, the ten Das Lakṣaṇa virtues, eight of the twelve bhāvanā, plus a
  couple of teachings. The Sanskrit terms and framing are sound; the wording
  and the loose attributions ("Jain teaching", "Twelve Reflections",
  "Uttarādhyayana Sūtra") need a knowledgeable pass. Add verified verse
  numbers where a real citation exists. Edit the seed → `pnpm db:seed`.
- [ ] `featuredScripture.author` is the literal string `"by Umaswati"` (the
  "by " is baked into the data). Decide: store `"Umāsvāti"` and render the
  "by" in the component. Also confirm spelling/diacritics (Umāsvāti /
  Umāsvāmī).
- [ ] `coreBeliefs` (Dharmic Essence) — five belief names + one-line
  descriptions, from PLAN.md. Confirm.
- [ ] `corePractices` — named **"Samyak Darshan / Gyan / Charitra"** here;
  PLAN.md §4.5 wrote **"Samayak"**. Pick the correct transliteration. Also
  check the "Tap & Sadhana" and "Dhyana" glosses.
- [ ] `continueReading` — "Uttaradhyayana Sutra" / "Chapter 2" / "12 min
  left" is placeholder demo data (no real reading-progress system yet).
- [ ] `libraryCategories` — All / Agam / Tattva / Stories / Pravachan / Life
  Lessons: the category chips filter nothing yet.

---

## 6. 🔴 / 🟠 Sadhana — practice metadata & guided-session content

**Files:** `apps/api/src/seed/data.ts` (`sadhanaPractices`, `sadhanaGuidance`)
· player UI `apps/mobile/src/components/sadhana/{TimerSession,JapaSession}.tsx`
· route `apps/mobile/app/sadhana/[slug].tsx`

Each practice now opens a real guided session — a timer with contemplation
cue cards (Samayik / Khāyotsarga / Anupreksha), or a japa mala counter
(Chanting). Pratikramaṇa keeps its own step player.

- [ ] 🔴 **`sadhanaGuidance` cue cards** — AI-drafted guided-practice text.
  Samayik is a 5-phase equanimity sit (Settle → Karemi Bhante vow → rest in
  samatā → maitrī → conclude), weighted so the core phase gets ~40% of the
  time; Khāyotsarga a 4-phase body-release; Anupreksha cycles the twelve
  bhāvanās; Anupreksha-5 a 3-phase soul contemplation. The *structure* and
  Sanskrit terms are authentic; the wording needs a knowledgeable review.
  Per-step `weight` in `sadhana_guidance` sets the pacing. Edit
  `apps/api/src/seed/data.ts` → `pnpm db:seed`.
- [ ] 🔴 **Japa mantra** — seeded as the opening line of the Navkār Mantra
  (`णमो अरिहंताणं` / `Ṇamo Arihantāṇaṁ`). Confirm the Prākṛt spelling and
  whether the full five-line mantra should be shown.
- [ ] Practice titles, descriptions, durations (from PLAN.md) — confirm.
- [ ] Spelling: `"Khayotsarga"` vs `"Kāyotsarga"` (see §10).
- [ ] 🔴 **Hindi translations — machine-drafted, unverified.** Sādhanā content
  is now normalised for N languages (migration `20260908010000`):
  `sadhana_practices` / `sadhana_guidance` hold only the language-agnostic
  shape; text lives in `sadhana_practice_translations` and
  `sadhana_guidance_translations`, one row per (item × language).
  `apps/api/src/seed/data.ts` carries an `en` + `hi` block for **all 6
  practices and all 24 guidance cards** — every `hi` string was
  auto-translated and needs a fluent reviewer (contemplative register,
  Sanskrit/Prākṛt terms, the bhāvanā names). `GET /api/sadhana?lang=hi|en`
  resolves per request with English fallback; Hindi is the app default.
- [ ] The timer paces cue cards *evenly* across the duration; a
  practitioner-set pace (or explicit per-card timings) may be better.
- [ ] 🔴 **Per-step narration audio — user-supplied, unverified.** 48 clips in
  `apps/api/src/seed/audio/` (`<slug>-<NN>-<lang>.mp3`, one per guidance step
  per language) covering Samayik / Khāyotsarga / Anupreksha / Anupreksha-5.
  Uploaded to the private `sadhana` Storage bucket by `pnpm db:sadhana-audio`;
  mapped through `sadhana_guidance_translations.audio_path` and served as a
  signed URL by `/api/sadhana`. The recordings need a listen-through for
  accuracy, pronunciation (esp. Prākṛt/Sanskrit), and that each clip matches
  its step text in both languages. If a clip runs longer than its step's
  time slice on a short session it will be cut off when the next step starts.
- [ ] `mantra-start-stop.mp3` (opening + closing chime) is wired into
  `TimerSession` only — not `JapaSession` or the free Meditate timer.
- [ ] The opening chime + narration play only through the phone speaker/route
  chosen by `setAudioModeAsync`; behaviour with silent-mode / Bluetooth /
  backgrounding is untested.

---

## 7. 🟡 Profile & Insights — user data model

**Files:** `supabase/migrations/*_init.sql` (`profiles`, `user_stats`,
`user_consistency`, `handle_new_user`) · `apps/api/src/routes/me.ts` ·
`apps/mobile/app/(tabs)/{profile,insights}.tsx`

The old `mockUser` ("Mitra Shah", 240 min, 85% …) is **gone**. Real users
now start at zero — the `handle_new_user` signup trigger inserts a `profiles`
row (name from signup metadata / email), a zeroed `user_stats` row, seven
`user_consistency` rows at 0, and a default goal.

**Stats write path — DONE, values need review.** `record_practice_session()`
(in `..._practice_stats.sql`) now updates `user_stats`, `user_consistency`
and XP/level atomically; it fires when a Pratikramaṇa run completes and when
a Sadhana row is tapped ("Log this practice?"). Review the chosen numbers:

- [ ] **Sādhak-level ladder** — the function hard-codes
  `['Shravak','Vratdhārī','Sādhak','Tapasvī','Shraman']` with thresholds
  `[2000, 5000, 12000, 30000, ∞]`. Confirm the names, order, and whether XP
  should reset per level (it currently carries the remainder up). "Shravak"
  as the *starting* level (vs. e.g. "Jigyāsu") is inherited from the initial
  migration's default.
- [ ] **XP award formula** — `max(5, minutes + steps/2 + mantras/27 +
  (pratikraman ? 20 : 0))`. Arbitrary weights; tune once real practice
  durations are known.
- [ ] **"Ahimsa Score"** — now `% of recent days practised` (distinct days
  with a session in the last 7, over `min(7, account-age-days)`), computed in
  `recompute_user_progress()`. A real consistency metric now, but the name
  still implies more than "did you show up" — confirm the concept.
- [ ] **Consistency bars** — rebuilt from `practice_sessions` each session as
  `min(1, sessions_that_day / 3)` (3+ sessions = full bar). The `/ 3`
  divisor and the ignore-of-session-length are arbitrary; revisit whether
  minutes should weight it.
- [ ] **Timezone** — day boundaries use UTC (`created_at at time zone
  'utc'`). A late-evening practice can land on the previous day for users far
  from UTC. Pass the client's tz if this matters.
- [ ] Nothing yet **decrements or expires** stats — `meditation_minutes`,
  XP, etc. only grow. Fine for a "journey" total; note it.
- [ ] **Default `role`** — the trigger sets `"Seeker on the path of
  liberation"`. Confirm, or make it editable at onboarding.
- [ ] **Vows** — `PATCH /api/me` accepts `vows: string[]`, but there's no
  vow-picker UI yet.
- [x] **Settings rows** in `profile.tsx` — **fixed 2026-09-14** (this was
  flagged by the user as suspected hardcoded/fake dashboard data during an
  app-wide static-data audit). Reminders and Voice & Language were a
  literal `{ id, label, value: "On"/"Hindi"/... }` array baked into the
  component, disconnected from any real state. Now: **Reminders** reads/
  writes `preferences.remindersEnabled` (new key in the existing
  `user_preferences` jsonb blob — no migration needed — via
  `GET`/`PUT /api/me/preferences`), tappable to toggle, defaults to on; the
  Explore section's previously no-op "Reminders" row (`onPress={() => {}}`)
  now toggles the same preference. **Voice & Language** reads/writes the
  app's real `useLanguage()` state (already used everywhere else — Sādhanā,
  Pratikramaṇa) instead of a hardcoded "Hindi" string, tappable to toggle
  hi/en. **Theme** and **Privacy** remain static display rows, intentionally
  — Theme is genuinely fixed ("Light" is the only value; PLAN.md §2 forbids
  building dark mode unless separately requested, so there's nothing to
  wire up) and Privacy has no management screen built yet, so it no longer
  shows a chevron implying it's tappable when nothing happens. No actual
  reminder *notifications* are sent yet — this only persists the on/off
  preference; wiring real push/local notifications is separate, unbuilt
  work.
- [ ] **`continue_reading`** is a single global content row — should become
  per-user reading progress.

---

## 8. 🟠 Brand mark / logo

**Files:** `assets/images/*.png` · `assets/brand/*.svg` · `src/components/BrandMark.tsx` · `src/components/Logo.tsx` · generator `scripts/build-brand-assets.js`

- [ ] The mark (mandala + Ahimsa hand + Dharmachakra) is a **from-scratch
  vector interpretation** of the supplied reference image, not an official
  export. Compare against the real logo: petal counts, hand proportions,
  wheel spoke count, overall weight.
- [ ] Colour: linework uses `goldDeep` `#B8945A` (palette token). The
  reference gold looks slightly warmer — confirm.
- [ ] `favicon.png` crop is tight (hand + wheel only, mandala dropped for
  legibility at 16px) — confirm that's acceptable.
- [ ] If a designer provides an Illustrator/SVG export, replace the PNGs and
  update the paths in `BrandMark.tsx` + `build-brand-assets.js`.
- [ ] App icons only take effect on a native build / `expo prebuild`, not in
  Expo Go.

---

## 9. 🟠 Media assets (imagery + Meditate audio)

**Files:** `apps/mobile/app/(tabs)/index.tsx` (hero) ·
`apps/mobile/app/(tabs)/library.tsx` (scripture card) ·
`apps/api/src/seed/data.ts` (`meditationSounds`)

- [ ] **Imagery** — the Home hero and Library scripture card are gradient +
  icon placeholders. The mockups show stock temple-and-meditation
  photography. Confirm art direction, then source with clear licensing.
- [ ] **Meditate ambience audio** — the `meditation_sounds` catalogue
  (Silence, Navkār Mantra, Aum, Temple Bells, Flowing Water, Gentle Rain)
  is wired end-to-end but every `audio_url` is **null**, so the Meditate
  session currently runs as a silent timer. Add real, licensed looping
  audio (host it and set `audio_url`, or bundle it) — chant/mantra
  recordings especially need a legitimate source. Edit the seed →
  `pnpm db:seed`. An end-of-session bell would also be nice.

---

## 10. 🟠 Transliteration & diacritics — editorial decision needed

The app currently **mixes styles**, e.g.:

- "Pratikraman" (screens, PLAN) vs "Pratikramaṇa" (`pratikraman.ts`)
- "Samayik" / "Samayak" vs "Sāmāyika"
- "Khayotsarga" vs "Kāyotsarga"
- "Anupreksha", "Tirthankara", "Navkar" vs fully-marked forms

- [ ] Decide one house style — full IAST diacritics everywhere, or plain
  ASCII everywhere — and normalise all `src/data/*` and screen copy to it.

---

## 11. 🔌 Integration seams & backend follow-ups

Data now flows app → `apps/api` → Supabase Postgres. Pratikramaṇa
progress / goal, chat history, and practice stats **persist**. Still open:

- [x] ~~Ask Jainam model call~~ — now an Anthropic Messages API call in
  `apps/api/src/lib/guru.ts` (with offline fallback). Needs an eval — §2a.
- [x] ~~Practice → stats~~ — `record_practice_session()` write path; wired to
  Pratikramaṇa completion and Sadhana row taps. Numbers need review — §7.
- [ ] **Kundli** → real Jain-jyotiṣ chart computation from birth data
  (`apps/api/src/routes/kundli.ts` serves seed values).
- [ ] **Jain Calendar** → Tithi-based feed (`apps/api/src/routes/calendar.ts`).
- [ ] **Meditation / chant timer** — sessions are logged from a confirm
  dialog, not an actual guided timer/player.

## 12. 🔐 Auth & security decisions

**Files:** `supabase/config.toml` · `apps/api/src/plugins/auth.ts` ·
`supabase/migrations/*_init.sql` (RLS)

- [ ] **SMS provider** — phone OTP uses fixed local test codes
  (`[auth.sms.test_otp]`). Wire Twilio / MessageBird / etc. for staging &
  production and set the real credentials in the hosted Supabase project.
- [x] **Email confirmation** — dev/test bypass it via `POST /api/dev/sign-up`
  (service role creates a confirmed user); production uses the real
  `supabase.auth.signUp()` and the app shows a "Confirm your email" prompt.
  Keep confirmation ON in the hosted project's Auth settings for production.
  Still to do for production: the confirmation-pending screen is just an
  `Alert` → sign-in; a proper "resend link" / pending-state screen would be
  better.
- [ ] **RLS policies** — content tables are world-readable; user tables are
  `auth.uid() = user_id`. The API uses the **service-role** key (bypasses
  RLS) and filters by `request.user.id` in code — review that every
  user-data query does so.
- [x] **JWT verification** — `apps/api/src/plugins/auth.ts` verifies both the
  legacy HS256 shared secret **and** asymmetric signing keys (ES256/RS256)
  via the project's JWKS endpoint (`.../auth/v1/.well-known/jwks.json`). The
  hosted project uses ES256; `SUPABASE_JWT_SECRET` is now optional.
- [ ] **`SUPABASE_SERVICE_ROLE_KEY`** must only ever be set on the API host,
  never in `apps/mobile` or any `EXPO_PUBLIC_*` var.
- [ ] **Redirect URLs / deep-link scheme** in `config.toml`
  (`site_url = "jainam://"`) — confirm against the production scheme.

## 13. 🔴 / 🟠 Bhajans — lyrics & audio

**Files:** `assets/bhajans.json` · `assets/audio/NN.mp3` (upload source) ·
`apps/api/src/seed/bhajans.ts` · `public.bhajans` table · private `bhajans`
Storage bucket · `app/bhajans.tsx` · `app/bhajans/[number].tsx`

Lyrics are AI/OCR-transcribed from a physical songbook and **not verified**.

- [ ] **Transcription accuracy** — proof every bhajan's `lyricsLines` against
  the source book. `needsReview: true` on numbers **2, 4, 6, 8** (see each
  entry's `reviewNotes` — mostly glare / obscured text in the opening refrain).
- [ ] **Missing titles** — numbers **2 and 7** have `title: null`; the app
  currently shows the first tune line instead. Add the real titles.
- [ ] **Audio ↔ lyrics match** — confirm each `NN.mp3` is the recording of
  bhajan `N` and the take is complete / clean.
- [ ] **Line timings** — `startMs` / `endMs` are all `null`; if karaoke-style
  line highlighting is wanted later, they need to be filled in.
- [ ] **Licensing** — confirm these recordings and lyrics are cleared for
  in-app distribution.

## 14. 🔴 / 🟠 First-run onboarding + ambient Oṃ — copy & audio

**Files:** `apps/mobile/app/onboarding.tsx` · `apps/mobile/src/hooks/useOnboarding.ts`
· `apps/mobile/src/lib/ambientOm.tsx` · `apps/mobile/src/components/AmbientOmButton.tsx`
· `apps/mobile/assets/audio/om.mp3` · `apps/mobile/assets/audio/om-drone.mp3`

Onboarding is shown once per device before sign-in (flag in AsyncStorage
`jainam:onboarding-complete:v1`). Flow: 3 intro screens → "Meditate along"
(chant Oṃ ×3) → "Welcome to Jainam" → **sign-up** (fresh users have no
account; returning users go straight to sign-in).

- [ ] **Intro copy** (`INTRO` in `onboarding.tsx`) — AI-drafted pointer lines.
  Screens 1–2 frame purpose / practice; screen 3 lists five principles
  (Ahiṃsā, Anekāntavāda, Aparigraha, Satya, Saṃyama). Review tone, the
  Sanskrit glosses, and whether these are the right five to lead with.
- [ ] **Oṃ audio** (`assets/audio/om.mp3`) — a **synthesised drone**
  (136.1 Hz + overtones, 5 s, ffmpeg), not a real chant. Replace with a
  licensed recorded Oṃ recitation. The screen plays it 3× on a 5.4 s cycle;
  if the clip length changes, adjust `OM_CYCLE_MS`.
- [ ] **"Welcome to Jainam" screen** auto-advances after 2.8 s — confirm the
  timing / wording ("Your path begins now.").

### 14b. Ambient Oṃ hum (whole app)

`AmbientOmProvider` (mounted in `_layout.tsx`) loops
`assets/audio/jainam-bg.mp3` as a low background hum from the auth screen
onward. `AmbientOmButton` (floating bottom-right, hidden during onboarding)
toggles it — struck-through speaker = user-muted; the preference persists
(`jainam:ambient-om:v1`). It auto-pauses via `useSuspendAmbientOm(active)`
while another audio surface plays (`MeditationTimer` with an ambience track,
`bhajans/[number].tsx` while playing) and resumes after.

- [ ] **`jainam-bg.mp3`** — also a **synthesised** sustained tone (136.1 Hz +
  overtones, 12 s, ffmpeg, baked to ~0.4 volume, near-zero edge fades so the
  loop is close to seamless). Replace with a recorded/produced Oṃ drone;
  check the loop point for an audible click on device.
- [ ] **Default is ON** — a hum that starts the moment the app opens may be
  unexpected. Confirm the product wants opt-out (current) vs opt-in, and the
  volume level (`player.volume = 0.4` in `ambientOm.tsx`).
- [ ] **Scope of "other audio"** — currently only the meditation ambience and
  bhajan players suspend it. Japa / mantra sessions and `TimerSession` have
  no audio today, so the hum continues under them; revisit if that feels
  wrong once those get sound.

## 15. 🔴 / 🟠 Journeys — titles, descriptions & reflection prompts

**Files:** `apps/api/src/seed/journeys.ts` · route `apps/api/src/routes/journeys.ts`
· UI in `apps/mobile/app/(tabs)/journeys.tsx`, `apps/mobile/app/journeys/`

Added 2026-09-13 (PLAN.md §4.11, Phase 7 of the strategic-pivot rewrite);
extended 2026-09-16 (user request — Today's intent chips silently fell back
to the same "Stillness" suggestion for every intent that had no matching
journey theme). **Seven journeys now**, each 5 days, built by sequencing
existing guided practices (Samayik, Khāyotsarga, Anupreksha, Japa,
Pratikramaṇa) with a new reflection prompt per day: **Stillness**,
**Aparigraha**, **Preparing for Pratikraman** (2026-09-13), plus
**Forgiveness**, **Clarity**, **Gratitude**, **Strength** (2026-09-16) — the
four added specifically so every Today intent chip (§4.1 addendum) now has
a real matching journey, not just the first one in the list.

- [ ] 🔴 **Reflection prompts** — entirely AI-drafted, not sourced from a
  teacher or text. Check they're doctrinally sound and in an appropriate
  register for a devotional practice, not generic self-help phrasing.
- [ ] 🟠 **Day titles / journey descriptions** — AI-drafted editorial copy
  (e.g. "Open Hands", "The Weight of Wanting"). Confirm tone matches the
  brand voice (PLAN.md §1: "warm, unhurried, sacred — never gamified-loud").
- [ ] 🟠 **Which practice anchors which day** — the sequencing (e.g.
  Khāyotsarga → Samayik → Anupreksha → Japa → Pratikramaṇa for "Preparing
  for Pratikraman") is a reasonable-seeming narrative arc invented for this
  pass, not a traditional prescribed order. Confirm it makes sense
  pedagogically.
- [ ] 🔌 **English only** — no Hindi (`hi`) translations yet, unlike
  Sadhana/Pratikramaṇa content which are already fully bilingual
  (`sadhana_practice_translations` / `pratikraman_step_translations`
  pattern). Adding Hindi means a `journey_translations` /
  `journey_day_translations` migration mirroring that pattern — flagged as
  a follow-up, not done in Phase 7 to keep the phase's scope bounded.
- [ ] 🔌 Of the 6 launch journeys named in the original strategy review
  (Stillness, Ahimsa in Daily Life, Aparigraha, Forgiveness, Mindful
  Speech, Preparing for Paryushan), "Ahimsa in Daily Life", "Mindful
  Speech" and a real "Preparing for Paryushan" (tied to the actual
  observance) are still not written. The 2026-09-16 additions (Forgiveness,
  Clarity, Gratitude, Strength) were driven by matching Today's 5 intent
  chips exactly, not by that original 6-journey list — Forgiveness now
  covers one item from both lists; Clarity/Gratitude/Strength are a
  different taxonomy (the intent picker's) layered on top. Same AI-drafted
  caveat as above applies to all four.

## 16. 🔴 / 🔌 Today's Significance — AI-computed occasion + "Living Today" guidance

**Files:** `apps/api/src/lib/jainCalendar.ts` (`getJainCalendarSignificance`)
· `apps/api/src/seed/data.ts` (`dailyGuidance`) · route
`apps/api/src/routes/calendar.ts` (`GET /calendar/today`) · UI in
`apps/mobile/app/(tabs)/index.tsx`

Added 2026-09-14 (user request: Today should show "importance of today as
per Jain calendar... if it's not a special day, [tell users] how they can
live today to find their inner peace"); the occasion side became
AI-computed on 2026-09-15 (user request: "use the ai chatbot APIs that we
have defined to fetch the jain calendar" instead of leaving it wired-but-
empty on `calendar_events`); made tappable 2026-09-16 (user request — the
card should link to a real practice when the guidance suggests one, same
as Ask Jainam's suggested-practice tiles). The whole card is now wrapped
in a `Pressable` when there's a real destination: an occasion → Jain
Calendar (`/calendar`); a guidance tip with a `practiceRef` (new
`daily_guidance.practice_ref` column, migration `20260916020000`, same
`SuggestedPracticeRef` enum Ask Jainam uses) → that practice's screen. A
tip with no fitting practice stays a plain, non-interactive card — no
forced/fake chevron, same "only show interactivity when there's a real
destination" rule used for Profile's settings rows. Only 4 of the 10
hand-seeded tips have a `practiceRef` (the rest genuinely don't map to a
single practice — e.g. "Eat With Awareness," "See Another's Truth");
`getJainCalendarSignificance()`'s prompt now also lets the AI set one,
with the same "omit rather than force a weak match" instruction. Current
resolution order per request, see the route's own comment for the full
chain: a curated `calendar_events` row →
a `daily_guidance` row already pinned to today → **ask the same LLM
providers Ask Jainam uses** (`getJainCalendarSignificance`, its own
provider-fallback chain mirroring `guru.ts`'s, reusing the exported
client/chain/timeout helpers) → the existing rotating `daily_guidance` pool
as the final fallback.

- [ ] 🔴 **The AI-computed occasion claim is the highest-risk item in this
  whole file.** Precise Jain festival dates follow a lunisolar calendar
  that shifts every Gregorian year — this is exactly the kind of
  calculation an LLM is prone to getting confidently wrong (hallucinating
  a plausible-sounding but incorrect date), and a wrong "today is
  Paryushan" claim is far more damaging than a missed one. The system
  prompt (`SYSTEM_PROMPT` in `jainCalendar.ts`) explicitly instructs the
  model to bias hard toward `isSpecialDay: false` when not genuinely
  confident, but — same caveat as everywhere else in this file — that's
  prompt-only, nothing code-enforces it. **Do not treat an AI-reported
  occasion as authoritative without spot-checking it against a real
  panchang before this ships.** An AI-detected occasion is deliberately
  **not** cached into `calendar_events` (so a bad guess can't contaminate
  the curated Jain Calendar screen, §4.9) — it's recomputed on each
  request that reaches this branch, so a bad answer self-corrects on the
  next call rather than persisting.
- [ ] 🔴 **AI-generated "Living Today" guidance is cached for the rest of
  the day** (upserted into `daily_guidance` with `for_date = today`) the
  first time any user's request reaches that branch — meaning one
  unreviewed AI answer becomes what *every* user sees for the rest of that
  day. Lower risk than the occasion claim (practical/generic advice, not a
  factual date claim) but still unreviewed generated content reaching
  users automatically, with no human in the loop before it's cached.
- [ ] 🔴 **Hand-seeded `dailyGuidance` pool (10 entries)** — still the
  final fallback when every provider fails/is unconfigured. AI-drafted,
  not sourced from a teacher or text (same caveat as the Journeys
  reflection prompts, REVIEW.md §15).
- [ ] 🔌 A curated `calendar_events` row still wins over everything if one
  is ever added with a real `event_date` — nothing here blocks resolving
  §4/§9 item 4 (a real Tithi-based source) the "proper" way later; this AI
  path is a stopgap, not a replacement for that.
- [ ] English only, no Hindi — same gap as Journeys (§15).
- [ ] No rate limiting on this endpoint specifically — it's unauthenticated
  (`GET /calendar/today` has no `preHandler: app.authenticate`), so an
  abusive caller could force repeated LLM calls before the per-day cache
  kicks in. Same general gap as Ask Jainam (REVIEW.md §2a).

## 17. 🔴 Jain Sthanak Locator — placeholder location data

**Files:** `apps/api/src/seed/sthanaks.ts` · route
`apps/api/src/routes/sthanaks.ts` · UI in
`apps/mobile/app/sthanak-locator.tsx`

Added 2026-09-17, user-requested. Before building, the user was explicitly
asked (not silently decided) two questions: which map provider, and where
the location data comes from — see PLAN.md §4.13 for the full reasoning.
They chose the free OpenStreetMap/Leaflet map (no API key) and a small
placeholder dataset, explicitly flagged rather than presented as real.

- [ ] 🔴 **All 6 seeded entries are unverified.** Names are of real Jain
  community organizations the model has some general awareness of
  (Jain Center of Northern California, Jain Center of America, Jain
  Society of Metropolitan Chicago, Jain Center of Southern California,
  Siddhachalam, Jain Society of Houston) — but nothing about them has been
  confirmed against a live source: not current existence, not exact name
  spelling, not which Jain tradition(s) each actually serves
  (Sthānakvāsī vs. Mūrtipūjak — many US "Jain Centers" house both a
  derasar and a Sthānak/upashray under one roof; this distinction is not
  tracked per row at all). **Coordinates are city-center approximations,
  not real addresses** — deliberately, to avoid presenting false precision
  for a physical place someone might actually try to visit. Every row's
  `note` field carries an "unverified" flag surfaced in the app itself
  (not just here), and the locator screen has its own always-visible
  disclaimer banner.
- [ ] 🔌 Only 6 entries, all US-based — nowhere near comprehensive. This is
  explicitly a placeholder set, not an attempt at real coverage; needs a
  real, ideally community-sourced dataset (the user could supply one, or
  point to an existing directory to seed from) before this is genuinely
  useful.
- [ ] 🔌 "Nearby" sorting is a straight haversine distance calculation
  against a static 6-row table — fine at this scale, would need real
  indexing (PostGIS or similar) if the dataset grows meaningfully.
- [ ] No moderation/reporting path if a listed location turns out to be
  wrong, closed, or renamed — worth having before this is public-facing,
  given it's real-world navigation data.
