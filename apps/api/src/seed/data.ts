/**
 * Canonical content for Jainam, authored in TypeScript so it stays typed and
 * reviewable. `pnpm db:seed` (run.ts) writes this into Supabase.
 *
 * Devotional / citation accuracy of much of this is still unverified — see
 * REVIEW.md. Editing here + re-running the seed is the update path.
 */
import { briefPratikraman, completePratikraman } from "./pratikraman-steps.js";
export { journeys, journeyDays } from "./journeys.js";
export { jainSthanaks } from "./sthanaks.js";

const NO_MANTRA = { mantra_text: null, mantra_transliteration: null, mantra_translation: null };

// ⚠️ Every `hi` string below is machine-drafted and unverified — see REVIEW.md §6.
type Localised<T> = { en: T; hi: T };
type PracticeText = { title: string; description: string; duration: string };

const sadhanaPracticeDefs: (Localised<PracticeText> & Record<string, unknown> & { slug: string })[] = [
  {
    slug: "samayik", icon: "meditate", featured_on_home: false,
    session_kind: "meditation", session_minutes: 10, session_mantras: 0, ...NO_MANTRA,
    en: { title: "Samayik", description: "Be in the present with equanimity", duration: "10 min" },
    hi: { title: "सामायिक", description: "समभाव के साथ वर्तमान में रहें", duration: "10 मिनट" },
  },
  {
    slug: "pratikraman", icon: "lotus", featured_on_home: false,
    session_kind: null, session_minutes: 0, session_mantras: 0, ...NO_MANTRA,
    en: { title: "Pratikraman", description: "Seek forgiveness and purify", duration: "24 min" },
    hi: { title: "प्रतिक्रमण", description: "क्षमा माँगें और आत्मशुद्धि करें", duration: "24 मिनट" },
  },
  {
    slug: "khayotsarga", icon: "meditate", featured_on_home: false,
    session_kind: "meditation", session_minutes: 8, session_mantras: 0, ...NO_MANTRA,
    en: { title: "Khayotsarga", description: "Release the body, rest in the soul", duration: "8 min" },
    hi: { title: "कायोत्सर्ग", description: "देह को छोड़ें, आत्मा में स्थिर हों", duration: "8 मिनट" },
  },
  {
    slug: "anupreksha", icon: "lotus", featured_on_home: false,
    session_kind: "meditation", session_minutes: 12, session_mantras: 0, ...NO_MANTRA,
    en: { title: "Anupreksha", description: "Contemplate and reflect deeply", duration: "12 min" },
    hi: { title: "अनुप्रेक्षा", description: "गहराई से चिंतन और मनन करें", duration: "12 मिनट" },
  },
  {
    slug: "japa", icon: "chant", featured_on_home: false,
    session_kind: "chant", session_minutes: 0, session_mantras: 108,
    // Navkār (Namaskāra) Mantra — the universal Jain invocation.
    mantra_text: "णमो अरिहंताणं",
    mantra_transliteration: "Ṇamo Arihantāṇaṁ",
    mantra_translation: "I bow to the Arihants (the enlightened, liberated souls).",
    en: { title: "Japa / Chanting", description: "Chant sacred mantras", duration: "108 times" },
    hi: { title: "जप / मंत्रोच्चार", description: "पवित्र मंत्रों का जप करें", duration: "108 बार" },
  },
  {
    slug: "anupreksha-5", icon: "lotus", featured_on_home: true,
    session_kind: "meditation", session_minutes: 5, session_mantras: 0, ...NO_MANTRA,
    en: { title: "Anupreksha", description: "Contemplate the nature of the soul.", duration: "5 min" },
    hi: { title: "अनुप्रेक्षा", description: "आत्मा के स्वरूप का चिंतन करें।", duration: "5 मिनट" },
  },
];

/** Language-agnostic practice rows. */
export const sadhanaPractices = sadhanaPracticeDefs.map(({ en: _en, hi: _hi, ...row }, i) => ({
  ...row,
  sort_order: i,
}));

/** One row per (practice, language). */
export const sadhanaPracticeTranslations = sadhanaPracticeDefs.flatMap((p) =>
  (["en", "hi"] as const).map((lang) => ({ practice_slug: p.slug, lang, ...p[lang] })),
);

