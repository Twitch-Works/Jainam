# PLAN.md — Jainam Build Plan

This is the single source of truth for what to build. `AGENTS.md` and
`CLAUDE.md` cover *how* to build it (stack, conventions, workflow); this
file covers *what* to build, screen by screen, with exact content pulled
from the approved mockups. Do not invent scope beyond what's written here
without flagging it back to the user first — see "Assumptions & open
questions" at the end.

---

## 1. Product overview

- **Name:** Jainam
- **Tagline:** "Live with Ahimsa. Awaken the Soul."
- **Description:** "A holistic spiritual companion to practice, learn and
  live the eternal wisdom of Jainism."
- **Positioning:** Shree Mandir (devotional/ritual tooling) + Headspace
  (guided mindfulness practice), rebuilt specifically for Jain philosophy
  and daily practice.
- **Platform:** Expo (React Native) mobile app, iOS + Android + web via
  react-native-web. Portrait only.
- **Tone:** Pure · Peaceful · Mindful · Minimal. Warm, unhurried, sacred —
  never gamified-loud, never cluttered.

## 1a. Strategic repositioning (added 2026-09-13)

**Source:** two external product-strategy reviews commissioned by the user
(`jainam-app-strategy.pdf` and `Jainam_Product_Experience_Monetization_Blueprint.pdf`,
not checked into the repo) reached the same core diagnosis independently.
Their substance is folded into this plan below; this subsection is the
executive summary, §3/§4/§5/§6 carry the concrete spec changes.

**Diagnosis:** the shipped app (Phases 0–5.6) is a well-built **checklist
app wearing a spiritual skin** — Home is a static tile menu (tap a tile →
do it → return to Home), structurally identical to a generic habit
tracker. Nothing about the flow is *responsive to who the user is, what
day it is on the Jain calendar, or where they are on a real spiritual
path* — which is exactly what a $9.99/month subscription needs to justify
itself against free alternatives (a PDF of scripture, a YouTube pravachan).

**New positioning:** *Jainam is a private, beautifully guided space for
practising Jain wisdom in everyday life — through rituals, reflection,
philosophy, sound, and small moments of inner transformation.* Not a
digital puja book, not a generic meditation-app skin, not a religious
content archive.

- **Category:** premium Jain spiritual companion for modern daily life.
- **Primary promise:** open Jainam whenever you need clarity, stillness,
  forgiveness, perspective, or connection with Jain wisdom.
- **Core loop:** Arrive → receive a personally relevant moment → practise
  → reflect → see progress → return tomorrow.
- **Commercial model:** freemium subscription is the core, predictable
  revenue engine; dana (donation) is a secondary, values-aligned layer on
  top — never the primary engine (see §4.12).
- **Initial market (US iOS launch):** three segments, prioritized in this
  order — (1) **diaspora young professionals** (~25–45, digitally fluent,
  high willingness to pay, the initial beachhead), (2) **Jain parents and
  families** (family-mode hook, medium–high willingness to pay, but
  deferred — see Phase 12), (3) **spiritually curious non-monastics**
  (needs strong onboarding/translation of concepts, medium willingness to
  pay).

**What changes structurally (detailed in §3/§4/§6 below):**
1. Static Home → a calendar-aware, journey-aware **"Today" screen** that
   computes one primary recommendation instead of presenting four equal
   tiles (§4.1, Phase 7).
2. Standalone practice tiles → **named multi-day Journeys** with a daily
   reflection prompt, replacing "Sadhana" as the organizing principle
   (§4.11, Phase 7). Individual practices (Meditate, Chant, Pratikraman)
   stay reachable standalone for users who just want the ritual.
3. Ask Jainam Q&A box → a **companion with persistent memory** — proactive
   check-ins, continuity across sessions, explicit AI guardrails against
   inventing scripture (§4.2 companion-mode addendum, Phase 8).
4. Generic XP/Sadhak-Level bar → progress grounded in **actual Jain
   concepts** (a simplified Gunasthana ladder), reflections surfaced as a
   private journal (§4.7 addendum, Phase 9).
5. No monetization → **subscription-first freemium**, paywall shown only
   after the user completes one genuinely valuable free experience, never
   on first open (§4.12, Phase 10).

**Open synthesis decisions flagged for confirmation** — the two source
strategy docs proposed slightly different tab structures and pricing;
where they disagreed, the smallest-deviation-from-current-IA option was
picked so Phase 7 doesn't also require a full nav rebuild. See §9 items 6–9
for exactly what was decided and what still needs the user's sign-off.

## 2. Design system (exact values — do not approximate)

### 2.1 Color palette

| Token | Hex | Usage |
|---|---|---|
| `cream` | `#F7F2E7` | App background |
| `goldLight` | `#EAD781` | Gradient starts, light accents |
| `gold` | `#D4AF7A` | Primary gold, mid-gradient |
| `goldDeep` | `#B8945A` | Buttons, progress fills, active states, primary icon color |
| `brown` | `#6F5535` | Secondary text, borders (as tint) |
| `ink` | `#2C2C0A` | Primary text, near-black |

Derived/utility tones (build these, don't invent new named colors beyond
this set without updating this table):
- `white` `#FFFFFF`, `surface` `#FFFFFF` (card backgrounds)
- `surfaceMuted` `#FBF8F1` (subtle inset backgrounds, e.g. icon chips)
- `border` `rgba(111,85,53,0.14)`, `borderStrong` `rgba(111,85,53,0.28)`
- `textPrimary` = `ink`, `textSecondary` = `brown`, `textMuted` `#9C8B6F`
- `success` `#6E8B5C` (favorable Kundli status), `warning` `#C08A3E`

### 2.2 Typography

- **Display font:** Playfair Display — elegant, timeless, refined. Used for
  all headings, the wordmark, and screen titles.
- **Body font:** Inter — clean, readable, calm. Used for all body copy,
  labels, buttons, and UI chrome.
- Load both via `@expo-google-fonts/playfair-display` and
  `@expo-google-fonts/inter`, gated behind the splash screen (don't render
  the app until both are loaded).
- Suggested type scale (adjust proportionally, keep the display/body split
  exactly as specified):
  - Display XL 34/40, Display LG 28/34, Display MD 22/28, Display SM 18/24
    (all Playfair, semibold–bold)
  - Body LG 16/23, Body MD 14/20, Body SM 12/17 (Inter regular)
  - Label MD 14/18, Label SM 12/16 (Inter medium)
  - Caption 11/14, letter-spacing 0.4 (Inter medium, uppercase in usage)

### 2.3 Spacing & shape

- Spacing scale (px): 4, 8, 12, 16, 20, 24, 32, 48.
- Radius scale: sm 8, md 12, lg 16, xl 24, pill 999.
- Cards: 1px hairline border (`border` token) over heavy shadows. Shadows,
  when used, are soft (low opacity, large blur) — never harsh drop shadows.
- Generous whitespace throughout; gold is an accent color (buttons,
  progress, active states, icons) — it should never fill large background
  areas.

### 2.4 Iconography

- Thin-line icons (~1.6px stroke), gold (`goldDeep` default color),
  matching the logo's line-art style. Build a custom SVG icon set — do not
  substitute a generic icon font as the primary icon language (a generic
  icon font is acceptable only as a rare fallback for one-off utility
  icons with no brand equivalent).
- Required icon set at minimum: Ahimsa hand + Dharmachakra (the brand
  mark), Lotus, Meditate (seated figure), Book, Kundli (diamond/chart
  glyph), Flame, Chant (mala/beads), Insights (bar chart), Profile, Home,
  Calendar, Bell (reminders), chevron-right, send (chat).

### 2.5 Logo usage

The brand lockup (provided as a reference image) has these independent,
reusable pieces — treat them as modular, not a single flattened image:
1. **Mark:** Ahimsa hand with the Dharmachakra (wheel) inside, framed by an
   ornate mandala/lotus border, in gold line art.
2. **Wordmark:** "JAINAM" — Playfair Display, bold, `ink`/`brown` color.
3. **Tagline:** "Live with Ahimsa. Awaken the Soul." — Playfair Display,
   smaller, italic optional.
4. **Description:** the one-line positioning statement (2.1 above) — Inter.
5. **Background:** `cream`.

Use the mark alone for nav bars, tab icons, and app icon. Use the full
lockup (mark + wordmark + tagline) on splash/onboarding only.

---

## 3. Information architecture

**Current, shipped (Phases 0–5.6):** Home · Sadhana · Library · Insights ·
Profile.

