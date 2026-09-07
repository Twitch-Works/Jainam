// ⚠️  Pratikramaṇa steps — AI-drafted scaffold, unverified. See REVIEW.md §1.
//     The Hindi translations here are machine-drafted and MUST be checked by a
//     knowledgeable Śvetāmbar practitioner before they are treated as correct.
import type { PratikramanPhase } from "@jainam/shared";

type StepText = { title: string; instruction: string; recitation?: string };
export type PratikramanStepSeed = {
  id: string;
  phase: PratikramanPhase;
  en: StepText;
  hi: StepText;
};

// ── Shared recitations ──────────────────────────────────────────────────────
const NAVKAR = {
  en:
    "Namo Arihantāṇaṁ · Namo Siddhāṇaṁ · Namo Āyariyāṇaṁ · Namo Uvajjhāyāṇaṁ · " +
    "Namo Loe Savva-sāhūṇaṁ · Eso pañca-namokkāro, savva-pāva-ppaṇāsaṇo, " +
    "maṅgalāṇaṁ ca savvesiṁ, paḍhamaṁ havai maṅgalaṁ.",
  hi:
    "णमो अरिहंताणं · णमो सिद्धाणं · णमो आयरियाणं · णमो उवज्झायाणं · " +
    "णमो लोए सव्वसाहूणं · एसो पंच णमुक्कारो, सव्वपावप्पणासणो · " +
    "मंगलाणं च सव्वेसिं, पढमं हवइ मंगलं॥",
};

const KHAMEMI = {
  en: "Khāmemi savva-jīve, savve jīvā khamantu me · mittī me savva-bhūesu, veraṁ majjha na keṇaī.",
  hi: "खामेमि सव्वजीवे, सव्वे जीवा खमंतु मे · मित्ती मे सव्वभूएसु, वेरं मज्झ न केणई॥",
};

const LOGASSA = {
  en: "Logassa ujjoyagare, dhamma-titthayare jiṇe · arihaṁte kittaïssaṁ, chauvīsaṁ pi kevalī… (opening only — verify full text)",
  hi: "लोगस्स उज्जोयगरे, धम्मतित्थयरे जिणे · अरिहंते कित्तइस्सं, चउवीसं पि केवली… (केवल आरंभिक पंक्ति — पूर्ण पाठ सत्यापित करें)",
};

const KAREMI = {
  en: "Karemi bhante! sāmāiyaṁ, sāvajjaṁ jogaṁ paccakkhāmi… (opening only — verify full text)",
  hi: "करेमि भंते! सामाइयं, सावज्जं जोगं पच्चक्खामि… (केवल आरंभिक पंक्ति — पूर्ण पाठ सत्यापित करें)",
};

/**
 * Complete Version — 48 steps: a summary-level walk-through of the full evening
 * pratikramaṇa. Traditional recitation has more discrete sūtras; some are
 * grouped here.
 */