// Contemplation cue cards for the timed practices, paced evenly across the
// session. `weight` is the step's relative share of the session; cards advance
// automatically as the timer crosses each boundary.
type GuidanceCard = { slug: string; weight: number } & Localised<{ heading: string; body: string }>;

const guidanceCards: GuidanceCard[] = [
  // ── Samayik — a guided equanimity sit (10 min) ─────────────────────────
  {
    slug: "samayik", weight: 2,
    en: {
      heading: "Settle in",
      body: "Sit upright and still — cross-legged on the floor or on a chair, spine easy, hands resting in the lap. Lower or close the eyes. Take three slow breaths; with each out-breath, set down the task, the worry, the hurry you walked in with. For these minutes you have nowhere else to be.",
    },
    hi: {
      heading: "स्थिर होकर बैठें",
      body: "सीधे और स्थिर बैठें — भूमि पर पालथी मारकर या कुर्सी पर, रीढ़ सहज, हाथ गोद में। आँखें झुका लें या बंद कर लें। तीन धीमी साँसें लें; हर श्वास छोड़ते हुए वह काम, वह चिंता, वह जल्दबाज़ी छोड़ दें जो आप साथ लाए थे। इन कुछ मिनटों में आपको और कहीं नहीं जाना है।",
    },
  },
  {
    slug: "samayik", weight: 1,
    en: {
      heading: "Take the vow — Karemi Bhante",
      body: "Inwardly take the sāmāyika vow: for this period I withdraw from harmful activity of body, speech and mind — I will not do it, cause it, or approve it. From here, treat this time as sacred and unhurried.",
    },
    hi: {
      heading: "व्रत लें — करेमि भंते",
      body: "मन ही मन सामायिक व्रत लें: इस अवधि तक मैं मन, वचन और काया की सावद्य प्रवृत्ति से विरत होता हूँ — न स्वयं करूँगा, न कराऊँगा, न करते हुए का अनुमोदन करूँगा। अब इस समय को पवित्र और अनहड़ मानकर बिताएँ।",
    },
  },
  {
    slug: "samayik", weight: 4,
    en: {
      heading: "Rest in equanimity — samatā",
      body: "Let the breath move on its own. Thoughts, sounds and sensations will arise — meet each the same way: notice it, let it be, return to the breath. No chasing the pleasant, no pushing away the unpleasant. This even, unshaken regard for whatever comes is samatā — the heart of sāmāyika.",
    },
    hi: {
      heading: "समता में स्थिर रहें",
      body: "साँस को अपने आप चलने दें। विचार, ध्वनियाँ और संवेदनाएँ उठेंगी — हर एक से एक ही भाव से मिलें: उसे देखें, रहने दें, साँस पर लौट आएँ। प्रिय के पीछे न भागें, अप्रिय को न धकेलें। जो भी आए उसके प्रति यह सम, अविचल भाव ही समता है — सामायिक का सार।",
    },
  },
  {
    slug: "samayik", weight: 2,
    en: {
      heading: "Friendliness to all beings — maitrī",
      body: "Silently offer: may all beings be at peace; may I be a friend to every living thing. Bring to mind someone you love, then someone neutral, then someone difficult — and something small: an insect, a bird. Wish each the same freedom from harm.",
    },
    hi: {
      heading: "सब जीवों से मैत्री",
      body: "मौन भाव से कहें: सभी जीव शांति में रहें; मैं हर प्राणी का मित्र बनूँ। किसी प्रिय व्यक्ति को स्मरण करें, फिर किसी उदासीन को, फिर किसी कठिन को — और किसी छोटे जीव को: एक कीट, एक पक्षी। हर एक के लिए वही अभय-भाव भावें।",
    },
  },
  {
    slug: "samayik", weight: 1,
    en: {
      heading: "Conclude and carry it",
      body: "Gently release the vow. Notice how the mind feels now — a little quieter, a little wider. Bow inwardly. As you rise, carry this steadiness into the very next thing you do.",
    },
    hi: {
      heading: "समापन करें और साथ ले जाएँ",
      body: "धीरे से व्रत का विसर्जन करें। अनुभव करें कि मन अब कैसा है — कुछ अधिक शांत, कुछ अधिक विस्तृत। मन ही मन नमन करें। उठते समय इस स्थिरता को अपने अगले ही कार्य में साथ ले जाएँ।",
    },
  },

  // ── Khāyotsarga — abandonment of the body (8 min) ─────────────────────
  {
    slug: "khayotsarga", weight: 2,
    en: {
      heading: "Become still",
      body: "Stand with feet slightly apart and arms hanging loose, or sit unmoving. From this moment the body does not move at all — no shifting, no scratching. Let the eyes soften and the face relax.",
    },
    hi: {
      heading: "पूर्ण स्थिर हो जाएँ",
      body: "पैरों में थोड़ी दूरी रखकर और भुजाएँ ढीली छोड़कर खड़े हों, या निश्चल बैठें। इस क्षण से शरीर बिल्कुल नहीं हिलेगा — न करवट, न खुजलाना। आँखें कोमल करें और चेहरा शिथिल होने दें।",
    },
  },
  {
    slug: "khayotsarga", weight: 3,
    en: {
      heading: "Release the body, part by part",
      body: "Move attention slowly from the crown downward: forehead, jaw, shoulders, arms, chest, belly, hips, legs, feet. At each place notice any gripping and let it go. Whatever sensation stays — warmth, ache, tingling — simply allow it. The body is an instrument, not the self.",
    },
    hi: {
      heading: "अंग-अंग शिथिल करें",
      body: "ध्यान को धीरे-धीरे शिखा से नीचे की ओर ले जाएँ: ललाट, जबड़ा, कंधे, बाँहें, छाती, पेट, कमर, टाँगें, पैर। हर स्थान पर किसी भी कसाव को देखें और छोड़ दें। जो संवेदना बनी रहे — गर्मी, पीड़ा, झनझनाहट — उसे बस होने दें। शरीर एक साधन है, स्वयं नहीं।",
    },
  },
  {
    slug: "khayotsarga", weight: 2,
    en: {
      heading: "Rest in the one who knows",
      body: "Beneath every sensation there is awareness itself — the knower, untouched by comfort or discomfort. Let attention settle there and rest: abandoning the body (kāya-utsarga) without abandoning alertness.",
    },
    hi: {
      heading: "जानने वाले में विश्राम",
      body: "हर संवेदना के नीचे चेतना स्वयं है — जानने वाला, सुख या दुःख से अछूता। ध्यान को वहीं स्थिर होकर विश्राम करने दें: सजगता को छोड़े बिना देह का त्याग (काय-उत्सर्ग)।",
    },
  },
  {
    slug: "khayotsarga", weight: 1,
    en: {
      heading: "Return",
      body: "Slowly bring back small movement — fingers, toes, a slightly deeper breath. Open the eyes. Rise without haste, keeping a thread of that stillness with you.",
    },
    hi: {
      heading: "वापस लौटें",
      body: "धीरे-धीरे छोटी हलचल वापस लाएँ — उँगलियाँ, पैर की अंगुलियाँ, थोड़ी गहरी साँस। आँखें खोलें। बिना जल्दबाज़ी उठें, उस स्थिरता का एक सूत्र अपने साथ रखते हुए।",
    },
  },

  // ── Anupreksha — the twelve reflections / bhāvanā (12 min) ────────────
  ...(
    [
      ["Anitya — impermanence", "All that is gathered will scatter. Possessions, roles, the body itself — every form is passing. Hold nothing as though it will stay.",
        "अनित्य — अनित्यता", "जो कुछ एकत्र किया गया है वह बिखर जाएगा। संपत्ति, पद, यह शरीर तक — हर रूप क्षणभंगुर है। किसी को भी ऐसे न पकड़ें मानो वह स्थिर रहेगा।"],
      ["Aśaraṇa — no refuge", "Wealth, status and relationships cannot shield the soul from the fruit of its karma. Only right faith, knowledge and conduct are a true refuge.",
        "अशरण — कोई शरण नहीं", "धन, प्रतिष्ठा और संबंध आत्मा को उसके कर्म-फल से नहीं बचा सकते। केवल सम्यक् दर्शन, ज्ञान और चारित्र ही सच्ची शरण हैं।"],
      ["Saṁsāra — the cycle", "The soul has wandered countless lives through every state of being — high and low, human and animal. Feel the wish to be free of the wheel.",
        "संसार — भवचक्र", "आत्मा अनगिनत जन्मों में हर गति से भटकती रही है — ऊँची और नीची, मनुष्य और तिर्यंच। इस चक्र से मुक्त होने की भावना जगाएँ।"],
      ["Ekatva — aloneness", "The soul acts alone and reaps alone. No one else can carry its karma or walk its path for it.",
        "एकत्व — अकेलापन", "आत्मा अकेली कर्म करती है और अकेली ही फल भोगती है। उसका कर्म कोई और नहीं ढो सकता, न उसका मार्ग कोई और चल सकता है।"],
      ["Anyatva — separateness", "I am not this body, not these thoughts, not these people around me. The knowing self is distinct from all of it.",
        "अन्यत्व — भिन्नता", "मैं यह शरीर नहीं, ये विचार नहीं, ये आसपास के लोग नहीं हूँ। जानने वाली आत्मा इन सबसे भिन्न है।"],
      ["Aśuci — the body's impurity", "The body is sustained by and returns to impurity. Care for it as a vehicle, without mistaking it for the self.",
        "अशुचि — देह की अशुचिता", "शरीर अशुचि से पुष्ट होता है और अशुचि में ही लौट जाता है। इसे एक वाहन की भाँति सँभालें, इसे आत्मा न समझें।"],
      ["Āsrava — inflow of karma", "Attachment, aversion and heedlessness draw karma to the soul. Watch honestly where they arose in you today.",
        "आस्रव — कर्म का प्रवाह", "राग, द्वेष और प्रमाद आत्मा की ओर कर्म खींचते हैं। ईमानदारी से देखें कि आज ये आप में कहाँ उठे।"],
      ["Saṁvara — stopping the inflow", "Restraint, mindfulness and vows close the gates through which karma enters. Resolve to guard one of them today.",
        "संवर — प्रवाह को रोकना", "संयम, जागरूकता और व्रत उन द्वारों को बंद करते हैं जिनसे कर्म प्रवेश करता है। आज उनमें से एक की रक्षा का संकल्प लें।"],
      ["Nirjarā — shedding karma", "Hardship met with patience, and voluntary austerity, wear away karma already bound. Meet difficulty as purification, not punishment.",
        "निर्जरा — कर्म का क्षय", "धैर्य से सही गई कठिनाई और स्वेच्छा से किया तप पहले से बँधे कर्म को क्षीण करते हैं। कठिनाई को दंड नहीं, शुद्धि मानकर स्वीकारें।"],
      ["Loka — the universe", "Reflect on the vast, ordered cosmos and the soul's small place moving through it, life after life.",
        "लोक — विश्व", "विशाल, सुव्यवस्थित लोक और उसमें जन्म-जन्म गति करती आत्मा के लघु स्थान पर चिंतन करें।"],
      ["Bodhidurlabha — rare insight", "A human birth, hearing the true teaching, and the will to practise it are rare together. Do not waste this meeting.",
        "बोधिदुर्लभ — दुर्लभ बोध", "मनुष्य जन्म, सच्चे धर्म का श्रवण और उसे आचरण में लाने की इच्छा — इनका एक साथ मिलना दुर्लभ है। इस संयोग को व्यर्थ न जाने दें।"],
      ["Dharma — the path", "Ahiṁsā, truth and non-attachment are the raft across. Take refuge in the path itself and in those who walk it.",
        "धर्म — मार्ग", "अहिंसा, सत्य और अनासक्ति ही पार ले जाने वाली नौका हैं। मार्ग में और मार्ग पर चलने वालों में शरण लें।"],
    ] as const
  ).map(([eh, eb, hh, hb]) => ({
    slug: "anupreksha", weight: 1,
    en: { heading: eh, body: eb },
    hi: { heading: hh, body: hb },
  })),

  // ── Anupreksha (5 min) — contemplation of the soul ───────────────────
  {
    slug: "anupreksha-5", weight: 2,
    en: {
      heading: "The knower",
      body: "Turn attention inward to the one that is aware of these very words. That bare awareness — not the words, not the thinker — is the soul.",
    },
    hi: {
      heading: "जानने वाला",
      body: "ध्यान को भीतर उस ओर मोड़ें जो इन्हीं शब्दों को जान रहा है। वह निरा बोध — न शब्द, न विचारक — वही आत्मा है।",
    },
  },
  {
    slug: "anupreksha-5", weight: 2,
    en: {
      heading: "Untouched",
      body: "It was never born and will not die. Praise and blame, gain and loss, pass across it like weather across the sky, leaving no mark.",
    },
    hi: {
      heading: "अछूता",
      body: "वह न कभी जन्मा और न मरेगा। प्रशंसा और निंदा, लाभ और हानि उस पर आकाश में मौसम की भाँति गुज़र जाते हैं, कोई चिह्न नहीं छोड़ते।",
    },
  },
  {
    slug: "anupreksha-5", weight: 1,
    en: {
      heading: "Rest as that",
      body: "For the remaining moments, simply be the knowing. Nothing to fix, nothing to become. Rest here.",
    },
    hi: {
      heading: "उसी रूप में विश्राम",
      body: "शेष क्षणों में बस वह बोध बने रहें। न कुछ सुधारना, न कुछ बनना। यहीं विश्राम करें।",
    },
  },
];

