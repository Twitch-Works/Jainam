import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "jainam:onboarding-complete:v1";

/**
 * Tracks whether the first-run intro flow has been completed on this device.
 * `hasSeenOnboarding` is `null` while the flag is still loading — callers
 * should wait on that before routing.
 */
export function useOnboarding() {
  const [hasSeenOnboarding, setHasSeen] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => setHasSeen(v === "1"))
      .catch(() => setHasSeen(false));
  }, []);

  const completeOnboarding = useCallback(async () => {
    setHasSeen(true);
    try {
      await AsyncStorage.setItem(KEY, "1");
    } catch {
      /* best-effort — the redirect below still moves the user on */
    }
  }, []);

  return { hasSeenOnboarding, completeOnboarding };
}