export const completePratikraman: PratikramanStepSeed[] = [
  {
    id: "c01",
    phase: "Preparation",
    en: {
      title: "Navkār Mantra",
      instruction: "Sit facing east or north. Recite the Namaskāra Mantra three times, settling the mind.",
      recitation: NAVKAR.en,
    },
    hi: {
      title: "नवकार मंत्र",
      instruction: "पूर्व या उत्तर की ओर मुख करके बैठें। मन को स्थिर करते हुए नमस्कार मंत्र का तीन बार पाठ करें।",
      recitation: NAVKAR.hi,
    },
  },
  {
    id: "c02",
    phase: "Preparation",
    en: {
      title: "Panchindiya Sutra",
      instruction: "Establish the guru (sthāpanā) by reciting the Panchindiya sūtra, which enumerates the 36 qualities of an ācārya.",
    },
    hi: {
      title: "पंचिंदिय सूत्र",
      instruction: "पंचिंदिय सूत्र का पाठ करके गुरु की स्थापना करें; यह सूत्र आचार्य के छत्तीस गुणों का वर्णन करता है।",
    },
  },
  {
    id: "c03",
    phase: "Preparation",
    en: {
      title: "Khamāsamaṇa",
      instruction: "Offer obeisance — 'Icchāmi khamāsamaṇo…' — bowing with the five-limbed praṇāma.",
    },
    hi: {
      title: "खमासमण",
      instruction: "'इच्छामि खमासमणो…' कहते हुए पंचांग प्रणिपात के साथ वंदना करें।",
    },
  },
  {
    id: "c04",
    phase: "Preparation",
    en: {
      title: "Icchakāra Sutra",
      instruction: "Inquire respectfully after the well-being (sukha-sātā) of the guru.",
    },
    hi: {
      title: "इच्छकार सूत्र",
      instruction: "गुरु की सुख-साता (कुशल-क्षेम) विनयपूर्वक पूछें।",
    },
  },
  {
    id: "c05",
    phase: "Preparation",
    en: {
      title: "Abbhuṭṭhio Sutra",
      instruction: "Seek forgiveness from the guru for any disrespect in thought, word or deed.",
    },
    hi: {
      title: "अब्भुट्ठिओ सूत्र",
      instruction: "मन, वचन और काया से हुई किसी भी अविनय के लिए गुरु से क्षमा माँगें।",
    },
  },
  {
    id: "c06",
    phase: "Sāmāyika",
    en: {
      title: "Iriyāvahiyaṃ Sutra",
      instruction: "Repent harm caused to living beings while walking, standing or moving during the day (iryāpathikī pratikramaṇa).",
    },
    hi: {
      title: "इरियावहियं सूत्र",
      instruction: "दिन में चलते, खड़े होते या हिलते-डुलते हुए जीवों को हुई पीड़ा का प्रतिक्रमण करें (ईर्यापथिकी प्रतिक्रमण)।",
    },
  },
  {
    id: "c07",
    phase: "Sāmāyika",
    en: {
      title: "Tassa Uttarī Sutra",
      instruction: "Resolve to further purify the soul through repentance, self-criticism and renunciation of faults.",
    },
    hi: {
      title: "तस्स उत्तरी सूत्र",
      instruction: "प्रायश्चित्त, आत्म-निंदा और दोषों के त्याग द्वारा आत्मा को और अधिक शुद्ध करने का संकल्प करें।",
    },
  },
  {
    id: "c08",
    phase: "Sāmāyika",
    en: {
      title: "Annattha Sutra",
      instruction: "Acknowledge the involuntary bodily exceptions (breath, cough, etc.) permitted during Kāyotsarga.",
    },
    hi: {
      title: "अन्नत्थ सूत्र",
      instruction: "कायोत्सर्ग के दौरान अनुमत अनैच्छिक शारीरिक अपवादों (श्वास, खाँसी आदि) को स्वीकार करें।",
    },
  },
  {
    id: "c09",
    phase: "Sāmāyika",
    en: {
      title: "Kāyotsarga — one Logassa",
      instruction: "Stand still in kāyotsarga, silently contemplating one Logassa up to 'chandesu nimmalayarā'.",
    },
    hi: {
      title: "कायोत्सर्ग — एक लोगस्स",
      instruction: "कायोत्सर्ग में स्थिर खड़े होकर 'चंदेसु निम्मलयरा' तक एक लोगस्स का मौन चिंतन करें।",
    },
  },
  {
    id: "c10",
    phase: "Sāmāyika",
    en: {
      title: "Logassa Sutra",
      instruction: "Recite the Logassa aloud — praise of the twenty-four Tīrthaṅkaras (Chauvīsattho, the 2nd Āvaśyaka).",
      recitation: LOGASSA.en,
    },
    hi: {
      title: "लोगस्स सूत्र",
      instruction: "लोगस्स का स्वर से पाठ करें — चौबीस तीर्थंकरों की स्तुति (चउवीसत्थो, दूसरा आवश्यक)।",
      recitation: LOGASSA.hi,
    },
  },
  {
    id: "c11",
    phase: "Sāmāyika",
    en: {
      title: "Karemi Bhante Sutra",
      instruction: "Take the Sāmāyika vow — renouncing sinful activity for the duration of the rite.",
      recitation: KAREMI.en,
    },
    hi: {
      title: "करेमि भंते सूत्र",
      instruction: "सामायिक व्रत ग्रहण करें — क्रिया की अवधि तक सावद्य (पापयुक्त) प्रवृत्ति का त्याग।",
      recitation: KAREMI.hi,
    },
  },
  {
    id: "c12",
    phase: "Sāmāyika",
    en: {
      title: "Sāmāyika Paṭha",
      instruction: "Recite 'Sāmāiya-vaya-jutto…', affirming equanimity toward all beings.",
    },
    hi: {
      title: "सामायिक पाठ",
      instruction: "'सामाइय-वय-जुत्तो…' का पाठ करें, सभी जीवों के प्रति समभाव की पुष्टि करते हुए।",
    },
  },
  {
    id: "c13",
    phase: "Chaturviṃśati-stava",
    en: {
      title: "Jaṅkiṃci Sutra",
      instruction: "Offer homage to all Jina shrines and images across the three worlds.",
    },
    hi: {
      title: "जंकिंचि सूत्र",
      instruction: "तीनों लोकों में स्थित समस्त जिन-चैत्यों और प्रतिमाओं को वंदना करें।",
    },
  },
  {
    id: "c14",
    phase: "Chaturviṃśati-stava",
    en: {
      title: "Namuṭṭhuṇaṃ (Śakrastava)",
      instruction: "Recite the 33-fold praise of the Arihanta as offered by Śakra (Indra).",
    },
    hi: {
      title: "नमुत्थुणं (शक्रस्तव)",
      instruction: "शक्र (इंद्र) द्वारा की गई अरिहंत की तैंतीस प्रकार की स्तुति का पाठ करें।",
    },
  },
  {
    id: "c15",
    phase: "Chaturviṃśati-stava",
    en: {
      title: "Jāvanti Cheiāiṃ",
      instruction: "Bow to all Jina images in every direction.",
    },
    hi: {
      title: "जावंति चेइआइं",
      instruction: "सभी दिशाओं में स्थित समस्त जिन-प्रतिमाओं को नमन करें।",
    },
  },
  {
    id: "c16",
    phase: "Chaturviṃśati-stava",
    en: {
      title: "Jāvanta Kevi Sāhū",
      instruction: "Bow to all sādhus and sādhvīs practising right conduct.",
    },
    hi: {
      title: "जावंत केवि साहू",
      instruction: "सम्यक् चारित्र का पालन करने वाले समस्त साधु-साध्वियों को नमन करें।",
    },
  },
  {
    id: "c17",
    phase: "Chaturviṃśati-stava",
    en: {
      title: "Namo'rhat & Stavan",
      instruction: "Recite 'Namo'rhat-siddhācāryopādhyāya-sarva-sādhubhyaḥ' and a stavan in praise of the Jina.",
    },
    hi: {
      title: "नमोऽर्हत् एवं स्तवन",
      instruction: "'नमोऽर्हत्-सिद्धाचार्योपाध्याय-सर्वसाधुभ्यः' तथा जिनेश्वर की स्तुति में एक स्तवन का पाठ करें।",
    },
  },
  {
    id: "c18",
    phase: "Chaturviṃśati-stava",
    en: {
      title: "Uvasaggaharaṃ Stotra",
      instruction: "Recite the Uvasaggaharaṃ Stotra to Pārśvanātha for removal of obstacles.",
    },
    hi: {
      title: "उवसग्गहरं स्तोत्र",
      instruction: "विघ्नों के निवारण हेतु पार्श्वनाथ को समर्पित उवसग्गहरं स्तोत्र का पाठ करें।",
    },
  },
  {
    id: "c19",
    phase: "Chaturviṃśati-stava",
    en: {
      title: "Jaya Vīyarāya Sutra",
      instruction: "Pray for detachment, right conduct and eventual liberation ('prārthanā sūtra').",
    },
    hi: {
      title: "जय वीयराय सूत्र",
      instruction: "वैराग्य, सम्यक् चारित्र और अंततः मोक्ष की प्रार्थना करें ('प्रार्थना सूत्र')।",
    },
  },
  {
    id: "c20",
    phase: "Pratikramaṇa",
    en: {
      title: "Karemi Bhante (for the day)",
      instruction: "Re-establish the vow, now directed at repentance for the day just passed (devasiaṃ).",
    },
    hi: {
      title: "करेमि भंते (दैवसिक हेतु)",
      instruction: "अभी बीते दिन के प्रतिक्रमण हेतु व्रत को पुनः स्थापित करें (देवसिअं)।",
    },
  },
  {
    id: "c21",
    phase: "Pratikramaṇa",
    en: {
      title: "Icchāmi Ṭhāmi Kāussaggaṃ",
      instruction: "Declare the intention to stand in kāyotsarga to review the day's transgressions.",
    },
    hi: {
      title: "इच्छामि ठामि काउस्सग्गं",
      instruction: "दिन के दोषों के अवलोकन हेतु कायोत्सर्ग में खड़े होने का संकल्प घोषित करें।",
    },
  },
  {
    id: "c22",
    phase: "Pratikramaṇa",
    en: {
      title: "Tassa Uttarī & Annattha",
      instruction: "Repeat the purification resolve and the permitted-exceptions formula.",
    },
    hi: {
      title: "तस्स उत्तरी एवं अन्नत्थ",
      instruction: "शुद्धि का संकल्प तथा अनुमत अपवादों का सूत्र पुनः दोहराएँ।",
    },
  },
  {
    id: "c23",
    phase: "Kāyotsarga",
    en: {
      title: "Kāyotsarga — recollect the day",
      instruction: "Stand silently through two Logassa, honestly recalling faults of thought, speech and action since dawn.",
    },
    hi: {
      title: "कायोत्सर्ग — दिन का स्मरण",
      instruction: "दो लोगस्स तक मौन खड़े रहकर प्रातःकाल से हुए मन, वचन और काया के दोषों का सच्चाई से स्मरण करें।",
    },
  },
  {
    id: "c24",
    phase: "Chaturviṃśati-stava",
    en: {
      title: "Logassa (aloud)",
      instruction: "Complete the kāyotsarga by reciting the Logassa aloud.",
    },
    hi: {
      title: "लोगस्स (स्वर से)",
      instruction: "लोगस्स का स्वर से पाठ करके कायोत्सर्ग पूर्ण करें।",
    },
  },
  {
    id: "c25",
    phase: "Vandana",
    en: {
      title: "Dvādaśāvarta Vandana",
      instruction: "Offer the twelve-fold reverence to the guru with the 25 āvaśyaka (prescribed movements and pauses).",
    },
    hi: {
      title: "द्वादशावर्त वंदना",
      instruction: "पच्चीस आवश्यक (नियत मुद्राओं एवं विरामों) के साथ गुरु को द्वादशावर्त वंदना करें।",
    },
  },
  {
    id: "c26",
    phase: "Vandana",
    en: {
      title: "Seek permission to confess",
      instruction: "'Icchākāreṇa saṁdisaha bhagavan devasiaṁ āloiuṁ' — request leave to make the confession.",
    },
    hi: {
      title: "आलोचना की अनुमति",
      instruction: "'इच्छाकारेण संदिसह भगवन् देवसिअं आलोइउं' — आलोचना करने की अनुमति माँगें।",
    },
  },
  {
    id: "c27",
    phase: "Vandana",
    en: {
      title: "84-Lākh Jīvayoni",
      instruction: "Ask forgiveness of every class of living being (the 8.4 million yonis) harmed knowingly or unknowingly.",
      recitation: KHAMEMI.en,
    },
    hi: {
      title: "चौरासी लाख जीवयोनि",
      instruction: "जाने या अनजाने पीड़ित समस्त जीव-निकायों (चौरासी लाख योनियों) से क्षमा माँगें।",
      recitation: KHAMEMI.hi,
    },
  },
  {
    id: "c28",
    phase: "Vandana",
    en: {
      title: "Aṭhāra Pāpsthānak",
      instruction: "Repent the eighteen sinful activities (hiṁsā, mṛṣā, steya, … through mithyātva-śalya).",
    },
    hi: {
      title: "अठारह पापस्थानक",
      instruction: "अठारह पापस्थानकों (हिंसा, मृषा, स्तेय, … मिथ्यात्व-शल्य तक) का प्रतिक्रमण करें।",
    },
  },
  {
    id: "c29",
    phase: "Vandana",
    en: {
      title: "Sabbassavi Sutra",
      instruction: "Make the general confession of all ill-conceived, ill-spoken and ill-done acts of the day.",
    },
    hi: {
      title: "सव्वस्सवि सूत्र",
      instruction: "दिन में हुए दुश्चिंतित, दुर्भाषित और दुष्कृत सभी कार्यों की सामान्य आलोचना करें।",
    },
  },
  {
    id: "c30",
    phase: "Pratikramaṇa",
    en: {
      title: "Karemi Bhante (pratikramaṇa)",
      instruction: "Re-establish the vow to begin the formal repentance.",
    },
    hi: {
      title: "करेमि भंते (प्रतिक्रमण)",
      instruction: "औपचारिक प्रतिक्रमण आरंभ करने हेतु व्रत को पुनः स्थापित करें।",
    },
  },
  {
    id: "c31",
    phase: "Pratikramaṇa",
    en: {
      title: "Icchāmi Paḍikkamiuṃ",
      instruction: "Repeat the iryāpathikī repentance for harm caused while moving.",
    },
    hi: {
      title: "इच्छामि पडिक्कमिउं",
      instruction: "चलते-फिरते हुए हुई पीड़ा हेतु ईर्यापथिकी प्रतिक्रमण दोहराएँ।",
    },
  },
  {
    id: "c32",
    phase: "Pratikramaṇa",
    en: {
      title: "Vandittu Sutra",
      instruction: "Recite the Śrāvaka Pratikramaṇa Sūtra (Vandittu) — the principal confession covering the layperson's vows.",
    },
    hi: {
      title: "वंदित्तु सूत्र",
      instruction: "श्रावक प्रतिक्रमण सूत्र (वंदित्तु) का पाठ करें — गृहस्थ के व्रतों को समेटने वाली मुख्य आलोचना।",
    },
  },
  {
    id: "c33",
    phase: "Pratikramaṇa",
    en: {
      title: "Samyaktva — atichār",
      instruction: "Repent lapses in right faith: doubt (śaṅkā), craving for other paths (kāṅkṣā), disgust (vicikitsā), praise of the misguided, and their company.",
    },
    hi: {
      title: "सम्यक्त्व — अतिचार",
      instruction: "सम्यग् दर्शन के अतिचारों का प्रतिक्रमण करें: शंका, कांक्षा, विचिकित्सा, मिथ्यादृष्टि की प्रशंसा और उनका संसर्ग।",
    },
  },
  {
    id: "c34",
    phase: "Pratikramaṇa",
    en: {
      title: "1st Aṇuvrata — Ahiṁsā",
      instruction: "Repent transgressions of gross non-violence (Sthūla Prāṇātipāta Viramaṇa): binding, beating, mutilating, overloading, withholding food or water.",
    },
    hi: {
      title: "पहला अणुव्रत — अहिंसा",
      instruction: "स्थूल प्राणातिपात विरमण (स्थूल अहिंसा) के अतिचारों का प्रतिक्रमण: बाँधना, पीटना, अंग-छेदन, अधिक भार लादना, अन्न-जल रोकना।",
    },
  },
  {
    id: "c35",
    phase: "Pratikramaṇa",
    en: {
      title: "2nd Aṇuvrata — Satya",
      instruction: "Repent transgressions of truthfulness (Sthūla Mṛṣāvāda Viramaṇa): false counsel, betrayal of confidence, forgery, false testimony.",
    },
    hi: {
      title: "दूसरा अणुव्रत — सत्य",
      instruction: "स्थूल मृषावाद विरमण (सत्य) के अतिचारों का प्रतिक्रमण: मिथ्या उपदेश, विश्वासघात, कूटलेख, झूठी गवाही।",
    },
  },
  {
    id: "c36",
    phase: "Pratikramaṇa",
    en: {
      title: "3rd Aṇuvrata — Asteya",
      instruction: "Repent transgressions of non-stealing (Sthūla Adattādāna Viramaṇa): receiving stolen goods, smuggling, false weights, adulteration.",
    },
    hi: {
      title: "तीसरा अणुव्रत — अस्तेय",
      instruction: "स्थूल अदत्तादान विरमण (अस्तेय) के अतिचारों का प्रतिक्रमण: चोरी का माल लेना, तस्करी, खोटे तौल-माप, मिलावट।",
    },
  },
  {
    id: "c37",
    phase: "Pratikramaṇa",
    en: {
      title: "4th Aṇuvrata — Brahmacarya",
      instruction: "Repent transgressions of chastity / contentment with one's spouse (Svadāra-Santoṣa).",
    },
    hi: {
      title: "चौथा अणुव्रत — ब्रह्मचर्य",
      instruction: "ब्रह्मचर्य / स्वदार-संतोष के अतिचारों का प्रतिक्रमण करें।",
    },
  },
  {
    id: "c38",
    phase: "Pratikramaṇa",
    en: {
      title: "5th Aṇuvrata — Aparigraha",
      instruction: "Repent exceeding the self-set limits on wealth, land, goods, animals and dependents (Parigraha Parimāṇa).",
    },
    hi: {
      title: "पाँचवाँ अणुव्रत — अपरिग्रह",
      instruction: "धन, भूमि, वस्तु, पशु और आश्रितों की स्वयं निर्धारित सीमा के उल्लंघन (परिग्रह परिमाण) का प्रतिक्रमण करें।",
    },
  },
  {
    id: "c39",
    phase: "Pratikramaṇa",
    en: {
      title: "6th Vrata — Dik Parimāṇa",
      instruction: "Repent breaching the vowed limits on travel in each direction (1st guṇavrata).",
    },
    hi: {
      title: "छठा व्रत — दिक् परिमाण",
      instruction: "प्रत्येक दिशा में यात्रा की व्रत-सीमा के उल्लंघन (पहला गुणव्रत) का प्रतिक्रमण करें।",
    },
  },
  {
    id: "c40",
    phase: "Pratikramaṇa",
    en: {
      title: "7th Vrata — Bhogopabhoga Parimāṇa",
      instruction: "Repent transgressions in the limits on consumable and re-usable objects, and in livelihood (2nd guṇavrata).",
    },
    hi: {
      title: "सातवाँ व्रत — भोगोपभोग परिमाण",
      instruction: "भोग्य एवं उपभोग्य वस्तुओं तथा आजीविका की सीमा के अतिचारों (दूसरा गुणव्रत) का प्रतिक्रमण करें।",
    },
  },
  {
    id: "c41",
    phase: "Pratikramaṇa",
    en: {
      title: "8th Vrata — Anartha-daṇḍa Viramaṇa",
      instruction: "Repent purposeless harmful activity (3rd guṇavrata): idle malice, careless speech, supplying weapons, purposeless destruction.",
    },
    hi: {
      title: "आठवाँ व्रत — अनर्थदंड विरमण",
      instruction: "निष्प्रयोजन हिंसक प्रवृत्ति (तीसरा गुणव्रत) का प्रतिक्रमण: व्यर्थ दुर्भाव, असावधान वचन, शस्त्र देना, निरर्थक विनाश।",
    },
  },
  {
    id: "c42",
    phase: "Pratikramaṇa",
    en: {
      title: "9th Vrata — Sāmāyika",
      instruction: "Repent lapses in the practice of sāmāyika (1st śikṣāvrata): wandering mind, wrong speech, wrong action, inattention, forgetfulness.",
    },
    hi: {
      title: "नौवाँ व्रत — सामायिक",
      instruction: "सामायिक (पहला शिक्षाव्रत) के अभ्यास में हुई त्रुटियों का प्रतिक्रमण: मन का भटकना, दुर्वचन, दुष्क्रिया, अनवधान, स्मृति-भ्रंश।",
    },
  },
  {
    id: "c43",
    phase: "Pratikramaṇa",
    en: {
      title: "10th Vrata — Deśāvakāśika",
      instruction: "Repent breaching the daily narrowing of one's field of activity (2nd śikṣāvrata).",
    },
    hi: {
      title: "दसवाँ व्रत — देशावकाशिक",
      instruction: "अपनी प्रवृत्ति के क्षेत्र के दैनिक संकोच (दूसरा शिक्षाव्रत) के उल्लंघन का प्रतिक्रमण करें।",
    },
  },
  {
    id: "c44",
    phase: "Pratikramaṇa",
    en: {
      title: "11th–12th Vrata & Saṃlekhanā",
      instruction: "Repent lapses in Pauṣadha (3rd śikṣāvrata), Atithi-Saṃvibhāga — sharing with ascetics (4th śikṣāvrata) — and in the resolve of Saṃlekhanā.",
    },
    hi: {
      title: "ग्यारहवाँ–बारहवाँ व्रत एवं संलेखना",
      instruction: "पौषध (तीसरा शिक्षाव्रत), अतिथि-संविभाग — साधुओं को दान (चौथा शिक्षाव्रत) — तथा संलेखना के संकल्प में हुई त्रुटियों का प्रतिक्रमण करें।",
    },
  },
  {
    id: "c45",
    phase: "Kāyotsarga",
    en: {
      title: "Kāyotsarga — cāritra śuddhi",
      instruction: "Stand through two Logassa for purification of conduct.",
    },
    hi: {
      title: "कायोत्सर्ग — चारित्र शुद्धि",
      instruction: "चारित्र की शुद्धि हेतु दो लोगस्स तक खड़े रहें।",
    },
  },
  {
    id: "c46",
    phase: "Kāyotsarga",
    en: {
      title: "Kāyotsarga — jñāna & darśana",
      instruction: "Kāyotsarga with Śruta-devatā and Kṣetra-devatā stuti, for right knowledge and the welfare of the assembly.",
    },
    hi: {
      title: "कायोत्सर्ग — ज्ञान एवं दर्शन",
      instruction: "सम्यग् ज्ञान तथा सभा के कल्याण हेतु श्रुत-देवता एवं क्षेत्र-देवता की स्तुति सहित कायोत्सर्ग।",
    },
  },
  {
    id: "c47",
    phase: "Pratyākhyāna",
    en: {
      title: "Pachchakhāṇ",
      instruction: "Take a renunciation for the coming period — e.g. cauvvihār (no food or water till dawn), tivihār, or a chosen restraint.",
    },
    hi: {
      title: "पच्चक्खाण",
      instruction: "आगामी अवधि हेतु प्रत्याख्यान लें — जैसे चौविहार (प्रातः तक अन्न-जल का त्याग), तिविहार, या कोई चुना हुआ नियम।",
    },
  },
  {
    id: "c48",
    phase: "Conclusion",
    en: {
      title: "Sajjhāya & Kṣamāpaṇā",
      instruction: "Close with sajjhāya, a stavan, Sakalatīrtha Vandanā, and mutual forgiveness — 'Micchāmi Dukkaḍaṁ'.",
      recitation: KHAMEMI.en,
    },
    hi: {
      title: "स्वाध्याय एवं क्षमापना",
      instruction: "स्वाध्याय, एक स्तवन, सकलतीर्थ वंदना तथा परस्पर क्षमापना — 'मिच्छामि दुक्कडं' — के साथ समापन करें।",
      recitation: KHAMEMI.hi,
    },
  },
];