const guidanceWithStepNo = guidanceCards.reduce<
  ({ id: string; practice_slug: string; step_no: number; weight: number } & Localised<{
    heading: string;
    body: string;
  }>)[]
>((acc, c) => {
  const step_no = acc.filter((r) => r.practice_slug === c.slug).length + 1;
  acc.push({
    id: `${c.slug}-${step_no}`,
    practice_slug: c.slug,
    step_no,
    weight: c.weight,
    en: c.en,
    hi: c.hi,
  });
  return acc;
}, []);

/** Language-agnostic guidance rows (id, practice, step, weight). */
export const sadhanaGuidance = guidanceWithStepNo.map(({ en: _en, hi: _hi, ...row }) => row);

/**
 * One row per (guidance card, language). `audio_path` is the object name in the
 * private `sadhana` Storage bucket — `<slug>-<NN>-<lang>.mp3`, zero-padded step
 * number — kept in sync with the files under `src/seed/audio/` that
 * `pnpm db:sadhana-audio` uploads.
 */
export const sadhanaGuidanceTranslations = guidanceWithStepNo.flatMap((g) =>
  (["en", "hi"] as const).map((lang) => ({
    guidance_id: g.id,
    lang,
    ...g[lang],
    audio_path: `${g.practice_slug}-${String(g.step_no).padStart(2, "0")}-${lang}.mp3`,
  })),
);

