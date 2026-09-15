/**
 * Journeys (PLAN.md §4.11, Phase 7) — named multi-day pathways built from
 * the existing guided practices, with a reflection prompt per day.
 *
 * ⚠️ Titles, descriptions and reflection prompts are AI-drafted scaffolding,
 * not sourced from an authoritative teacher/text — see REVIEW.md. English
 * only for this first pass (no `hi` block yet, unlike sadhana/pratikraman
 * content) — flagged as a follow-up, not silently dropped.
 */

type JourneyDayDef = {
  dayNumber: number;
  title: string;
  practiceSlug: string | null;
  reflectionPrompt: string;
};

type JourneyDef = {
  slug: string;
  title: string;
  theme: string;
  description: string;
  days: JourneyDayDef[];
};

export const journeyDefs: JourneyDef[] = [
  {
    slug: "stillness",
    title: "Stillness",
    theme: "Stillness",
    description:
      "Five days of returning to a quiet mind — a gentle entry point into daily practice.",
    days: [
      {
        dayNumber: 1,
        title: "Arrive",
        practiceSlug: "samayik",
        reflectionPrompt: "What does ‘stillness’ mean to you today?",
      },
      {
        dayNumber: 2,
        title: "Settle the Breath",
        practiceSlug: "khayotsarga",
        reflectionPrompt: "Where in your body did you feel the most tension release?",
      },
      {
        dayNumber: 3,
        title: "Watch the Mind",
        practiceSlug: "anupreksha-5",
        reflectionPrompt:
          "What thought kept returning, and can you hold it a little more lightly?",
      },
      {
        dayNumber: 4,
        title: "Hold the Silence",
        practiceSlug: "samayik",
        reflectionPrompt: "What did the silence teach you today that words couldn’t?",
      },
      {
        dayNumber: 5,
        title: "Carry It Forward",
        practiceSlug: "khayotsarga",
        reflectionPrompt: "What’s one moment today you want to meet with this same stillness?",
      },
    ],
  },
  {
    slug: "aparigraha",
    title: "Aparigraha",
    theme: "Aparigraha",
    description:
      "Five days contemplating non-possessiveness — loosening the grip of what we cling to.",
    days: [
      {
        dayNumber: 1,
        title: "What We Hold",
        practiceSlug: "anupreksha",
        reflectionPrompt:
          "What’s one thing — an object, an opinion, an outcome — you’re gripping tightly right now?",
      },
      {
        dayNumber: 2,
        title: "The Weight of Wanting",
        practiceSlug: "anupreksha-5",
        reflectionPrompt: "What would feel different if you wanted this a little less?",
      },
      {
        dayNumber: 3,
        title: "Letting a Small Thing Go",
        practiceSlug: "khayotsarga",
        reflectionPrompt: "What’s one small attachment you can consciously release today?",
      },
      {
        dayNumber: 4,
        title: "Enough",
        practiceSlug: "japa",
        reflectionPrompt:
          "Where in your life do you already have enough, even if it doesn’t feel that way?",
      },
      {
        dayNumber: 5,
        title: "Open Hands",
        practiceSlug: "anupreksha",
        reflectionPrompt: "How might you move through tomorrow with slightly more open hands?",
      },
    ],
  },
  {
    slug: "pratikraman-prep",
    title: "Preparing for Pratikraman",
    theme: "Pratikraman",
    description:
      "A five-day arc that builds toward a full Pratikraman — settle the body, quiet the mind, then seek forgiveness.",
    days: [
      {
        dayNumber: 1,
        title: "Release the Body",
        practiceSlug: "khayotsarga",
        reflectionPrompt: "What tension did you notice yourself carrying without realizing it?",
      },
      {
        dayNumber: 2,
        title: "Steady the Mind",
        practiceSlug: "samayik",
        reflectionPrompt: "What pulled at your equanimity today, and how did you meet it?",
      },
      {
        dayNumber: 3,
        title: "Sit With What Arises",
        practiceSlug: "anupreksha",
        reflectionPrompt: "What came up when you contemplated your day honestly?",
      },
      {
        dayNumber: 4,
        title: "Purify Through Chant",
        practiceSlug: "japa",
        reflectionPrompt: "What intention did you want to purify through repetition today?",
      },
      {
        dayNumber: 5,
        title: "Seek Forgiveness",
        practiceSlug: "pratikraman",
        reflectionPrompt: "Who or what do you want to make peace with tonight?",
      },
    ],
  },
  // The four journeys below exist specifically so every Today intent chip
  // (PLAN.md §4.1 addendum — Stillness/Forgiveness/Clarity/Gratitude/
  // Strength) has a real matching journey, not just "Stillness" — added
  // 2026-09-16 after the intent picker silently fell back to the same
  // suggestion for every unmatched theme.
  {
    slug: "forgiveness",
    title: "Forgiveness",
    theme: "Forgiveness",
    description:
      "Five days building toward kṣamāpaṇā — naming what weighs on you, then asking and offering forgiveness.",
    days: [
      {
        dayNumber: 1,
        title: "Naming What Weighs on You",
        practiceSlug: "anupreksha",
        reflectionPrompt: "What grudge or guilt have you been quietly carrying?",
      },
      {
        dayNumber: 2,
        title: "Releasing the Body's Grip",
        practiceSlug: "khayotsarga",
        reflectionPrompt: "Where does that resentment actually sit in your body?",
      },
      {
        dayNumber: 3,
        title: "Steadying the Heart",
        practiceSlug: "samayik",
        reflectionPrompt: "Could you sit in equanimity toward that person for one minute today?",
      },
      {
        dayNumber: 4,
        title: "Words of Repair",
        practiceSlug: "japa",
        reflectionPrompt: "What would you actually say if you offered forgiveness today?",
      },
      {
        dayNumber: 5,
        title: "Kṣamāpaṇā",
        practiceSlug: "pratikraman",
        reflectionPrompt: "Who do you want to ask forgiveness from, and who can you forgive?",
      },
    ],
  },
  {
    slug: "clarity",
    title: "Clarity",
    theme: "Clarity",
    description:
      "Five days quieting the noise so you can see a situation — and yourself — more clearly.",
    days: [
      {
        dayNumber: 1,
        title: "Quiet the Noise",
        practiceSlug: "khayotsarga",
        reflectionPrompt: "What's been the loudest distraction pulling at your attention today?",
      },
      {
        dayNumber: 2,
        title: "See Without Judging",
        practiceSlug: "anupreksha",
        reflectionPrompt: "Where might someone else's view of this situation be as true as yours?",
      },
      {
        dayNumber: 3,
        title: "One Honest Question",
        practiceSlug: "samayik",
        reflectionPrompt: "What question have you been avoiding asking yourself?",
      },
      {
        dayNumber: 4,
        title: "Sit With Not Knowing",
        practiceSlug: "anupreksha-5",
        reflectionPrompt: "What's one thing you can let stay uncertain a little longer?",
      },
      {
        dayNumber: 5,
        title: "A Clear Next Step",
        practiceSlug: "japa",
        reflectionPrompt: "What's the one small, clear step in front of you now?",
      },
    ],
  },
  {
    slug: "gratitude",
    title: "Gratitude",
    theme: "Gratitude",
    description:
      "Five days noticing what already sustains you — a practice of gratitude, not just a feeling.",
    days: [
      {
        dayNumber: 1,
        title: "Notice What Sustains You",
        practiceSlug: "samayik",
        reflectionPrompt: "What quietly supported you today that you almost didn't notice?",
      },
      {
        dayNumber: 2,
        title: "Thank a Small Thing",
        practiceSlug: "anupreksha",
        reflectionPrompt: "What's one small, ordinary thing you're genuinely grateful for right now?",
      },
      {
        dayNumber: 3,
        title: "The Gift of This Body",
        practiceSlug: "khayotsarga",
        reflectionPrompt: "What did your body let you do today that you usually take for granted?",
      },
      {
        dayNumber: 4,
        title: "Chant in Thanks",
        practiceSlug: "japa",
        reflectionPrompt: "Who is someone you haven't thanked that you could think of today?",
      },
      {
        dayNumber: 5,
        title: "Closing the Day in Gratitude",
        practiceSlug: "anupreksha-5",
        reflectionPrompt: "What are three things from today you want to carry gratitude for?",
      },
    ],
  },
  {
    slug: "strength",
    title: "Strength",
    theme: "Strength",
    description:
      "Five days building inner steadiness — the quiet strength to stay present with what's hard.",
    days: [
      {
        dayNumber: 1,
        title: "Steadiness Under Pressure",
        practiceSlug: "samayik",
        reflectionPrompt: "Where did you feel pulled off-center today, and how did you return?",
      },
      {
        dayNumber: 2,
        title: "The Strength to Let Go",
        practiceSlug: "khayotsarga",
        reflectionPrompt: "What would it take to stop fighting something you can't control?",
      },
      {
        dayNumber: 3,
        title: "Facing What You Avoid",
        practiceSlug: "anupreksha",
        reflectionPrompt: "What's one thing you've been avoiding that quiet strength could face?",
      },
      {
        dayNumber: 4,
        title: "A Vow to Keep",
        practiceSlug: "japa",
        reflectionPrompt: "What's a small commitment to yourself you can actually keep this week?",
      },
      {
        dayNumber: 5,
        title: "Carrying It Forward",
        practiceSlug: "anupreksha-5",
        reflectionPrompt: "What steadiness do you want to carry into tomorrow?",
      },
    ],
  },
];

export const journeys = journeyDefs.map((j, i) => ({
  slug: j.slug,
  title: j.title,
  theme: j.theme,
  length_days: j.days.length,
  description: j.description,
  sort_order: i,
}));

export const journeyDays = journeyDefs.flatMap((j) =>
  j.days.map((d) => ({
    journey_slug: j.slug,
    day_number: d.dayNumber,
    title: d.title,
    practice_slug: d.practiceSlug,
    reflection_prompt: d.reflectionPrompt,
  })),
);
