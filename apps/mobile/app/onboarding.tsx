import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
import { useKeepAwake } from "expo-keep-awake";
import { BrandMark } from "@/components/BrandMark";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ChevronLeftIcon } from "@/components/icons";
import { useOnboarding } from "@/hooks/useOnboarding";
import { colors, fontFamily, radius, spacing, type } from "@/theme";

// ⚠️ Onboarding copy + the synthesised Oṃ tone are AI-drafted placeholders —
//    see REVIEW.md §14.
const OM_SOUND = require("../assets/audio/om.mp3");

const INTRO: { title: string; points: string[] }[] = [
  {
    title: "Come back to your center",
    points: [
      "Stillness, on demand",
      "Ancient wisdom, everyday practice",
      "A companion on the inner path",
      "Room to breathe, daily",
      "Change you can feel",
    ],
  },
  {
    title: "What you'll do here",
    points: [
      "Sit with your breath",
      "Look honestly at your day",
      "Set down what weighs on you",
      "Move through life with less harm",
      "Return, day after day",
    ],
  },
  {
    title: "The Jain way",
    points: [
      "Ahiṃsā — harm nothing living",
      "Anekāntavāda — every view holds truth",
      "Aparigraha — hold loosely, need less",
      "Satya — truthful in word and mind",
      "Saṃyama — restraint over impulse",
    ],
  },
];

const OM_REPEATS = 3;
const OM_CYCLE_MS = 5400;

// ── Intro pages ─────────────────────────────────────────────────────────────

function IntroView({
  index,
  onNext,
  onBack,
  onSkip,
}: {
  index: number;
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
}) {
  const page = INTRO[index];
  return (
    <View style={styles.fill}>
      <View style={styles.introTopRow}>
        {index > 0 ? (
          <Pressable onPress={onBack} hitSlop={12} accessibilityLabel="Back">
            <ChevronLeftIcon size={22} />
          </Pressable>
        ) : (
          <View />
        )}
        <Pressable onPress={onSkip} hitSlop={12} accessibilityRole="button">
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      </View>

      <View style={styles.introBody}>
        <BrandMark size={176} />
        <Text style={styles.introTitle}>{page.title}</Text>
        <View style={styles.points}>
          {page.points.map((p) => (
            <View key={p} style={styles.pointRow}>
              <View  />
              <Text style={styles.pointText}>{p}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.introFooter}>
        <View style={styles.progress}>
          {INTRO.map((_, i) => (
            <View key={i} style={[styles.progressDot, i === index && styles.progressDotActive]} />
          ))}
        </View>
        <PrimaryButton label={index === INTRO.length - 1 ? "Begin" : "Next"} onPress={onNext} />
      </View>
    </View>
  );
}

// ── Meditate-along ─────────────────────────────────────────────────────────

function MeditateView({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<"idle" | "chanting">("idle");
  const [count, setCount] = useState(0);
  const [pulse] = useState(() => new Animated.Value(0));
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);
  const player = useAudioPlayer(OM_SOUND);
  useKeepAwake();

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "duckOthers" }).catch(() => {});
    return () => {
      loopRef.current?.stop();
      try {
        player.pause();
      } catch {
        /* already gone */
      }
    };
  }, [player]);

  const begin = useCallback(() => {
    setPhase("chanting");
    setCount(0);
    loopRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: OM_CYCLE_MS / 2, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: OM_CYCLE_MS / 2, useNativeDriver: true }),
      ]),
    );
    loopRef.current.start();
  }, [pulse]);

  useEffect(() => {
    if (phase !== "chanting") return;
    const chant = () => {
      try {
        player.seekTo(0);
        player.play();
      } catch {
        /* player not ready — the visual still carries the rhythm */
      }
    };
    chant();
    let done = 0;
    const id = setInterval(() => {
      done += 1;
      setCount(done);
      if (done >= OM_REPEATS) {
        clearInterval(id);
        setTimeout(onDone, 1000);
        return;
      }
      chant();
    }, OM_CYCLE_MS);
    return () => clearInterval(id);
  }, [phase, player, onDone]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.16] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.5] });

  return (
    <View style={[styles.fill, styles.centerBody]}>
      <Text style={styles.medTitle}>Meditate along{"\n"}to get started</Text>

      {phase === "idle" ? (
        <>
          <View style={styles.omMedallion}>
            <Text style={styles.omMedallionGlyph}>ॐ</Text>
          </View>
          <Text style={styles.medChant}>Chant Oṃ</Text>
          <Text style={styles.medSub}>Close your eyes and follow along</Text>
          <PrimaryButton label="Begin" onPress={begin} style={styles.medButton} />
        </>
      ) : (
        <>
          <View style={styles.omStage}>
            <Animated.View
              style={[styles.omRing, { transform: [{ scale }], opacity: ringOpacity }]}
            />
            <Text style={styles.omGlyph}>ॐ</Text>
          </View>
          <Text style={styles.omCount}>{Math.min(count + 1, OM_REPEATS)} of {OM_REPEATS}</Text>
        </>
      )}
    </View>
  );
}