// Rotated one-per-day by the API. ⚠️ AI-drafted renderings — the Sanskrit
// terms and the *structure* (Das Lakṣaṇa, the twelve bhāvanā, core sūtra
// lines) are authentic; the English wording and attributions need a
// knowledgeable review. See REVIEW.md §5.
export const wisdomThoughts = [
  ["Parasparopagraho Jīvānām", "Souls render service to one another.", "Tattvārtha Sūtra 5.21"],
  ["Samyag-darśana-jñāna-cāritrāṇi mokṣa-mārgaḥ", "Right faith, right knowledge and right conduct together are the path to liberation.", "Tattvārtha Sūtra 1.1"],
  ["Ahiṁsā paramo dharmaḥ", "Non-violence is the highest dharma — in thought, in word, and in deed.", "Jain teaching"],
  ["Anekāntavāda", "Truth has many sides. Hold your view without gripping it, and listen for the rest.", "Jain teaching"],
  ["Aparigraha", "Freedom is needing less, not holding more.", "Jain teaching"],
  ["Micchāmi Dukkaḍaṁ", "May whatever wrong I have done be undone. Ask forgiveness, and give it freely.", "Pratikramaṇa"],

  // Das Lakṣaṇa — the ten supreme virtues.
  ["Uttama Kṣamā", "Supreme forgiveness: release the wrong before it takes root in you.", "Das Lakṣaṇa Dharma"],
  ["Uttama Mārdava", "Supreme humility: bend the ego before it breaks you.", "Das Lakṣaṇa Dharma"],
  ["Uttama Ārjava", "Supreme straightforwardness: let thought, word and deed say the same thing.", "Das Lakṣaṇa Dharma"],
  ["Uttama Śauca", "Supreme purity: the mind grows clear as wanting grows quiet.", "Das Lakṣaṇa Dharma"],
  ["Uttama Satya", "Supreme truth: say what is true and kind and needed — otherwise keep silence.", "Das Lakṣaṇa Dharma"],
  ["Uttama Saṁyama", "Supreme restraint: guard the senses, and spare every living thing.", "Das Lakṣaṇa Dharma"],
  ["Uttama Tapa", "Supreme austerity: choose a little less today, and be lighter for it.", "Das Lakṣaṇa Dharma"],
  ["Uttama Tyāga", "Supreme renunciation: give, and loosen the grip that was holding you.", "Das Lakṣaṇa Dharma"],
  ["Uttama Ākiñcanya", "Supreme non-attachment: use what you own without letting it own you.", "Das Lakṣaṇa Dharma"],
  ["Uttama Brahmacarya", "Supreme self-restraint: turn desire toward the self that does not fade.", "Das Lakṣaṇa Dharma"],

  // The twelve reflections (bhāvanā).
  ["Anitya Bhāvanā", "All that is gathered will scatter. Hold nothing as though it will stay.", "Twelve Reflections"],
  ["Aśaraṇa Bhāvanā", "Wealth and status cannot shield the soul. Right conduct is the only refuge.", "Twelve Reflections"],
  ["Ekatva Bhāvanā", "The soul comes alone and goes alone; its karma is carried by no one else.", "Twelve Reflections"],
  ["Anyatva Bhāvanā", "You are not the body, not the passing thoughts — you are the one who knows them.", "Twelve Reflections"],
  ["Āsrava Bhāvanā", "Attachment, aversion and heedlessness draw karma in. Watch where they arise.", "Twelve Reflections"],
  ["Saṁvara Bhāvanā", "Close one door to careless action today, and less harm flows in.", "Twelve Reflections"],
  ["Nirjarā Bhāvanā", "Hardship met with patience wears old karma away. Meet difficulty as purification.", "Twelve Reflections"],
  ["Bodhidurlabha Bhāvanā", "A human birth, the true teaching, and the will to practise rarely meet. Don't waste it.", "Twelve Reflections"],

  ["Kaṣāya-jaya", "Conquer anger with calm, pride with humility, deceit with honesty, greed with contentment.", "Uttarādhyayana Sūtra"],
  ["Appā so paramappā", "The self, once purified, is itself the Supreme. Seek it within.", "Jain teaching"],
].map(([transliteration, translation, source], i) => ({
  transliteration,
  translation,
  source,
  active: true,
  sort_order: i,
}));