/** Brief Version — 12 essential steps. */
export const briefPratikraman: PratikramanStepSeed[] = [
  {
    id: "b01",
    phase: "Preparation",
    en: {
      title: "Navkār Mantra",
      instruction: "Settle into a still posture and recite the Namaskāra Mantra three times.",
      recitation: NAVKAR.en,
    },
    hi: {
      title: "नवकार मंत्र",
      instruction: "स्थिर मुद्रा में बैठकर नमस्कार मंत्र का तीन बार पाठ करें।",
      recitation: NAVKAR.hi,
    },
  },
  {
    id: "b02",
    phase: "Preparation",
    en: { title: "Panchindiya Sutra", instruction: "Establish the guru with the Panchindiya sūtra." },
    hi: { title: "पंचिंदिय सूत्र", instruction: "पंचिंदिय सूत्र से गुरु की स्थापना करें।" },
  },
  {
    id: "b03",
    phase: "Sāmāyika",
    en: {
      title: "Iriyāvahiyaṃ Sutra",
      instruction: "Repent harm to any living being caused while moving through the day.",
    },
    hi: {
      title: "इरियावहियं सूत्र",
      instruction: "दिन में चलते-फिरते हुए किसी भी जीव को हुई पीड़ा का प्रतिक्रमण करें।",
    },
  },
  {
    id: "b04",
    phase: "Sāmāyika",
    en: {
      title: "Tassa Uttarī, Annattha & Kāyotsarga",
      instruction: "Make the purification resolve, then stand in kāyotsarga for one silent Logassa.",
    },
    hi: {
      title: "तस्स उत्तरी, अन्नत्थ एवं कायोत्सर्ग",
      instruction: "शुद्धि का संकल्प करें, फिर एक मौन लोगस्स तक कायोत्सर्ग में खड़े रहें।",
    },
  },
  {
    id: "b05",
    phase: "Chaturviṃśati-stava",
    en: {
      title: "Logassa Sutra",
      instruction: "Recite the Logassa aloud — homage to the twenty-four Tīrthaṅkaras.",
      recitation: LOGASSA.en,
    },
    hi: {
      title: "लोगस्स सूत्र",
      instruction: "लोगस्स का स्वर से पाठ करें — चौबीस तीर्थंकरों को वंदना।",
      recitation: LOGASSA.hi,
    },
  },
  {
    id: "b06",
    phase: "Sāmāyika",
    en: {
      title: "Karemi Bhante Sutra",
      instruction: "Take the Sāmāyika vow, renouncing sinful activity for the rite.",
      recitation: KAREMI.en,
    },
    hi: {
      title: "करेमि भंते सूत्र",
      instruction: "सामायिक व्रत ग्रहण करें, क्रिया की अवधि तक सावद्य प्रवृत्ति का त्याग करते हुए।",
      recitation: KAREMI.hi,
    },
  },
  {
    id: "b07",
    phase: "Chaturviṃśati-stava",
    en: { title: "Namuṭṭhuṇaṃ (Śakrastava)", instruction: "Recite the 33-fold praise of the Arihanta." },
    hi: { title: "नमुत्थुणं (शक्रस्तव)", instruction: "अरिहंत की तैंतीस प्रकार की स्तुति का पाठ करें।" },
  },
  {
    id: "b08",
    phase: "Vandana",
    en: { title: "Dvādaśāvarta Vandana", instruction: "Offer the twelve-fold reverence to the guru." },
    hi: { title: "द्वादशावर्त वंदना", instruction: "गुरु को द्वादशावर्त वंदना करें।" },
  },
  {
    id: "b09",
    phase: "Vandana",
    en: {
      title: "84-Lākh Jīvayoni & 18 Pāpsthānak",
      instruction: "Ask forgiveness of every class of being, and repent the eighteen sinful activities.",
      recitation: KHAMEMI.en,
    },
    hi: {
      title: "चौरासी लाख जीवयोनि एवं अठारह पापस्थानक",
      instruction: "समस्त जीव-निकायों से क्षमा माँगें, तथा अठारह पापस्थानकों का प्रतिक्रमण करें।",
      recitation: KHAMEMI.hi,
    },
  },
  {
    id: "b10",
    phase: "Pratikramaṇa",
    en: {
      title: "Vandittu Sutra",
      instruction: "Recite the Śrāvaka Pratikramaṇa Sūtra, confessing transgressions of the twelve vows of a layperson.",
    },
    hi: {
      title: "वंदित्तु सूत्र",
      instruction: "श्रावक प्रतिक्रमण सूत्र का पाठ करें, गृहस्थ के बारह व्रतों के अतिचारों की आलोचना करते हुए।",
    },
  },
  {
    id: "b11",
    phase: "Kāyotsarga",
    en: {
      title: "Kāyotsarga — cāritra śuddhi",
      instruction: "Stand through two Logassa for purification of conduct.",
    },
    hi: {
      title: "कायोत्सर्ग — चारित्र शुद्धि",
      instruction: "चारित्र की शुद्धि हेतु दो लोगस्स तक खड़े रहें।",
    },
  },
  {
    id: "b12",
    phase: "Pratyākhyāna",
    en: {
      title: "Pachchakhāṇ & Kṣamāpaṇā",
      instruction: "Take a renunciation for the period ahead and close with mutual forgiveness — 'Micchāmi Dukkaḍaṁ'.",
      recitation: KHAMEMI.en,
    },
    hi: {
      title: "पच्चक्खाण एवं क्षमापना",
      instruction: "आगामी अवधि हेतु प्रत्याख्यान लें और परस्पर क्षमापना — 'मिच्छामि दुक्कडं' — के साथ समापन करें।",
      recitation: KHAMEMI.hi,
    },
  },
];
