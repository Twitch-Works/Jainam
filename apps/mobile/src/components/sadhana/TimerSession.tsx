import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useKeepAwake } from "expo-keep-awake";
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import type { SadhanaGuidanceStep } from "@jainam/shared";
import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ProgressRing } from "@/components/ProgressRing";
import { useSuspendAmbientOm } from "@/lib/ambientOm";
import { colors, radius, spacing, type } from "@/theme";

// Invocation chime — plays once when the session begins and again when the
// timer completes. The timed session starts immediately; the opening chime
// plays over it and the per-step narration begins once the chime finishes.
const INVOCATION = require("../../../assets/audio/mantra-start-stop.mp3");
const INVOCATION_SAFETY_MS = 14_000;

type Phase = "ready" | "running" | "paused" | "closing" | "done";

type Props = {
  title: string;
  minutes: number;
  guidance: SadhanaGuidanceStep[];
  busy: boolean;
  /** elapsed minutes (rounded); 0 if ended almost immediately. */
  onFinish: (minutes: number) => void;
};

function mmss(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function TimerSession({ title, minutes, guidance, busy, onFinish }: Props) {
  const totalSec = Math.max(1, Math.round(minutes * 60));
  const [phase, setPhase] = useState<Phase>("ready");
  const [elapsed, setElapsed] = useState(0);
  useKeepAwake();

  const invocation = useAudioPlayer(INVOCATION);
  const invocationStatus = useAudioPlayerStatus(invocation);
  // Per-step narration — a remote clip, swapped in as each step begins.
  const narration = useAudioPlayer(null);
  const narrationStatus = useAudioPlayerStatus(narration);

  // Hush the ambient Oṃ hum whenever the chime or a narration clip is sounding.
  useSuspendAmbientOm(invocationStatus.playing || narrationStatus.playing || phase === "closing");

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);

  // ── Opening chime ────────────────────────────────────────────────────────
  const [openingChimeDone, setOpeningChimeDone] = useState(false);
  const openedRef = useRef(false);
  useEffect(() => {
    if (phase !== "running" || openedRef.current) return;
    openedRef.current = true;
    try {
      invocation.seekTo(0);
      invocation.play();
    } catch {
      /* player not ready — narration still unlocks via the safety timer */
    }
    const safety = setTimeout(() => setOpeningChimeDone(true), INVOCATION_SAFETY_MS);
    return () => clearTimeout(safety);
  }, [phase, invocation]);

  // Unlock narration the moment the opening chime finishes.
  useEffect(() => {
    if (openingChimeDone || !openedRef.current || !invocationStatus.didJustFinish) return;
    const t = setTimeout(() => setOpeningChimeDone(true), 0);
    return () => clearTimeout(t);
  }, [openingChimeDone, invocationStatus.didJustFinish]);

  // ── Per-step narration ───────────────────────────────────────────────────
  const cue = useMemo(() => {
    if (guidance.length === 0) return null;
    const at = phase === "ready" ? 0 : elapsed;
    const totalWeight = guidance.reduce((s, g) => s + (g.weight ?? 1), 0) || 1;
    const cumulative = guidance.reduce<number[]>((acc, g) => {
      acc.push((acc.at(-1) ?? 0) + (g.weight ?? 1));
      return acc;
    }, []);
    const bounds = guidance.map((_, idx) => ({
      start: ((cumulative[idx - 1] ?? 0) / totalWeight) * totalSec,
      end: (cumulative[idx] / totalWeight) * totalSec,
    }));
    const found = bounds.findIndex((s) => at < s.end);
    const i = found === -1 ? guidance.length - 1 : found;
    const seg = bounds[i];
    const within = seg.end > seg.start ? (at - seg.start) / (seg.end - seg.start) : 1;
    return {
      step: guidance[i],
      index: i,
      within: Math.max(0, Math.min(1, within)),
      next: guidance[i + 1]?.heading ?? null,
    };
  }, [guidance, phase, elapsed, totalSec]);

  const cueIndex = cue?.index ?? -1;
  const cueAudio = cue?.step.audioUrl ?? null;
  const narratedRef = useRef(-1);

  // Play each step's narration once, when the step begins (after the chime).
  useEffect(() => {
    if (phase !== "running" || !openingChimeDone) return;
    if (cueIndex < 0 || cueIndex === narratedRef.current) return;
    narratedRef.current = cueIndex;
    if (!cueAudio) return;
    try {
      narration.replace(cueAudio);
      narration.seekTo(0);
      narration.play();
    } catch {
      /* narration is best-effort — the cue card still shows the text */
    }
  }, [phase, openingChimeDone, cueIndex, cueAudio, narration]);

  // Silence narration whenever we're not actively running (pause / close / end).
  useEffect(() => {
    if (phase === "running") return;
    try {
      narration.pause();
    } catch {
      /* ignore */
    }
  }, [phase, narration]);

  // ── Closing chime ───────────────────────────────────────────────────────
  const closingStartRef = useRef(0);
  useEffect(() => {
    if (phase !== "closing") return;
    closingStartRef.current = Date.now();
    try {
      invocation.seekTo(0);
      invocation.play();
    } catch {
      /* player not ready — the safety timer below still advances */
    }
  }, [phase, invocation]);

  useEffect(() => {
    if (phase !== "closing") return;
    // Only trust didJustFinish once the closing clip has actually been running
    // for a beat — a stale flag from the opening chime must not fast-forward us.
    const finishedThisClip =
      invocationStatus.didJustFinish && Date.now() - closingStartRef.current > 500;
    const advance = () => {
      setPhase("done");
      onFinish(minutes);
    };
    const delay = finishedThisClip ? 0 : INVOCATION_SAFETY_MS;
    const t = setTimeout(advance, delay);
    return () => clearTimeout(t);
  }, [phase, invocationStatus.didJustFinish, onFinish, minutes]);

  // ── Session timer ───────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => {
      setElapsed((e) => {
        const next = e + 1;
        if (next >= totalSec) {
          clearInterval(id);
          // → closing plays the chime, then finishes.
          setTimeout(() => setPhase("closing"), 0);
          return totalSec;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase, totalSec]);

  useEffect(() => {
    return () => {
      try {
        invocation.pause();
      } catch {
        /* already gone */
      }
      try {
        narration.pause();
      } catch {
        /* already gone */
      }
    };
  }, [invocation, narration]);

  function end() {
    const mins = Math.round(elapsed / 60);
    Alert.alert(
      "End session?",
      mins >= 1 ? `${mins} min will be added to your practice.` : "This won't be logged yet.",
      [
        { text: "Keep going", style: "cancel" },
        { text: "End", style: "destructive", onPress: () => onFinish(mins) },
      ],
    );
  }

  const remaining = Math.max(0, totalSec - elapsed);
  const complete = phase === "done" || phase === "closing";

  return (
    <View style={styles.wrap}>
      <View style={styles.ringWrap}>
        <ProgressRing
          progress={complete ? 1 : elapsed / totalSec}
          size={240}
          strokeWidth={10}
          label={complete ? "Complete" : mmss(remaining)}
          sublabel={complete ? title : "remaining"}
        />
      </View>

      {cue ? (
        <Card style={styles.cueCard}>
          {guidance.length > 1 ? (
            <Text style={styles.cueCount}>
              Step {cue.index + 1} of {guidance.length}
            </Text>
          ) : null}
          <Text style={styles.cueHeading}>{cue.step.heading}</Text>
          <Text style={styles.cueBody}>{cue.step.body}</Text>
          {guidance.length > 1 && (phase === "running" || phase === "paused") ? (
            <View style={styles.stepBarTrack}>
              <View style={[styles.stepBarFill, { width: `${cue.within * 100}%` }]} />
            </View>
          ) : null}
          {guidance.length > 1 ? (
            <Text style={styles.cueNext}>{cue.next ? `Next · ${cue.next}` : "Final step"}</Text>
          ) : null}
        </Card>
      ) : null}

      <View style={styles.controls}>
        {phase === "ready" ? (
          <PrimaryButton label={`Begin ${minutes} min`} onPress={() => setPhase("running")} />
        ) : phase === "closing" ? (
          <View style={styles.invocationRow}>
            <Text style={styles.invocationText}>Completing…</Text>
          </View>
        ) : phase === "done" ? (
          <PrimaryButton
            label={busy ? "Saving…" : "Done"}
            disabled={busy}
            onPress={() => onFinish(minutes)}
          />
        ) : (
          <View style={styles.row}>
            <Pressable
              onPress={() => setPhase(phase === "running" ? "paused" : "running")}
              style={styles.secondaryBtn}
            >
              <Text style={styles.secondaryText}>{phase === "running" ? "Pause" : "Resume"}</Text>
            </Pressable>
            <View style={{ flex: 1 }}>
              <PrimaryButton label="End" onPress={end} />
            </View>
          </View>
        )}
      </View>

      <Text style={styles.note}>
        Guided outline — contemplation text should be reviewed against Jain sources.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  ringWrap: { alignItems: "center", marginVertical: spacing.xl },
  cueCard: { marginBottom: spacing.xl },
  cueCount: { ...type.caption, color: colors.textMuted, marginBottom: spacing.xs },
  cueHeading: { ...type.displaySm, color: colors.textPrimary },
  cueBody: { ...type.bodyMd, color: colors.textSecondary, marginTop: spacing.sm },
  stepBarTrack: {
    height: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    marginTop: spacing.md,
    overflow: "hidden",
  },
  stepBarFill: { height: 3, borderRadius: radius.pill, backgroundColor: colors.goldDeep },
  cueNext: { ...type.caption, color: colors.textMuted, marginTop: spacing.sm },
  controls: { marginTop: "auto" },
  row: { flexDirection: "row", alignItems: "stretch", gap: spacing.sm },
  invocationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
  },
  invocationText: { ...type.labelMd, color: colors.textSecondary },
  secondaryBtn: {
    paddingHorizontal: spacing.lg,
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  secondaryText: { ...type.labelMd, color: colors.textSecondary },
  note: {
    ...type.bodySm,
    color: colors.textMuted,
    fontStyle: "italic",
    marginTop: spacing.lg,
    textAlign: "center",
  },
});