export const libraryCategories = ["All", "Agam", "Tattva", "Stories", "Pravachan", "Life Lessons"].map(
  (name, i) => ({ name, sort_order: i }),
);

// Meditate ambience. audio_url is null until real licensed loops are added —
// see REVIEW.md §9. The app runs a silent timer for a null track.
export const meditationSounds = [
  ["silence", "Silence", "Just the timer and stillness.", null, false],
  ["navkar-chant", "Navkār Mantra", "A soft, slow looping chant of the Namaskāra Mantra.", null, true],
  ["aum", "Aum", "A steady tānpurā-like drone to settle the mind.", null, true],
  ["temple-bells", "Temple Bells", "Distant bells and the hush of a derāsar.", null, true],
  ["flowing-water", "Flowing Water", "A quiet stream over stones.", null, true],
  ["gentle-rain", "Gentle Rain", "Soft, even rainfall.", null, true],
].map(([slug, title, description, audio_url, loop], i) => ({
  slug,
  title,
  description,
  audio_url,
  loop,
  sort_order: i,
}));

export const featuredScriptures = [{ title: "Tattvartha Sutra", author: "by Umaswati", sort_order: 0 }];

export const coreBeliefs = [
  { kind: "essence", slug: "ahimsa", icon: "lotus", title: "Ahimsa", description: "Non-violence in thought, word and action" },
  { kind: "essence", slug: "anekantavada", icon: "anekant", title: "Anekantavada", description: "Multiple perspectives, unlimited truth" },
  { kind: "essence", slug: "aparigraha", icon: "aparigraha", title: "Aparigraha", description: "Non-possessiveness, freedom from greed" },
  { kind: "essence", slug: "satya", icon: "satya", title: "Satya", description: "Truthfulness in all dimensions" },
  { kind: "essence", slug: "brahmacharya", icon: "brahmacharya", title: "Brahmacharya", description: "Self-restraint and purity in conduct" },
  { kind: "practice", slug: "samyak-darshan", icon: "satya", title: "Samyak Darshan", description: "Right Faith" },
  { kind: "practice", slug: "samyak-gyan", icon: "book", title: "Samyak Gyan", description: "Right Knowledge" },
  { kind: "practice", slug: "samyak-charitra", icon: "hand", title: "Samyak Charitra", description: "Right Conduct" },
  { kind: "practice", slug: "tap-sadhana", icon: "flame", title: "Tap & Sadhana", description: "Discipline & Austerity" },
  { kind: "practice", slug: "dhyana", icon: "meditate", title: "Dhyana", description: "Meditation & Inner Awareness" },
].map((row, i) => ({ ...row, sort_order: i }));