**Planned, intention-first (Phase 7+, added 2026-09-13):** the two source
strategy docs each proposed a revised nav — doc A: Today · Journeys · Ask
Jain · Library · Insights ("My Path") · Profile (6 items); doc B: Today ·
Practise · Explore · Journey · You (5 items, AI folded into Today rather
than its own tab). **Synthesis decision** (flagged in §9 item 6 for
confirmation): keep a **5-tab bar** — renaming rather than adding a tab
keeps Phase 7 a rename+reorg instead of a full nav rebuild, and Ask
Jainam already works well as a pushed companion screen with a persistent
entry point (it doesn't need its own tab slot to be prominent):

**Bottom tab bar (5 tabs, Phase 7):** Today (renamed from Home) ·
Journeys (renamed/reorganized from Sadhana — §4.11) · Library · My Path
(renamed from Insights — §4.7 addendum) · Profile

**Pushed/stacked screens (not in the tab bar):**
- Ask Jainam (from Today's hero/persistent entry point — elevated
  prominence per Phase 8, not just a quick-action tile)
- Daily Pratikraman (from Today, or from the Journeys list)
- Kundli / Jain Jyotish (from Profile "Explore" or its own entry point)
- Jain Calendar (from Profile "Explore" or Today)

Every screen shares the same shell: cream background, safe-area padding,
consistent header pattern (Playfair Display title + Inter subtitle, back
chevron on pushed screens). This shell and the underlying tokens (§2)
don't change — the pivot is behavioral/structural, not a visual-language
reset per both source docs ("preserve the calm, add life").

---

## 4. Screen-by-screen specification

For each screen: **Purpose**, **Layout (top to bottom)**, **Exact copy**
(use verbatim where given), **Interactions**, **Data needed**.

### 4.0 First-run onboarding (added 2026-09-07)

**Purpose:** Orient a brand-new user to what Jainam is for and align them
with core Jain principles before they hit sign-in. Shown **once per device**
— completion is stored in AsyncStorage (`jainam:onboarding-complete:v1`), and
`RootNavigator` routes an unauthenticated, first-run user to `/onboarding`.

**Single screen (`app/onboarding.tsx`), 5 internal steps:**
1–3. **Intro pages** — a `BrandMark`, a short title, and terse pointer lines
   (statements, not sentences; no feature talk). Screens 1–2 cover purpose /
   what the user will do; screen 3 lists five principles (Ahiṃsā,
   Anekāntavāda, Aparigraha, Satya, Saṃyama). `Next` button + progress dots;
   `Skip` (top-right) ends onboarding early.
4. **"Meditate along to get started"** — `Begin` starts a chant: a pulsing
   ॐ with `Oṃ · n of 3`, playing `assets/audio/om.mp3` on a 5.4 s cycle,
   three times, then auto-advances.
5. **"Welcome to Jainam"** — auto-advances after ~2.8 s. Fresh users land on
   **`/(auth)/sign-up`** ("Begin your practice"); returning users never reach
   onboarding and `RootNavigator` sends them to `/(auth)/sign-in`
   ("Welcome back").

### 4.0b Ambient Oṃ hum (global, added 2026-09-07)

From the auth screen onward, `AmbientOmProvider` (in `app/_layout.tsx`) loops
a low Oṃ drone (`assets/audio/jainam-bg.mp3`) as continuous background under
the whole app. A floating speaker button (`AmbientOmButton`, bottom-right,
above the tab bar; hidden during onboarding) mutes/unmutes it — struck-through
= muted, preference persisted (`jainam:ambient-om:v1`). It auto-pauses
whenever another audio surface is playing (meditation ambience, a bhajan) via
`useSuspendAmbientOm(active)`, and resumes afterwards.

Onboarding copy + both (synthesised) Oṃ tones are flagged in REVIEW.md §14.

**Exception (2026-09-15):** on Ask Jainam specifically, bottom-right sits
directly over the message input's send button, so `AmbientOmButton` (and
`LanguageButton`, §4.0c) move to the **top-right** there instead, same
relative stacking order — both components check `useSegments()[0] ===
"ask-jainam"` for the exception. Every other screen keeps the bottom-right
placement described above.

### 4.0c Content language toggle (global, added 2026-09-07)

`LanguageProvider` (`src/lib/language.tsx`) holds the active content language
for mantras and Pratikramaṇa — **Hindi by default** (`jainam:language:v1`). A
second floating button (`LanguageButton`, stacked just above the Oṃ button,
shows `हिं` / `EN`) toggles it. Effect:
- **Japa mantra card** — Devanāgarī leads in Hindi, the English gloss leads in
  English (`mantraLines(block, lang)` — client-side, using the existing
  `SanskritBlock` fields).
- **Sādhanā** — `GET /api/sadhana?lang=hi|en` resolves practice titles /
  descriptions / durations and every guided-session cue card server-side (same
  normalised `*_translations` pattern, migration `20260908010000`). `useSadhana`
  keys on `lang`. All 6 practices + 24 cards have `en` + `hi`; Hindi
  machine-drafted, REVIEW.md §6.
- **Pratikramaṇa step player** — the API resolves the language server-side:
  `GET /api/pratikraman/steps?…&lang=hi|en` joins
  `pratikraman_step_translations` and returns one already-localised step
  (`{ id, phase, title, instruction, recitation }`), falling back to English
  per-step when a language row is missing. The client just renders the
  strings; the "Recite" label becomes "पाठ करें". React-query keys on `lang`,
  so switching refetches. All 60 steps have `en` + `hi` rows — the Hindi is
  machine-drafted, REVIEW.md §1.

**Schema (scalable i18n):** `pratikraman_steps` is language-agnostic
(`id, length, step_no, phase, sort_order`); all text lives in
`pratikraman_step_translations (step_id, lang, title, instruction,
recitation)`, PK `(step_id, lang)`. A new language = insert rows, no
migration. Migration `20260908000000`; `pnpm db:seed` fills both tables from
`apps/api/src/seed/pratikraman-steps.ts` (now `{ id, phase, en:{…}, hi:{…} }`
per step).

### 4.1 Home

**Purpose:** Calming entry point; return-to-center moment + fast access to
the day's practice.

**Layout:**
1. Greeting line: "Pranam 🙏"
2. Headline (Display XL): "Return to your center"
3. Subheadline: "A moment of stillness can transform your entire day."
4. Hero visual: full-width rounded (24px) gold-gradient panel with a
   meditating silhouette (placeholder: gradient + centered meditate icon
   until real photography is available — see mockup's temple/lake/sunset
   scene for the target art direction)
5. "Thought of the Day" card:
   - Label: "THOUGHT OF THE DAY" (caption style, gold)
   - Sanskrit transliteration: "Parasparopagraho Jivanam"
   - Translation: "Souls render service to one another."
   - Source: "— Tattvartha Sutra 5.21"
   - **Dynamic (2026-09-03):** `GET /api/wisdom/thought` rotates through a
     ~26-entry pool one-per-day (UTC epoch-day mod pool size); a
     `wisdom_thoughts.for_date` row pins a specific calendar day. Pool text
     is AI-drafted — REVIEW.md §5.
6. Quick actions row (4 circular icon tiles): **Meditate**, **Pratikraman**,
   **Ask Jainam**, **Chant**
7. "Suggested Practice" section header (with "View All" → Sadhana tab) +
   one `PracticeListItem`, e.g. "5 min Anupreksha — Contemplate the nature
   of the soul."

**Interactions:** Meditate/Pratikraman → Daily Pratikraman. Ask Jainam →
Ask Jainam chat. Chant → Sadhana tab. Suggested practice row → Sadhana tab
(or a practice detail/player when built).

**Updated (2026-09-03):** the four tiles now route distinctly — **Meditate →
`/meditate`** (a dedicated free-form session: duration picker + selectable
background ambience, `app/meditate.tsx`), **Pratikraman → `/pratikraman`**,
**Ask Jainam → `/ask-jainam`**, **Chant → `/sadhana/japa`**. Suggested
practice deep-links to `/sadhana/<slug>`.

**Meditate session (`app/meditate.tsx` + `MeditationTimer`):** pick a
duration (5/10/15/20/30 min) and an ambience from `GET /api/meditate/sounds`
(Silence, Navkār Mantra, Aum, Temple Bells, Flowing Water, Gentle Rain) →
countdown ring with the loop playing in the background (`expo-audio`,
`UIBackgroundModes: audio`, screen kept awake), Pause / Resume / End. On
completion logs a `meditation` session (§4.7). **Audio files are not yet
sourced — every track's URL is null, so it currently runs as a silent
timer** (REVIEW.md §9).

**Planned (Phase 7, added 2026-09-13): "Today" redesign.** The layout
above (4 equal quick-action tiles, one static suggested practice) is the
exact pattern both strategy reviews flagged as the core structural
weakness — it reads as a dashboard, not a daily invitation. Replace it
with a screen that computes **one primary recommendation per day**:

1. Greeting + date (keep "Pranam 🙏" tone) + the ambient Oṃ / language
   buttons stay as-is (§4.0b/4.0c).
2. **Intent picker** (new): 4–5 quiet one-word choices — Stillness,
   Forgiveness, Clarity, Gratitude, Strength — tapping one biases that
   day's recommendation and Ask Jainam's opening prompt. **As of
   2026-09-16, each of the 5 intents has a real matching Journey (theme ==
   intent, exact match)**, so the suggested-journey card actually changes
   per intent instead of always falling back to the first journey — see
   §4.11's launch-journey list.