// ── Welcome ────────────────────────────────────────────────────────────────

function WelcomeView({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = setTimeout(onDone, 2800);
    return () => clearTimeout(id);
  }, [onDone]);

  return (
    <View style={[styles.fill, styles.centerBody]}>
      <BrandMark size={264} />
      <Text style={styles.welcomeTitle}>Welcome to Jainam</Text>
      <Text style={styles.welcomeSub}>Your path begins now.</Text>
    </View>
  );
}

// ── Flow ───────────────────────────────────────────────────────────────────

export default function OnboardingScreen() {
  const router = useRouter();
  const { completeOnboarding } = useOnboarding();
  const [step, setStep] = useState(0);

  const finish = useCallback(() => {
    void completeOnboarding();
    // Fresh users have no account yet — send them to sign-up. Returning users
    // never reach onboarding; RootNavigator routes them straight to sign-in.
    router.replace("/(auth)/sign-up");
  }, [completeOnboarding, router]);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      {step <= 2 ? (
        <IntroView
          index={step}
          onNext={() => setStep((s) => s + 1)}
          onBack={() => setStep((s) => Math.max(0, s - 1))}
          onSkip={finish}
        />
      ) : step === 3 ? (
        <MeditateView onDone={() => setStep(4)} />
      ) : (
        <WelcomeView onDone={finish} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  fill: { flex: 1, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  centerBody: { alignItems: "center", justifyContent: "center" },

  introTopRow: {
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  skip: { ...type.labelSm, color: colors.textMuted },
  introBody: { flex: 1, justifyContent: "center", alignItems: "center" },
  introTitle: {
    ...type.displayLg,
    color: colors.textPrimary,
    textAlign: "center",
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  points: { alignSelf: "stretch", gap: spacing.md },
  pointRow: { flexDirection: "row", alignItems: "center", gap: spacing.xxl },
  // dot: {
  //   width: 6,
  //   height: 6,
  //   borderRadius: 3,
  //   backgroundColor: colors.goldDeep,
  // },
  pointText: { ...type.bodyLg, color: colors.textSecondary, flex: 1 },

  introFooter: { gap: spacing.lg },
  progress: { flexDirection: "row", justifyContent: "center", gap: spacing.xs },
  progressDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  progressDotActive: { backgroundColor: colors.goldDeep, width: 20 },

  medTitle: {
    ...type.displayXl,
    color: colors.textPrimary,
    textAlign: "center",
  },
  omMedallion: {
    width: 136,
    height: 136,
    borderRadius: 68,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.goldDeep,
    marginTop: spacing.xxl,
    marginBottom: spacing.lg,
  },
  omMedallionGlyph: {
    fontFamily: fontFamily.display,
    fontSize: 68,
    lineHeight: 84,
    color: colors.brown,
  },
  medChant: {
    ...type.displayMd,
    fontFamily: fontFamily.displayBold,
    color: colors.textPrimary,
  },
  medSub: {
    ...type.bodyMd,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.xs,
  },
  medButton: { alignSelf: "stretch", marginTop: spacing.xxl },
  omStage: {
    width: 220,
    height: 220,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  omRing: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.goldDeep,
  },
  omGlyph: { fontSize: 72, color: colors.brown },
  omCount: {
    ...type.labelMd,
    color: colors.textSecondary,
    marginTop: spacing.xl,
    letterSpacing: 1,
  },

  welcomeTitle: {
    ...type.displayXl,
    color: colors.textPrimary,
    textAlign: "center",
    marginTop: spacing.xl,
  },
  welcomeSub: {
    ...type.bodyMd,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