export const continueReading = [
  { title: "Uttaradhyayana Sutra", chapter: "Chapter 2", time_left: "12 min left", sort_order: 0 },
];

export const calendarEvents = [
  { title: "Paryushan", description: "8 days of reflection and purification", event_date: null },
  { title: "Mahavir Jayanti", description: "Celebrate the birth of Lord Mahavir", event_date: null },
  { title: "Ayambil Oli", description: "Austerity with devotion and discipline", event_date: null },
  { title: "Das Lakshan", description: "10 virtues. 10 days. Infinite growth.", event_date: null },
].map((row, i) => ({ ...row, sort_order: i }));

// "Living Today" pool for Today's significance card (added 2026-09-14) —
// shown when today isn't a known calendar occasion (calendarEvents above
// have no real dates yet). Rotates the same way wisdomThoughts does.
// ⚠️ AI-drafted, unverified — see REVIEW.md.
// `practice_ref`, added 2026-09-16, makes the card tappable when a real
// in-app practice genuinely fits the tip — left null rather than forced
// when nothing fits well (same "closest fit or omit" rule Ask Jainam's
// guru.ts uses for its own suggestions).
export const dailyGuidance = [
  { title: "Practice Ahimsa in Speech", text: "Before you speak today, pause and ask whether your words will help or harm. A single gentle word can ease someone's whole day.", practice_ref: null },
  { title: "Notice One Attachment", text: "Notice one small thing you're gripping tightly today — an opinion, an outcome, a possession — and practice holding it a little more loosely.", practice_ref: "anupreksha" },
  { title: "See Another's Truth", text: "Someone will see things differently than you today. Anekāntavāda invites you to hold your own view lightly and truly hear theirs.", practice_ref: null },
  { title: "Eat With Awareness", text: "Let one meal today be eaten slowly and mindfully, in gratitude for the life that sustains your own.", practice_ref: null },
  { title: "Forgive Something Small", text: "Carry less into tomorrow — silently forgive one small irritation before the day ends.", practice_ref: "pratikraman" },
  { title: "Let Silence Serve the Truth", text: "Satya isn't only about not lying. Today, notice when a kind silence serves the truth better than a careless word.", practice_ref: null },
  { title: "Walk Gently", text: "Move through today with a little more care for the small lives around you — a plant, an insect, a stranger's feelings.", practice_ref: null },
  { title: "Release One Thing", text: "Aparigraha: give away or let go of one thing today that you no longer need, and notice how much lighter it feels.", practice_ref: "khayotsarga" },
  { title: "Sit in Silence", text: "Even five quiet minutes today, free of screens and speech, can return you to your center.", practice_ref: "meditate" },
  { title: "Practice Gratitude", text: "Before you sleep tonight, name three things today that supported your soul's journey.", practice_ref: null },
].map((row, i) => ({ ...row, active: true, for_date: null, sort_order: i }));