3. **Adaptive hero card** (replaces the static gold-gradient hero),
   priority order:
   a. A Jain-calendar observance today (Paryushan, Ekādashī, a
      fasting-significant tithi) — leads with that, not a generic
      practice. **Blocked on §9 item 4** (no real Tithi data source yet)
      — until resolved, this tier of the priority list is unreachable and
      the hero falls through to (b)/(c).
   b. The next unfinished day in the user's **active Journey** (§4.11) —
      "Continue: Day 4 of 7 — Aparigraha."
   c. Fallback: today's "Thought of the Day" (existing §4.1 item 5,
      unchanged) + a suggested Journey to start.
4. **Ask Jainam entry point**: promoted out of the quick-actions row into
   its own card on Today — "Your daily companion" with a one-line
   proactive prompt when one exists (Phase 8), otherwise "Ask anything."
5. **"More ways to connect"** — the current 4-tile quick-actions row
   (Meditate/Pratikraman/Ask Jainam/Chant) moves here, below the fold,
   demoted from primary to secondary. Existing routes/mechanics (§4.1
   above) don't change, only their position and visual weight.
6. Seasonal/editorial module (new): a curated card for an upcoming
   festival or the currently-active flagship Journey's theme.

This does **not** replace or invalidate the shipped Home screen above —
it's the Phase 7 target. Implement additively: the existing routes
(`/meditate`, `/pratikraman`, `/ask-jainam`, `/sadhana/japa`) and their
mechanics are reused, not rebuilt.

**Extended (2026-09-14, user request): journey insight + a calendar
significance card.** The user asked for Today to give real insight into
"their Jain journey — what they've done, what's next, how they can move
toward the path of Jainism," plus a section on today's Jain-calendar
significance (an auspicious-day notice, or guidance for an ordinary day).
Built:

- **Hero enrichment**: the active-Journey hero (item 3b above) now shows
  the day's actual content — "Aparigraha, Day 3 of 7" as the heading, the
  day's own title (e.g. "Letting a Small Thing Go") as the subtitle, and a
  "Begin, {duration}" button using the day's underlying practice's real
  duration — not just a bare day count.
- **Streak badge**: next to the greeting (which now uses the user's real
  name via `useMe()` — "Pranam, {name}"), a flame badge shows the count of
  the last 7 days with any logged practice (from `useInsights()`
  consistency data). Labelled/announced as "N practice days this week," not
  a precise contiguous-day streak, since the underlying data is a 7-day
  weekday array, not actual dates — overclaiming streak precision from
  that shape would be dishonest.
- **"Your Path" card** (new): Sadhak level + XP progress bar (same data
  Profile already shows) plus three compact lifetime stats (meditation
  minutes, Pratikramaṇa sessions, mantras chanted), tapping through to
  Insights. This is the "what you've done" half of the request.
- **"Today's Significance" card** (new): a real Jain-calendar occasion for
  today if a curated `calendar_events.event_date` matches (still unused —
  §9 item 4 remains unresolved); **else, updated 2026-09-15**, the same
  LLM providers Ask Jainam uses are asked directly whether today is a known
  Jain observance, via `getJainCalendarSignificance()`
  (`apps/api/src/lib/jainCalendar.ts`) — a deliberate stopgap for §9 item 4
  rather than a real Tithi engine, reusing the AI infrastructure already
  built for Phase 8 per user request. A detected festival is returned as-is
  (not cached, so a bad guess self-corrects next request — see REVIEW.md
  §16 on why this is the single highest hallucination-risk item in the
  app); a "living today" guidance answer is cached into `daily_guidance`
  for the rest of that day. If every provider fails, falls back to the
  hand-seeded rotating `daily_guidance` pool so the card never shows
  empty. `GET /api/calendar/today?date=` takes the seeker's **local**
  calendar date (device timezone) so "today" matches their actual day, not
  server UTC. **Tappable, updated 2026-09-16:** an occasion links to Jain
  Calendar (§4.9); a guidance tip carrying a `practiceRef` (same
  `SuggestedPracticeRef` set Ask Jainam's suggestions use — §4.2) links to
  that practice's guided session. A tip with no fitting practice stays
  non-interactive rather than a dead chevron — see REVIEW.md §16.
- The reference design the user shared used a dark navy card style;
  **kept the existing light cream/gold palette instead** — PLAN.md §2/§4.8
  explicitly locks the app to light-only unless dark mode is separately
  requested, so only the layout/information-hierarchy ideas (prominent
  practice-of-the-day card, streak badge, condensed progress section) were
  adopted, not the color scheme. Flagged, not silently decided either way.

**Reordered (2026-09-15, user request, after seeing the built screen):**
"Your Path" moves to the top of the content, above the practice-of-the-day
hero, and takes the same three-stop gold gradient background the hero
uses (`colors.goldLight → gold → goldDeep`) instead of a plain white card
— text/progress-bar colors inside it switch to cream/ink for contrast
against that background, matching the hero's own convention. The
practice-of-the-day hero stays gold too, directly beneath it; order is
now Your Path → Today's practice → Today's Significance → Thought of the
Day → (suggested Journey / Ask Jainam companion / quick actions / ...).

### 4.2 Ask Jainam (AI guru chatbot)

**Purpose:** Conversational spiritual guidance grounded in Jain scripture,
in the voice of a wise, warm guru — not a generic assistant.

**Layout:**
1. Header: "Ask Jainam" / "Your inner dialogue, guided by Jain wisdom."
2. Scrollable message list:
   - User messages: right-aligned solid `goldDeep` bubble, cream text.
   - Guru messages: left-aligned card (`surfaceMuted` background) that can
     include an optional Sanskrit block (Devanagari line, transliteration,
     translation, separated by a divider from the guru's plain-language
     reply) and an optional "Suggested Practice" footer (icon + title +
     one-line description). When the suggestion maps to a guided practice
     (`suggestedPractice.practice` = `samayik` | `khayotsarga` | `anupreksha`
     | `japa` | `meditate` | `pratikraman`) the footer is a **tappable tile**
     (gold border, "Begin in the app" + chevron) that deep-links to that
     screen — `/sadhana/<ref>`, or `/meditate` / `/pratikraman`. The model
     picks the ref via structured output; a server-side keyword resolver
     fills it in when the model leaves it blank.
     - The guru may instead suggest a **bhajan** — `suggestedPractice.bhajan`
       is a number from the app's catalogue (injected into the system prompt
       so it can only cite real ones; the server re-validates and overwrites
       the tile title with the catalogue name). The tile then reads
       "Suggested Bhajan" / "Listen in the app" and opens `/bhajans/<number>`.
       A bhajan and a practice are mutually exclusive per reply.
     - Persisted columns on `chat_messages` / `ask_jainam_seed_messages`:
       `suggested_practice` (migration `20260903050000`), `suggested_bhajan`
       (`20260903070000`).
3. Input row: multiline text input ("Ask anything...") + circular send
   button (gold).

**History paging.** The message list is an **inverted `FlatList`** — opens
pinned to the newest message, no scroll-to-bottom needed. `GET
/api/ask-jainam/messages` is paged newest-first: `?limit=` (default 10) plus
`?before=<cursor>` (a prior page's `nextCursor` = oldest row's `created_at`);
response is `{ messages, hasMore, nextCursor }`. The app uses
`useInfiniteQuery` and calls `fetchNextPage()` on `onEndReached` (scroll-up in
an inverted list) to pull older pages. A brand-new user still gets the seed
exchange as page 1 (`hasMore: false`).

**Seed/example exchange (use as the initial conversation and/or a design
reference for tone):**
> User: "I feel restless and anxious. How can I find peace?"
> Guru — Sanskrit: "समता सर्वत्र भूयात्" — "Samata sarvatra bhuyat" —
> "Let equanimity prevail everywhere." Then: "Restlessness arises from
> attachment and expectation. Observe your thoughts without judgment.
> Bring your attention back to the present moment. Practice samyak dhyan
> (right meditation)." Suggested practice: "5 min Anupreksha — Contemplate
> the nature of the soul."

**AI integration — DONE (2026-09-02; multi-provider fallback chain
2026-09-03).** `apps/api/src/lib/guru.ts` calls a server-side LLM through a
resilient chain: the primary `LLM_PROVIDER` (`anthropic` | `openai` |
`gemini`, default `anthropic`) is tried first, and on any error/timeout
(30 s each) it automatically falls through to every other provider that has an
API key configured, then to the offline keyword engine — so Ask Jainam always
returns an answer. Providers: Anthropic Messages API (`ANTHROPIC_MODEL`,
default `claude-opus-5`), OpenAI Chat Completions (`OPENAI_MODEL`, default
`gpt-4o-mini`, optional `OPENAI_BASE_URL` gateway), Google Gemini
(`GEMINI_MODEL`, default `gemini-3.6-flash`). All share one system prompt
(answers grounded strictly in Jain scripture — Āgam, Tattvārtha Sūtra,
Uttarādhyayana … — in a warm, concise guru voice) and one structured-output
contract, so the reply always keeps the `{ text, sanskrit?, suggestedPractice? }`
shape and `getGuruReply()` stays the only seam. Needs a quality eval —
REVIEW.md §2a.

**Planned (Phase 8, added 2026-09-13): companion mode.** Both strategy
reviews independently flagged the same gap — Ask Jainam currently resets
each session; it should read as a companion the user returns to, not a
search bar:

