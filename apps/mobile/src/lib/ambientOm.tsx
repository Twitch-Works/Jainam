import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
import { useSegments } from "expo-router";

// ⚠️ Synthesised placeholder tone — see REVIEW.md §14. Loops continuously as a
//    low ambient hum under the whole app (from the auth screen onward).
const JAINAM_BG = require("../../assets/audio/jainam-bg.mp3");
const STORE_KEY = "jainam:ambient-om:v1";

type AmbientOmValue = {
  /** User preference — false when they've muted the hum from the floating button. */
  enabled: boolean;
  toggle: () => void;
  /** True when playback is currently paused for another audio surface. */
  suspended: boolean;
  pushSuspend: () => void;
  popSuspend: () => void;
};

const AmbientOmContext = createContext<AmbientOmValue | null>(null);

export function AmbientOmProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(true);
  const [suspendCount, setSuspendCount] = useState(0);
  const segments = useSegments();
  const player = useAudioPlayer(JAINAM_BG);

  // Load the saved preference once.
  useEffect(() => {
    AsyncStorage.getItem(STORE_KEY)
      .then((v) => {
        if (v === "off") setEnabled(false);
      })
      .catch(() => {});
  }, []);

  // Loop forever, quietly (expo-audio exposes these as settable props on the
  // player instance — the same pattern MeditationTimer uses).
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    // eslint-disable-next-line react-hooks/immutability
    player.loop = true;
    player.volume = 0.1;
  }, [player]);

  const group = segments[0];
  const shouldPlay =
    enabled && suspendCount === 0 && group !== undefined && group !== "onboarding";

  useEffect(() => {
    try {
      if (shouldPlay) player.play();
      else player.pause();
    } catch {
      /* transient — the effect re-runs when deps settle */
    }
  }, [shouldPlay, player]);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      AsyncStorage.setItem(STORE_KEY, next ? "on" : "off").catch(() => {});
      return next;
    });
  }, []);

  const pushSuspend = useCallback(() => setSuspendCount((c) => c + 1), []);
  const popSuspend = useCallback(() => setSuspendCount((c) => Math.max(0, c - 1)), []);

  const value = useMemo<AmbientOmValue>(
    () => ({ enabled, toggle, suspended: suspendCount > 0, pushSuspend, popSuspend }),
    [enabled, toggle, suspendCount, pushSuspend, popSuspend],
  );

  return <AmbientOmContext.Provider value={value}>{children}</AmbientOmContext.Provider>;
}

export function useAmbientOm(): AmbientOmValue {
  const ctx = useContext(AmbientOmContext);
  if (!ctx) throw new Error("useAmbientOm must be used within an AmbientOmProvider");
  return ctx;
}

/**
 * Pause the ambient Oṃ for as long as `active` is true — call this from any
 * screen that plays its own audio (mantras, bhajans, meditation ambience).
 */
export function useSuspendAmbientOm(active: boolean): void {
  const { pushSuspend, popSuspend } = useAmbientOm();
  useEffect(() => {
    if (!active) return;
    pushSuspend();
    return () => popSuspend();
  }, [active, pushSuspend, popSuspend]);
}