export const pratikramanTypes = [
  { slug: "devasi", name: "Devasi", cadence: "Every evening", blurb: "Repentance for the transgressions of the day just passed.", content_ready: true },
  { slug: "rai", name: "Rāi", cadence: "At dawn", blurb: "Repentance for the transgressions of the night.", content_ready: false },
  { slug: "pakkhi", name: "Pakkhī", cadence: "Every fortnight", blurb: "The fortnightly review, adding the Pakkhī Sūtra and 1½-month renunciation.", content_ready: false },
  { slug: "chaumasi", name: "Chaumāsī", cadence: "Every four months", blurb: "The seasonal pratikramaṇa at the close of each cāturmāsa.", content_ready: false },
  { slug: "samvatsari", name: "Sāṃvatsarī", cadence: "Once a year (Paryuṣaṇ)", blurb: "The annual pratikramaṇa — the year's accounting, with the Bārasā Sūtra.", content_ready: false },
].map((row, i) => ({ ...row, sort_order: i }));

export const sixAvashyaka = [
  { num: 1, name: "Sāmāyika", gloss: "Establishing equanimity toward all beings" },
  { num: 2, name: "Chaturviṃśati-stava", gloss: "Praise of the twenty-four Tīrthaṅkaras (Logassa)" },
  { num: 3, name: "Vandana", gloss: "Obeisance to the guru (Khamāsamaṇo, Suguru-vandana)" },
  { num: 4, name: "Pratikramaṇa", gloss: "The confession proper — Vandittu Sūtra and the atichār of the 12 vows" },
  { num: 5, name: "Kāyotsarga", gloss: "Standing meditation, 'abandoning the body', measured in Logassa" },
  { num: 6, name: "Pratyākhyāna", gloss: "Renunciation and vows for the period ahead" },
];