- **Persistent memory across sessions.** Summarize (not raw-store) the
  user's stated vows, recurring struggles, and question themes into a
  per-user memory record the system prompt is given each turn, so answers
  compound instead of resetting. New data: a `guru_memory` table/column
  (one evolving summary per user, updated after each exchange) —
  implementation detail TBD at build time, not specified here.
- **Proactive daily check-in.** Once a day, if the user hasn't opened Ask
  Jainam, surface a one-line prompt on Today (§4.1) referencing something
  concrete — a skipped practice, an unfinished Journey day, a theme from
  a past reflection (e.g. "You skipped Samayik yesterday — want to talk
  about what got in the way?"). Needs a server-side job/cron; not a
  client-only feature.
- **Contextual scripture, not just Q&A.** When relevant, the reply should
  connect scripture to something the user mentioned that day (their
  chosen Journey theme, a logged reflection) rather than only answering
  isolated doctrine questions.
- **AI guardrails (hard requirement, not a nice-to-have):** never invent
  scripture, quotations, lineages, or religious authority; don't issue
  definitive rulings where sectarian interpretations differ — prefer "one
  interpretation is…" phrasing; every doctrinal claim should be
  labelled source vs. interpretation; provide a "verify with a qualified
  Jain scholar/teacher" pathway for sensitive questions. These extend
  (don't replace) the existing `SYSTEM_PROMPT` contract in
  `apps/api/src/lib/guru.ts` and the REVIEW.md §2a eval — a quality eval
  before Phase 8 ships should explicitly test for guardrail violations,
  not just tone/doctrine.
- Existing mechanics (provider fallback chain, structured-output
  contract, inverted-list paging, suggested-practice/bhajan tiles) are
  unchanged and are the foundation companion mode builds on top of.

**Extended (2026-09-14, user request): in-chat proactive opener.** The
2026-09-13 build above covers persistent memory, a one-line check-in *card
on Today*, and guardrails, but Ask Jainam itself still only ever spoke when
spoken to — "like a manual chatbot where users just talk." Added: when a
**returning** seeker (someone with real prior chat history, not just the
seed conversation) opens Ask Jainam for the first time that UTC day, the
guru proactively opens the conversation itself — greeting them, inviting
them to share how they are/their day, and gently referencing real memory
or the last exchange when it has any — *before* they type anything.
- `getGuruOpener()` (`apps/api/src/lib/guru.ts`) reuses the exact same
  structured-output contract and provider-fallback chain as a normal reply
  (`runProviderChain()`, factored out of `getGuruReply()`), with an
  opener-specific system-prompt suffix and a single synthetic trigger turn
  instead of a real user message — recent history is folded into the
  system prompt as a rendered "most recent exchange" note rather than
  passed as chat turns, so no provider's role-alternation rules are at
  risk. Offline fallback: `getMockGuruOpener()`, a small set of generic
  template greetings (no memory access — it's not a model call).
- `POST /api/ask-jainam/opener` (auth) — persisted as a normal
  `chat_messages` row (via the same `guruReplyRow()` shape `POST /messages`
  uses) and can update `guru_memory` like any other reply. A no-op
  (`opener: null`) for a brand-new user (their seed conversation already
  serves as the opener).
  **Gating loosened 2026-09-16 (user request: "as soon as user opens it,
  it should promptly ask... it can be random but not repeated").** Dropped
  the once-per-UTC-day cap (and the `ask_jainam_openers` tracking table it
  needed — migration `20260916000000` drops it) in favor of a simple
  self-throttling rule: fire whenever it's been `OPENER_COOLDOWN_MS` (30
  min) since the thread's last message. The opener itself becomes the new
  "last message," so reopening the screen seconds later naturally sees a
  very recent last-message and stays quiet — no separate "already asked"
  state needed. `getMockGuruOpener(avoidText)` and the system prompt's
  opener instructions both now explicitly avoid repeating the immediately
  prior greeting, per the "not repeated" half of the request.
- Mobile: `useRequestAskJainamOpener()` fires once per screen visit, only
  after `useChatMessages()` has real cached history (so the response has
  something to prepend onto), and prepends a returned opener into the same
  inverted-list cache `useSendChatMessage` already uses. The existing
  `TypingBubble` ("Jainam is reflecting…") now also shows while the opener
  request is in flight, so the wait doesn't read as a broken/empty screen.
- This is separate from the Today-screen check-in card above (which stays
  a cheap, non-LLM, DB-fact-only heuristic) — the opener is a real,
  memory-aware generated message inside the conversation itself, which is
  what makes it feel like "an interactive conversation... not just an info
  pattern" per the request that prompted this. Needs the same eval
  attention as the rest of companion mode — see REVIEW.md §2a.

### 4.3 Daily Pratikraman

**Purpose:** Guided step-by-step Pratikraman ritual with progress tracking
and a user-settable intention/goal to support calm and focus.

**Layout:**
1. Header: "Daily Pratikraman" / "Cleanse. Reflect. Realign."
2. Large circular progress ring (Ahimsa hand icon centered), showing
   `completedSteps / totalSteps`, e.g. "18 / 48" with sublabel
   "Pratikraman Steps". Ring fill uses `goldDeep` over a `border`-colored
   track.
3. "Continue" primary button (gold gradient, pill).
4. Two selectable version cards, side by side: **Brief Version (12 Steps)**
   and **Complete Version (48 Steps)**. Selecting one changes the ring's
   denominator.
5. **"Your Pratikraman Goal"** section (this is a required feature, not
   optional): an editable card where the user sets/edits a personal intention
   for the practice (e.g. "Complete Pratikraman calmly, without rushing,
   every evening."), with a short supporting line explaining why: setting
   intention before starting helps keep the mind calm and steady through
   the ritual. Edit/Save toggle in the section header.

**Interactions:** Continue increments progress. Version toggle recalculates
denominator. Goal is editable inline and persists per user (local state
minimum; real persistence once storage/backend exists).

**Built beyond the original spec (user-requested, 2026-09-01):** the screen
is now a working guided player, not just a counter.
- The user first **chooses a Pratikramaṇa type** — Devasi / Rāi / Pakkhī /
  Chaumāsī / Sāṃvatsarī (Śvetāmbar Mūrtipūjak) — then a **length** (Brief 12
  / Complete 48).
- "Begin" walks step-by-step through the sequence, organised around the
  **six Āvaśyaka** (Sāmāyika, Chaturviṃśati-stava, Vandana, Pratikramaṇa,
  Kāyotsarga, Pratyākhyāna). Each step shows its āvaśyaka, the sūtra/action
  name, an instruction, and (for a few well-known ones) an opening
  recitation line. Next/Back navigate; the ring tracks furthest step
  reached; "Pause" returns to the overview keeping progress.
- Content lives in `src/data/pratikraman.ts`. **It is a scaffold flagged
  `NEEDS REVIEW`** — the exact ordering, the 12/48 split, and every
  recitation snippet must be checked against an authoritative Śvetāmbar
  Mūrtipūjak pothī before this ships as devotional content. Rāi / Pakkhī /
  Chaumāsī / Sāṃvatsarī currently reuse the Devasi walk-through (their
  extra sūtras are a content TODO). Full sūtra bodies are intentionally
  omitted to avoid publishing mis-transcribed scripture.

### 4.4 Sadhana

**Purpose:** Library of daily guided spiritual practices.

**Layout:** Header "Sadhana" / "Your daily spiritual practice", then a
vertical list of practice rows (icon, title, one-line description,
duration, chevron):

| Practice | Description | Duration |
|---|---|---|
| Samayik | Be in the present with equanimity | 10 min |
| Pratikraman | Seek forgiveness and purify | 24 min |
| Khayotsarga | Release the body, rest in the soul | 8 min |
| Anupreksha | Contemplate and reflect deeply | 12 min |
| Japa / Chanting | Chant sacred mantras | 108 times |

**Interactions:** Each row should eventually deep-link to a guided
practice player (timer + instructions + optional audio) — not required for
v1, but the row must be tappable and structured so a player can be slotted
in later without restructuring the list.

**Built (2026-09-03):** every row now opens a real guided session
(`app/sadhana/[slug].tsx`):
- Samayik / Khāyotsarga / Anupreksha → **timed player** — a countdown ring,
  play/pause/end, and contemplation cue cards paced across the duration
  (Anupreksha cycles the twelve bhāvanās). Screen kept awake. **Tapping
  "Begin" starts the timed session immediately and plays an invocation chime
  (`assets/audio/mantra-start-stop.mp3`, ~12 s) alongside it — the timer does
  not wait. The same chime plays when the timer completes, and the session is
  logged only after it finishes (~12 s).**
  **Guided narration:** each cue card has a spoken recording per language
  (`sadhana` Storage bucket, `<slug>-<NN>-<lang>.mp3`, mapped via
  `sadhana_guidance_translations.audio_path`, served as a signed URL on
  `/api/sadhana?lang=`). The first step's narration begins when the opening
  chime finishes; every later step's narration plays once as that step
  begins, then silence for contemplation until the next. The ambient Oṃ hum
  is suspended while the chime or any narration clip is sounding. Source
  files live in `apps/api/src/seed/audio/`; `pnpm db:sadhana-audio` uploads
  them, `pnpm db:seed` writes the path mapping.
- Japa / Chanting → **mala counter** — tap to count toward 108, with the
  mantra text and haptic feedback; auto-completes at the target.
- Pratikramaṇa keeps its own step player.
On completion each logs a session (§4.7 stats path). Cue-card / mantra text
is AI-drafted and unverified — REVIEW.md §6.

**Planned — voice-driven japa counting (major feature, NOT in scope yet):**
Replace/augment the manual tap in the Japa session with **audio recognition**:
the app listens through the mic and auto-increments the bead count each time
it hears the practitioner say the mantra (e.g. "Ṇamo Arihantāṇaṁ" or the full
Navkār), so the user can do mālā hands-free with eyes closed. Tap-to-count
stays as the fallback / offline mode.

Scope notes for when we build it:
- **On-device only.** Do not stream mic audio to a server — privacy-sensitive
  and must work offline. Candidates: a small on-device keyword-spotting model
  (TensorFlow Lite / ONNX Runtime Mobile / `react-native-executorch`), or a
  simpler energy/onset + template-matching detector tuned to the mantra's
  rhythm. Native module + config plugin (needs a dev client, not Expo Go).
- **Robustness:** count once per repetition (debounce, refractory period),
  tolerate speed/pitch variation and background noise, handle the mantra in
  Prākṛt/Sanskrit and common regional pronunciations; per-user calibration
  ("say the mantra 3× to tune").
- **UX:** clear mic-permission ask and a visible "listening" state; a live
  confidence indicator; manual correction (±) always available; auto-pause on
  silence; battery/thermal-aware; a toggle to fall back to tap mode.
- **Accuracy contract:** decide the acceptable miss/false-count rate and show
  the user they can trust it (or not) — never silently over/undercount a
  devotional practice.
- Same completion path: at the target (108 / chosen count) → log a `chant`
  session (§4.7).

**Planned (Phase 7, added 2026-09-13): Sadhana becomes "Journeys."** Both
strategy reviews flagged the flat practice list ("Anupreksha — 5 min —
tap to open") as a *utility*, not a *product* — the fix is multi-day
named journeys with a daily reflection, not a bigger list of standalone
sessions. This tab is renamed and restructured; see the new §4.11
"Journeys" spec below for the full detail. Individual practices (this
section, as built) don't go away — they stay reachable as an "Individual
practices" section for users who want a single a-la-carte ritual, per
both reviews' explicit recommendation to keep that on-ramp.

### 4.5 Wisdom Library

**Purpose:** Scripture, teachings, and core-belief reference material.

**Layout:**
1. Header: "Wisdom Library" / "Explore the eternal teachings"
2. Search input: "Search teachings, topics, scriptures..."
3. Horizontal category chips: **All, Agam, Tattva, Stories, Pravachan,
   Life Lessons**
4. Featured scripture card (dark gradient `brown`→`ink`, gold book icon):
   **"Tattvartha Sutra"** by **Umaswati**
5. **"Dharmic Essence"** section — the 5 core beliefs, each with title +
   one-line description:

   | Belief | Description |
   |---|---|
   | Ahimsa | Non-violence in thought, word and action |
   | Anekantavada | Multiple perspectives, unlimited truth |
   | Aparigraha | Non-possessiveness, freedom from greed |
   | Satya | Truthfulness in all dimensions |
   | Brahmacharya | Self-restraint and purity in conduct |

6. **"Continue Reading"** card: **"Uttaradhyayana Sutra"**, "Chapter 2",
   "12 min left"

**Also reference (secondary list, not necessarily its own screen v1):**
**"Core Practices"** — Samayak Darshan (Right Faith), Samayak Gyan (Right
Knowledge), Samayak Charitra (Right Conduct), Tap & Sadhana (Discipline &
Austerity), Dhyana (Meditation & Inner Awareness). Surface these as a
"Core Practices" card set somewhere in the Library (or Home) — they map to
the closing banner motif "Right Faith + Right Knowledge + Right Conduct"
used throughout the mockups.

### 4.6 Kundli (Jain Jyotish)

**Purpose:** Jain-specific astrological insight — not generic Vedic
astrology. Auspicious/inauspicious guidance and remedies through a
Jain lens.

**Layout:**
1. Header: "Kundli (Jain Jyotish)" / "Insights for self-awareness"
2. North-Indian style diamond birth-chart diagram (12 houses laid out in
   the traditional diamond/square-with-diagonals grid, numbered 1–12).
   v1 renders a static/illustrative chart; real chart computation from
   birth data is out of scope until an astrology data source is chosen
   (flag this to the user — see open questions).
3. **"Today's Guidance"** card: a status pill (e.g. "Favorable"), a
   one-line note on what the day is good for, and a **Remedy** sub-section
   with a concrete, simple suggested action (e.g. a specific mantra count
   at a specific time of day). This satisfies the "good/bad days and
   remedies" requirement from the original product brief — do not drop it.
4. **"Life Themes"** — a 2-column grid of theme cards, each with a title
   and a qualitative value:

   | Theme | Value |
   |---|---|
   | Spiritual Growth | Strong |
   | Detachment | Moderate |
   | Relationships | Learning |
   | Health | Moderate |

5. "View Detailed Analysis" primary button (stub screen/deep dive, not yet
   specified in detail — treat as backlog beyond a button that exists).

### 4.7 Insights & Growth

**Purpose:** Reflect the user's self-growth from a Jain practice
perspective — the "progress dashboard."

**Layout:**
1. Header: "Insights" / "Your journey of inner transformation"
2. Three stat cards in a row: **Meditation** (minutes), **Pratikraman**
   (session count), **Ahimsa Score** (percentage) — sample values: 240
   min, 6 sessions, 85%.
3. **"Consistency"** card: a 7-bar chart (Mon–Sun), bar height proportional
   to that day's practice activity.
4. Secondary stats list: **Longest Meditation** (e.g. 20 min), **Total
   Steps of Pratikraman** (e.g. 144), **Mantras Chanted** (e.g. 2,160).

**Planned (Phase 9, added 2026-09-13): reframe as "My Path."** Both
reviews independently flagged the Sadhak Level / XP bar and "Ahimsa
Score" as reading like a video-game meter with arbitrary weights (the
exact numbers are already flagged unresolved in REVIEW.md §7). Ground
progress in real Jain concepts instead of an invented ladder:

- **Gunasthana-based progress** replaces the XP-bar Sadhak Level — a
  simplified 5-stage rendering of the 14 traditional stages of spiritual
  purification, so leveling up is a recognized concept in Jain
  philosophy, not a borrowed game mechanic. Exact stage names/thresholds
  are a doctrinal decision, not an engineering one — flagged in §9 item 7,
  needs a knowledgeable pass before the current `['Shravak','Vratdhārī',
  'Sādhak','Tapasvī','Shraman']` ladder is replaced, not silently swapped.
- **Journal**: reflections captured at the end of each Journey day (§4.11)
  surface here as a private, searchable list — this is new content the
  user generates, not more AI-drafted copy.
- **Streaks/stats** (the content already built above) stay, but demoted
  to a secondary, smaller section rather than the primary content of the
  screen — avoid competitive/gamified framing (no leaderboards, no
  points language) per both reviews' explicit caution against
  "childish" gamification of a devotional practice.
- Section header/tab label changes from "Insights" to "My Path"
  throughout the app (nav, route naming) when this phase ships.

### 4.8 Profile

**Purpose:** Identity, spiritual progress level, vows, and settings.

**Layout:**
1. Avatar (circular, profile icon placeholder) + name (e.g. "Mitra Shah")
   + role line ("Seeker on the path of liberation")
2. **Sadhak Level** card: level name (e.g. "Shravak"), XP progress bar
   (e.g. 1,250 / 2,000)
3. **"My Vows"** — chips for the user's chosen vows (e.g. Ahimsa, Satya,
   Aparigraha)
4. **"Explore"** section — links out to Jain Calendar, the Jain Sthanak
   Locator (§4.13, added 2026-09-17), Reminders, etc.
5. **Settings** list: Reminders (on/off), Voice & Language (e.g. Hindi),
   Theme (Light — the app is light-only per the brand; do not build a dark
   mode unless separately requested), Privacy (Manage).

**Deferred (Phase 12 backlog, added 2026-09-13):** both strategy reviews
propose a "family circle" (share a streak/completed Journey with a parent
or spouse) and a family subscription plan. Both reviews also independently
advise sequencing this *after* the core individual subscription validates
demand — so it's intentionally in the backlog (§6 Phase 12), not Phase 7–10.
Don't build toward it until the user asks directly, per the repo's
no-invented-scope rule.

### 4.9 Jain Calendar

**Purpose:** Keep users aligned with Jain religious dates.

**Layout:** Header "Jain Calendar" + a list of event cards (icon, title,
one-line description). Seed content:

| Event | Description |
|---|---|
| Paryushan | 8 days of reflection and purification |
| Mahavir Jayanti | Celebrate the birth of Lord Mahavir |
| Ayambil Oli | Austerity with devotion and discipline |
| Das Lakshan | 10 virtues. 10 days. Infinite growth. |

A real Jain-calendar (Tithi-based) data source is required for a shipping
version — v1 ships with this static seed list plus a clearly visible "View
Full Calendar" affordance.

**Related (2026-09-14, mechanism updated 2026-09-15):** `GET
/api/calendar/today` (§4.1 addendum's "Today's Significance" card) checks
these same `calendar_events` rows for one matching today's date first —
still inert today (no real curated dates yet) — and will start preferring
real auspicious-day notices on Today the moment this screen's underlying
data source question is resolved, with no further engineering needed. Until
then, that card asks an LLM directly instead of going empty — see the §4.1
addendum and REVIEW.md §16 for why that's a deliberate stopgap, not a
substitute for resolving this data-source question properly.

---

### 4.10 Bhajans (added 2026-09-03)

**Purpose:** Devotional songs the user can read along with and play as an
audio meditation.

**Screens:**
- **Home** — a "Bhajans" section (`SectionHeader` + a pressable card) →
  `/bhajans`.
- **`/bhajans`** (`app/bhajans.tsx`) — a list of **titles only** (number
  chip + title + chevron). Tapping a row → `/bhajans/[number]`.
- **`/bhajans/[number]`** (`app/bhajans/[number].tsx`) — the bhajan: display
  title, tune line, a **play/pause control** with a progress bar + elapsed /
  total time (`expo-audio` `useAudioPlayer` + `useAudioPlayerStatus`,
  `shouldPlayInBackground`, `useKeepAwake`), then the full lyrics. Audio
  pauses on unmount.

**Storage & API — content never ships in the app bundle.** Lyrics +
metadata live in `public.bhajans` (migration `20260903060000`); the MP3s
live in the **private `bhajans` Storage bucket**. `pnpm db:bhajans`
(`apps/api/src/seed/bhajans.ts`) reads repo-root `assets/bhajans.json` +
`assets/audio/NN.mp3`, creates the bucket, uploads the audio, and upserts
the rows.
- `GET /api/bhajans` → `{ bhajans: BhajanSummary[] }` (id, number, title,
  needsReview). Title falls back to the `tune` line when the real title is
  unknown.
- `GET /api/bhajans/:number` → `BhajanDetail` — full lyrics + a **6-hour
  signed URL** for the audio (minted server-side from the private bucket),
  or `audioUrl: null` if no file. The app re-fetches on screen open so the
  URL is always fresh.

Content is AI/OCR-transcribed and flagged in REVIEW.md §13.

---

### 4.11 Journeys (planned, added 2026-09-13, Phase 7)

**Purpose:** the premium retention hook both strategy reviews call the
single highest-leverage change — named, multi-day guided pathways replace
a single standalone session as the primary unit of content, giving the
user a reason to return tomorrow instead of a menu to pick from today.

**Original launch journey list (6, per both reviews' recommendation —
content TBD, AI-drafted structure is a scaffold only, needs the same
expert-review treatment as everything else in REVIEW.md before shipping as
authoritative):** Stillness · Ahimsa in Daily Life · Aparigraha ·
Forgiveness · Mindful Speech · Preparing for Paryushan (timed to the
Paryushan observance — an 8-day guided arc is the natural length for this
one specifically). **Shipped (7, as of 2026-09-16):** Stillness ·
Aparigraha · Preparing for Pratikraman (2026-09-13) · Forgiveness ·
Clarity · Gratitude · Strength (2026-09-16, added so every Today intent
chip — item 2 below — has a real matching journey; Clarity/Gratitude/
Strength aren't from the original 6-item list, they match the intent
picker's own taxonomy instead). Ahimsa in Daily Life, Mindful Speech, and a
real Paryushan-tied journey remain unwritten — REVIEW.md §15.

**Layout — Journeys tab (replaces Sadhana as the primary organizing
screen):**
1. Header: "Journeys" / a short line naming the organizing idea (paths,
   not a checklist).
2. **Active journey(s)** — progress bar + "Day N of M" + the next day's
   title, tappable to continue.
3. **Suggested journeys** — by theme, using the launch list above.
4. **Individual practices** — the existing built practice rows (§4.4),
   kept as an a-la-carte section beneath the journeys, not removed.

**Per-day flow (a single Journey day), synthesized from both reviews'
"experience, not a screen" framing:**
1. Arrival: why this day may help today, duration, an optional intention.
2. The existing practice mechanics (timer/cue cards, narration, mala
   counter — §4.4, already built) run unchanged as the day's core content.
3. **Reflection**: one short prompt at the end (e.g. "What are you
   willing to release today?"), free-text or voice, saved privately —
   this is the content that surfaces in My Path's Journal (§4.7 addendum).
4. Closing: quiet, not a loud success/confetti animation — matches the
   brand's existing "never gamified-loud" tone (§1).
5. Next-day gate: the following day's content unlocks the next calendar
   day (or immediately, TBD — flag as an open question if it comes up
   during implementation; not decided here).

**Interactions:** starting a journey sets it "active" (one active journey
on the free tier — see §4.12); Today's hero (§4.1) surfaces the active
journey's next day as the top recommendation.

**Data needed:** see §5 — new `Journey`, `JourneyDay`,
`UserJourneyProgress`, `Reflection` types.

### 4.12 Monetization & subscription (planned, added 2026-09-13, Phase 10)

**Purpose:** convert the app from free to a freemium subscription without
the paywall itself damaging trust — both reviews are emphatic that a
first-open paywall is the biggest trust-killer in this category.

**Tiers:**
- **Free:** Today screen, Library browsing, standalone/individual
  practices (Meditate, Chant, basic Pratikraman), **one active Journey at
  a time**.
- **Jainam Plus — $9.99/month or $79.99/year** (synthesis of the two
  reviews' slightly different numbers; flagged in §9 item 8 for
  confirmation before billing is wired up): unlimited Journeys, the full
  Ask Jainam companion (persistent memory + proactive check-ins, §4.2
  addendum), premium narrated audio, offline downloads, advanced My Path
  insights. A **founding-cohort annual discount** (~$59.99–$69.99/yr,
  clearly labelled as a launch offer) for the first cohort.
- **Family plan:** deferred — see §4.8's Profile addendum and §6 Phase 12.

**Paywall rule (hard requirement):** never show a paywall on first app
open. Let the user complete one genuinely complete free experience (e.g.
one full Journey day, reflection included) before showing what Plus
unlocks. This is the single most consistent piece of advice across both
reviews.

**Donation layer:** dana (charitable giving) is a real Jain value and
stays in the product as a secondary, values-aligned option — e.g. "Support
Jainam's free access, translations and community content" — never framed
as spiritually superior to the free tier, and never the primary revenue
mechanism. Whether donations route to a specific temple/monk-support fund
is an open product decision — §9 item 9.

**Data needed:** see §5 — new `Subscription`/entitlement shape (exact
implementation — App Store StoreKit vs. a server-side entitlement table —
is an engineering decision for Phase 10, not specified here).

---

### 4.13 Jain Sthanak Locator (built, added 2026-09-17, user-requested — not part of the phased build order)

**Purpose:** help a seeker find a nearby Jain Sthanak / community center,
from Profile.

**Layout:** pushed screen (`/sthanak-locator`), entry point in Profile's
"Explore" section (§4.8). Header + an always-visible disclaimer banner
("⚠️ Sample data — these locations are illustrative and have not been
verified. Confirm before visiting.") + an embedded OpenStreetMap/Leaflet
map (gold pins for each Sthanak, a dark dot for the seeker's own location
when granted) + a list below the map (name, city/region, distance when
known, a "Directions" link that opens the device's own maps app via a
plain web URL — no API key involved).

**Provider/data decisions (both explicitly asked of the user before
building, not silently decided):**
- **Map provider: OpenStreetMap + Leaflet, not Google Maps.** The user
  asked for "a google map widget," but embedding real Google Maps requires
  a Google Cloud Maps API key with billing enabled, which nobody has
  provided — offered as a choice, the user picked the free
  no-API-key alternative instead. Swappable later (one tile-layer URL) if
  a Google Maps key is ever provided.
- **Location data: a small hand-picked placeholder set, explicitly
  flagged.** No real Jain Sthanak dataset exists anywhere in this project.
  Rather than fabricate precise street addresses, the 6 seeded entries use
  real Jain organization *names* the model has general awareness of, with
  **city-level approximate coordinates only** (not verified street
  addresses) and an unverified-content note on every single row, surfaced
  both in the app (the disclaimer banner) and in REVIEW.md §17 — the same
  "flag clearly, don't block" pattern as Kundli/Calendar (§9), but with an
  extra in-app disclaimer given this is real-world location data someone
  could actually navigate to.

**Mechanism:**
- `jain_sthanaks` table (migration `20260917000000`) — content table,
  world-readable, seeded from `apps/api/src/seed/sthanaks.ts`.
- `GET /api/sthanaks?lat=&lng=` (`apps/api/src/routes/sthanaks.ts`) —
  without coordinates, returns the seeded order; with them (device
  location, when the seeker grants permission), sorts nearest-first via an
  in-process haversine calculation and adds `distanceKm` per row. No
  PostGIS — the dataset is tiny.
- Mobile: `expo-location` (foreground permission only) for the seeker's
  position, `react-native-webview` to render a self-contained Leaflet HTML
  page (tiles from `tile.openstreetmap.org`, no key). Both are
  Expo-Go-compatible config-plugin packages — no dev-client/EAS build
  required, consistent with AGENTS.md's managed-workflow constraint.
  Location permission denial degrades gracefully (shows all Sthanaks
  unsorted, with a note) rather than blocking the screen.

**Data needed:** see §5 — new `JainSthanak` type.

---

## 5. Data models (types to implement, minimum shape)

> **Implemented (2026-09-02).** These now live in `packages/shared/src/domain.ts`
> as the wire contract between `apps/api` and `apps/mobile`, with matching
> Postgres tables (`supabase/migrations`) and zod request schemas
> (`packages/shared/src/schemas.ts`). The shapes below are the original spec;
> the code is the source of truth.

```ts
type SadhanaPractice = { id: string; icon: IconKey; title: string; description: string; duration: string };

type ChatMessage = {
  id: string;
  role: "user" | "guru";
  text: string;
  sanskrit?: { text: string; transliteration: string; translation: string };
  suggestedPractice?: { title: string; description: string };
};

type KundliLifeTheme = { id: string; title: string; value: string };
type TodayGuidance = { status: "Favorable" | "Neutral" | "Challenging"; note: string; remedy: string };
type CalendarEvent = { id: string; title: string; description: string; date?: string };

type UserProfile = {
  name: string; role: string; sadhakLevel: string; xp: number; xpToNext: number;
  vows: string[];
  stats: { meditationMinutes: number; pratikramanSessions: number; ahimsaScore: number;
            longestMeditation: number; totalPratikramanSteps: number; mantrasChanted: number };
  consistency: { day: string; value: number }[]; // value 0–1
};
```

**Planned (not yet implemented — Phase 7/9/10, added 2026-09-13).** These
are the new shapes the strategic pivot needs. Field names/exact shape are
illustrative, not final — nail them down at implementation time the same
way the shapes above went from spec to `domain.ts`:

```ts
type Journey = {
  id: string; slug: string; title: string; theme: string; // e.g. "Aparigraha", "Preparing for Paryushan"
  lengthDays: number; description: string;
};
type JourneyDay = {
  journeyId: string; dayNumber: number; title: string;
  practiceRef?: string; // reuses an existing SadhanaPractice/session type where the day's core content is a practice
  reflectionPrompt: string;
};
type UserJourneyProgress = {
  userId: string; journeyId: string; currentDay: number;
  startedAt: string; completedAt?: string;
};
type Reflection = {
  id: string; userId: string; journeyDayId: string; text: string; createdAt: string;
};

// Simplified Gunasthana-based progress, replacing the sadhakLevel/xp fields
// on UserProfile above — exact stage names/thresholds are a doctrinal
// decision, not specified here; see PLAN.md §9 item 7.
type SpiritualStage = { stage: number; name: string; progressToNext: number }; // 0–1

type SubscriptionTier = "free" | "plus";
type Subscription = {
  userId: string; tier: SubscriptionTier;
  renewsAt?: string; source: "app_store" | "founding_offer";
};
```

**Implemented (2026-09-17) — Jain Sthanak Locator, §4.13:**

```ts
type JainSthanak = {
  id: string; name: string; note: string | null; // unverified-content flag, shown in-app
  city: string; region: string | null; country: string;
  latitude: number; longitude: number;
  distanceKm?: number; // only when the "nearby" endpoint was given device coordinates
};
```

## 6. Build phases

Work in this order; each phase should be independently runnable/verifiable
before moving to the next. Update this checklist in place as work
completes (check boxes, don't delete the plan).

- [x] **Phase 0 — Scaffold:** Expo + TypeScript + Expo Router project boots
      to a blank screen with the correct package versions (see AGENTS.md
      "Dependency versioning" — this is the #1 place prior attempts broke).
- [x] **Phase 1 — Design system:** `src/theme/` (colors, typography,
      spacing) + font loading + the custom icon set (§2.4) implemented and
      visually sanity-checked (a throwaway screen rendering the full
      palette/type scale/icon set is fine for this phase, then delete it).
- [x] **Phase 2 — Component library:** `ScreenContainer`, `ScreenHeader`,
      `Card`, `SectionHeader`, `PrimaryButton`, `IconTile`, `ProgressRing`,
      `PracticeListItem`, `StatCard`, `Chip` — built and usable in
      isolation before wiring into real screens.
- [x] **Phase 3 — Navigation shell:** Root stack + 5-tab bottom nav wired
      up with empty/placeholder screens at every route in §3.
- [x] **Phase 4 — Screens:** Implement §4.1–§4.9 in order, each screen
      matching its spec's copy and layout exactly, backed by typed mock
      data in `src/data/`.
- [x] **Phase 5 — Polish pass:** Consistent spacing/typography audit
      against §2, empty/loading states, safe-area correctness on both
      platforms, `npm run typecheck` and `npm run lint` clean.
- [x] **Phase 5.5 — Backend & monorepo (user-requested, 2026-09-02):**
      Repo is now a pnpm + Turborepo monorepo — `apps/mobile` (Expo),
      `apps/api` (Fastify + TypeScript), `packages/shared` (types + zod),
      `supabase/` (Postgres schema + programmatic content seed). Email +
      phone-OTP auth via Supabase Auth (app-side), JWT verified at the API.
      Every screen now reads from the API via react-query hooks; all
      `src/data/*` mock modules were migrated to tables + REST endpoints +
      hooks. New users start at zero (a signup trigger bootstraps their
      rows). Setup flow: `README.md`.
- [x] **Phase 5.6 — Ask Jainam AI + stats (user-requested, 2026-09-02):**
      `apps/api/src/lib/guru.ts` now calls the Anthropic Messages API
      (`claude-opus-5`, forced-tool structured output, Jain-scripture system
      prompt) with the keyword engine as an offline fallback — §4.2.
      A `record_practice_session()` DB function + `POST /api/practice/sessions`
      form the stats write path: completing a Pratikramaṇa run, or tapping a
      Sadhana practice row, now increments `user_stats` / `user_consistency`
      and awards XP / advances the sādhak level. Chosen numbers (XP formula,
      level ladder, Ahimsa Score = consistency avg) are placeholders — see
      REVIEW.md §7.
- [ ] **Phase 6 — Backlog (do not build unless separately requested):**
      **Voice-driven japa counting** (on-device audio recognition auto-counts
      mantra repetitions in the Japa session — full spec in §4.4),
      Lockscreen Shloka widget, Community, Mitra Shah (friend-finding),
      Journal, Kids Corner, Audio Pravachan, multi-language voice input,
      real Kundli computation, real Jain-calendar data feed, guided-practice
      audio (bells / narration) for the timed sessions. **Superseded/folded
      into Phase 12 below (2026-09-13)** — guided-practice audio is now
      already built (§4.4 "Built"); Journal is superseded by the Journeys
      reflection journal (§4.11/§4.7); the remaining items (voice japa
      counting, real Kundli computation, real calendar feed, lockscreen
      widget, Community) carry forward into Phase 12 alongside new backlog
      items from the strategic pivot.

**Phases 7–11 below (added 2026-09-13) implement the strategic
repositioning in §1a.** They build on top of the shipped Phases 0–5.6 —
existing routes, mechanics, and data are reused wherever a §4 addendum
above says so, not rebuilt from scratch. Work them in order; each should
be independently runnable/verifiable, same as Phases 0–5.6.

- [x] **Phase 7 — Today + Journeys foundation (2026-09-13):** the
      calendar/journey-aware "Today" screen (§4.1 addendum) and the
      Journeys data model + UI (§4.11) — the structural backbone every
      later phase depends on, per both source reviews. Built:
      `journeys`/`journey_days`/`user_journey_progress`/
      `journey_reflections` tables (migration `20260913000000`) + shared
      types (`Journey`, `JourneyDetail`, `JourneyDayContent`,
      `ActiveJourney`, §5) + API routes (`apps/api/src/routes/journeys.ts`
      — list/detail/day-content/active/start/complete-day); the Journeys
      tab (`app/(tabs)/journeys.tsx`, replacing Sadhana's role, individual
      practices kept beneath) with a detail screen
      (`app/journeys/[slug].tsx`) and a per-day arrival→practice→reflection
      flow (`app/journeys/[slug]/day/[day].tsx`); **3 real journeys**
      seeded (`apps/api/src/seed/journeys.ts`) — Stillness, Aparigraha,
      Preparing for Pratikraman, 5 days each, built from the existing
      Samayik/Khāyotsarga/Anupreksha/Japa/Pratikramaṇa sessions; nav rename
      (Home→Today, Sadhana→Journeys) per §3; Today's adaptive hero (active
      journey → fallback with Thought of the Day + a suggested-journey
      card), the 5-choice intent picker, and the promoted Ask Jainam
      companion card.
      **Deviations from §4.1/§4.11 spec, flagged not silently dropped:**
      the calendar-aware hero tier is unreachable (correctly — blocked on
      §9 item 4, no Tithi data source) so only tiers (b)/(c) are live; the
      standalone "seasonal/editorial module" (§4.1 item 6) was collapsed
      into the same fallback suggested-journey card rather than built as a
      separate row, to avoid two near-duplicate cards while the calendar
      tier is unreachable anyway; only 3 of the 6 launch journeys named in
      the source review are seeded (Ahimsa in Daily Life, Forgiveness, and
      a real Paryushan-specific journey are not yet written); journey
      content is English-only (no Hindi translations yet, unlike
      Sadhana/Pratikramaṇa). All flagged in REVIEW.md §15.
      `pnpm typecheck`, `pnpm lint`, `pnpm build` all clean; not
      smoke-tested against a running Supabase (no local Docker stack was
      up during this session).
- [x] **Phase 8 — Ask Jainam companion mode (2026-09-14):** persistent
      per-user memory, a proactive daily check-in, contextual scripture
      linking, and explicit AI guardrails — per the §4.2 addendum. Built:
      `guru_memory` + `ask_jainam_checkins` tables (migration
      `20260914000000`); `apps/api/src/lib/guru.ts`'s `SYSTEM_PROMPT`
      extended with guardrail rules (never invent a citation/lineage/
      authority, phrase contested points as "one interpretation holds…",
      point toward a real teacher for sensitive questions) and a
      `memoryUpdate` field in the structured-output contract (all three
      providers — Anthropic tool schema, OpenAI strict `json_schema`,
      Gemini `responseSchema` — plus `guidanceInputSchema`) that the model
      fills in to consolidate what it knows about the seeker; `getGuruReply()`
      now takes `{ memory, journeyTheme }` context and
      `apps/api/src/routes/ask-jainam.ts` fetches the user's existing
      `guru_memory` + active Journey theme (§4.11) each turn and persists
      `memoryUpdate` back. `GET /api/ask-jainam/checkin` (auth) computes,
      once per user per UTC day, a proactive one-line prompt — surfaced on
      Today's companion card (§4.1 addendum) in place of the generic "Ask
      anything" line.
      **Deviations, flagged not silently dropped:** the check-in is
      **grounded in one concrete DB fact only** — an active Journey whose
      current day hasn't been reflected on today — computed by a plain
      query, not an LLM call, specifically to avoid the risk of an LLM
      inventing a claim about what the user did/didn't do (e.g. "you
      skipped Samayik yesterday" from PLAN.md's own example requires
      knowing what was skipped, which the DB fact above already captures
      faithfully; other cases like "a theme from a past reflection" are
      not implemented). It's also true "once per day" via a cached row
      keyed by UTC date, not a real scheduled job — this repo has no cron
      infrastructure yet. The offline fallback reply engine
      (`getMockGuruReply`) does not participate in memory or guardrail
      language, since it's template text, not a model call — see
      REVIEW.md §2a. Needs a fresh eval pass (REVIEW.md §2a) — the
      guardrails and memory consolidation are prompt-only, nothing
      code-enforces them yet.
      `pnpm typecheck`, `pnpm lint`, `pnpm build` all clean; not
      smoke-tested against a running Supabase this session (no local
      Docker stack was up).
- [ ] **Phase 9 — My Path reframe:** replace the Sadhak Level/XP ladder
      with Gunasthana-based progress and surface the Journeys reflection
      journal, per the §4.7 addendum. Blocked on §9 item 7 (exact
      stage names/thresholds — a doctrinal decision) before the existing
      ladder is removed.
- [ ] **Phase 10 — Monetization:** subscription tiers (Free / Jainam
      Plus), entitlement gating (one active Journey on free tier, etc.),
      the paywall (shown only after one completed Journey day, never on
      first open), and the donation layer — per §4.12. Needs App Store
      subscription/StoreKit setup, which is new infrastructure this repo
      hasn't touched yet — treat as its own spike before committing to an
      implementation approach.
- [ ] **Phase 11 — Content & audio production:** flagship narrated audio
      (real recorded voice, not synthetic) for at least the launch
      journeys' core sessions, and a first scholar/expert review pass
      against the REVIEW.md backlog — this phase is explicitly about
      closing REVIEW.md items, not adding more unverified content.
- [ ] **Phase 12 — Backlog (do not build unless separately requested):**
      carries forward the unresolved items from the old Phase 6
      (voice-driven japa counting, real Kundli computation, real
      Jain-calendar data feed, Lockscreen Shloka widget, Community,
      Mitra Shah friend-finding, Kids Corner, Audio Pravachan,
      multi-language voice input) **plus** new items from the strategic
      pivot: Family Mode / family circle / family plan pricing (§4.8
      addendum), real acharya/monk content partnerships, digital darshan /
      virtual Jinalaya tour, tap-to-count haptic mala UI, a dedication
      feature (dedicate a practice/journey to someone — handle with care,
      touches grief for some users), an annual flagship Paryushan
      community arc, dark mode.

## 7. Definition of done (per screen)

A screen is done when: it matches its §4 spec's copy and layout, uses only
tokens from §2 (no hardcoded hex/font values), is fully typed, has no
console warnings, renders correctly on iOS + Android + web, and its data
is imported from `src/data/` rather than inlined in the component.

## 8. Explicitly out of scope for v1

- ~~Real backend / authentication / data persistence.~~ **Now built** — see
  Phase 5.5 and `README.md`. (Still mock: the Ask Jainam model call, and
  Kundli / Calendar content values.)
- Real Jain astrological chart computation.
- Native lockscreen/widget code (requires a dev client, not plain Expo Go).
- Community/social features, Kids Corner. **Family Mode specifically is
  also out of scope until Phase 12** (added 2026-09-13) — see §6 Phase 12.
- ~~Journal.~~ **Superseded (2026-09-13):** a private per-user reflection
  journal is now in scope via Journeys (§4.11, Phase 7) and surfaces in My
  Path (§4.7 addendum). What's still out of scope is a *social/shared*
  journal or feed — the journal stays private to the user.
- Dark mode.

## 9. Assumptions & open questions

> See **`REVIEW.md`** for the full running list of placeholder / mock /
> AI-drafted content awaiting expert verification. The items below are the
> higher-level product decisions.

Flag these back to the user rather than silently deciding:
1. ~~Real logo asset files (app icon, splash, adaptive icon).~~ **Resolved:**
   the brand mark (mandala + Ahimsa hand + Dharmachakra) is now drawn as
   vector art — `scripts/build-brand-assets.js` generates the icon / adaptive
   icon (+ monochrome) / splash / favicon PNGs under `assets/images/`, and
   `src/components/BrandMark.tsx` + `Logo.tsx` are the in-app equivalents.
   Swap in a hand-tuned illustrator export later if desired; regenerate with
   `node scripts/build-brand-assets.js` (needs `rsvg-convert`).
2. Real photography for the Home hero and Wisdom Library scripture cards —
   mockups show AI-generated/stock temple-and-meditation scenes; confirm
   sourcing/licensing before using real images.
3. Kundli: what astrological system/data source computes the actual
   chart? This is currently illustrative only.
4. Jain Calendar: what's the authoritative source for Tithi-based dates?
5. Ask Jainam: confirm the model/backend to integrate (Anthropic API
   directly from a backend proxy is the default assumption) and the exact
   system-prompt/content boundaries desired.

**Added 2026-09-13, from the strategic-repositioning pivot (§1a):**

6. **IA synthesis pick** — the two source strategy docs proposed different
   tab structures (one keeps Ask Jainam as its own 6th tab, the other
   folds it into Today with a 5-tab bar). §3 picked the 5-tab version
   (Today · Journeys · Library · My Path · Profile, Ask Jainam as a
   promoted pushed screen) as the smaller lift from the current shipped
   nav. Confirm this is right before Phase 7's nav rename ships, or say
   if Ask Jainam should get its own tab instead.
7. **Gunasthana stage ladder** (§4.7 addendum, §5 `SpiritualStage`) — what
   are the actual 5 simplified stage names/thresholds? This replaces a
   shipped feature (the Sadhak Level ladder) with doctrinal content, not
   an engineering placeholder — needs a knowledgeable pass before Phase 9,
   not an invented placeholder the way the old XP ladder was.
8. **Subscription pricing** — the two docs differ slightly ($59.99/yr vs.
   $79.99/yr with a $59.99–69.99 founding discount). §4.12 picked the
   $9.99/mo + $79.99/yr + founding-discount version as more fully
   specified; confirm before Phase 10 wires up real billing.
9. **Donation routing** — should Plus revenue (or donations specifically)
   publicly route a portion to a temple/monk-support fund, as one review
   suggests? Affects Phase 10/12 messaging, not just engineering.
10. **Scholar/content review process** — Phase 11 assumes a "source
    council" of credible Jain scholars/practitioners reviews Journeys and
    Ask Jainam content before it ships as authoritative (per both
    reviews). Who is that reviewer, and what's the review workflow? This
    is the same open question REVIEW.md's whole backlog has always had,
    now with a specific phase (11) depending on an answer.
