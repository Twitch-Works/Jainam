import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { SanskritBlock } from "@jainam/shared";

export type Lang = "hi" | "en";

const STORE_KEY = "jainam:language:v1";
const DEFAULT_LANG: Lang = "hi";

type LanguageValue = {
  /** Active content language for mantras / Pratikramaṇa. Defaults to Hindi. */
  lang: Lang;
  toggle: () => void;
  setLang: (l: Lang) => void;
};

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(DEFAULT_LANG);
  const hydrated = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORE_KEY)
      .then((v) => {
        if (v === "en" || v === "hi") setLang(v);
      })
      .catch(() => {})
      .finally(() => {
        hydrated.current = true;
      });
  }, []);

  useEffect(() => {
    if (hydrated.current) AsyncStorage.setItem(STORE_KEY, lang).catch(() => {});
  }, [lang]);

  const toggle = useCallback(() => setLang((c) => (c === "hi" ? "en" : "hi")), []);

  const value = useMemo<LanguageValue>(() => ({ lang, toggle, setLang }), [lang, toggle]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
}

/**
 * Which lines of a mantra/verse to feature: Devanāgarī leads in Hindi mode,
 * the English gloss leads in English mode. Transliteration is always the
 * supporting line.
 */
export function mantraLines(
  block: SanskritBlock,
  lang: Lang,
): { head: string; mid: string; foot: string } {
  return lang === "hi"
    ? { head: block.text, mid: block.transliteration, foot: block.translation }
    : { head: block.translation, mid: block.transliteration, foot: block.text };
}