type StepSeed = (typeof briefPratikraman)[number];

const parentRow = (s: StepSeed, i: number, length: "brief" | "complete") => ({
  id: s.id,
  length,
  step_no: i + 1,
  phase: s.phase,
  sort_order: i + 1,
});

const translationRows = (s: StepSeed) =>
  (["en", "hi"] as const).map((lang) => ({
    step_id: s.id,
    lang,
    title: s[lang].title,
    instruction: s[lang].instruction,
    recitation: s[lang].recitation ?? null,
  }));

const allSteps: [StepSeed, number, "brief" | "complete"][] = [
  ...briefPratikraman.map((s, i) => [s, i, "brief"] as [StepSeed, number, "brief"]),
  ...completePratikraman.map((s, i) => [s, i, "complete"] as [StepSeed, number, "complete"]),
];

/** Language-agnostic parent rows. */
export const pratikramanSteps = allSteps.map(([s, i, len]) => parentRow(s, i, len));

/** One row per (step, language) — see the i18n-normalize migration. */
export const pratikramanStepTranslations = allSteps.flatMap(([s]) => translationRows(s));

// ⚠️ Illustrative only — REVIEW.md §3.
export const kundliLifeThemes = [
  { title: "Spiritual Growth", value: "Strong" },
  { title: "Detachment", value: "Moderate" },
  { title: "Relationships", value: "Learning" },
  { title: "Health", value: "Moderate" },
].map((row, i) => ({ ...row, sort_order: i }));

export const kundliGuidance = [
  {
    status: "Favorable",
    note: "A good day for reflection, study of scripture, and quiet service to others.",
    remedy: "Recite the Navkar Mantra 27 times at sunrise, facing east.",
    sort_order: 0,
  },
];

// Opening "Ask Jainam" exchange shown to a user with no history.
// ⚠️ Sanskrit unverified — REVIEW.md §2.
export const askJainamSeedMessages = [
  {
    role: "user",
    text: "I feel restless and anxious. How can I find peace?",
    sanskrit_text: null,
    sanskrit_transliteration: null,
    sanskrit_translation: null,
    suggested_title: null,
    suggested_description: null,
    suggested_practice: null,
    suggested_bhajan: null,
    sort_order: 0,
  },
  {
    role: "guru",
    text: "Restlessness arises from attachment and expectation. Observe your thoughts without judgment. Bring your attention back to the present moment. Practice samyak dhyan (right meditation).",
    sanskrit_text: "समता सर्वत्र भूयात्",
    sanskrit_transliteration: "Samata sarvatra bhuyat",
    sanskrit_translation: "Let equanimity prevail everywhere.",
    suggested_title: "5 min Anupreksha",
    suggested_description: "Contemplate the nature of the soul.",
    suggested_practice: "anupreksha",
    suggested_bhajan: null,
    sort_order: 1,
  },
];
