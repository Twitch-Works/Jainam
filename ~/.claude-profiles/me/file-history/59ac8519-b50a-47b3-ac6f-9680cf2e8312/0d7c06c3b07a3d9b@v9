import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ScreenContainer } from "@/components/ScreenContainer";
import { Card } from "@/components/Card";
import { IconTile } from "@/components/IconTile";
import { SectionHeader } from "@/components/SectionHeader";
import { PracticeListItem } from "@/components/PracticeListItem";
import { StatCard } from "@/components/StatCard";
import { Chip } from "@/components/Chip";
import {
  MeditateIcon,
  AhimsaHandIcon,
  ChantIcon,
  ChevronRightIcon,
  FlameIcon,
  LotusIcon,
  BookIcon,
  StandingFigureIcon,
} from "@/components/icons";
import { colors, radius, spacing, type } from "@/theme";
import {
  useActiveJourney,
  useAskJainamCheckin,
  useBhajans,
  useInsights,
  useJourneyDay,
  useJourneys,
  useMe,
  useSadhana,
  useThoughtOfTheDay,
  useTodaysSignificance,
} from "@/hooks/data";
import { useLanguage } from "@/lib/language";
import type { SuggestedPracticeRef } from "@jainam/shared";

/** Same mapping Ask Jainam's suggested-practice tile uses. */
function practiceHref(ref: SuggestedPracticeRef) {
  if (ref === "meditate") return "/meditate" as const;
  if (ref === "pratikraman") return "/pratikraman" as const;
  return `/sadhana/${ref}` as const; // samayik | khayotsarga | anupreksha | japa
}

// PLAN.md §4.1 addendum (Phase 7) — five quiet intents; picking one is a
// light touch for now (visually highlights the matching suggested journey,
// if any), not a full recommendation-engine input yet.
const INTENTS = ["Stillness", "Forgiveness", "Clarity", "Gratitude", "Strength"] as const;

export default function TodayScreen() {
  const [intent, setIntent] = useState<(typeof INTENTS)[number] | null>(null);
  const thought = useThoughtOfTheDay();
  const significance = useTodaysSignificance();
  const { lang } = useLanguage();
  const sadhana = useSadhana(lang);
  const bhajans = useBhajans();
  const active = useActiveJourney();
  const journeys = useJourneys();
  const checkin = useAskJainamCheckin();
  const me = useMe();
  const insights = useInsights();
  const nextPractice = sadhana.data?.suggested ?? null;
  const bhajanCount = bhajans.data?.bhajans.length ?? 0;
  const activeJourney = active.data?.active ?? null;
  const profile = me.data?.profile;
  const stats = me.data?.stats;
  const levelProgress = profile && profile.xpToNext ? profile.xp / profile.xpToNext : 0;
  const activeDaysThisWeek = insights.data?.consistency.filter((d) => d.value > 0).length ?? 0;

  // The active journey day's own content (title + which practice it uses),
  // so the hero can show real insight — "Aparigraha, Day 3 of 7 — Letting a
  // Small Thing Go" — not just a bare day count.
  const activeDay = useJourneyDay(activeJourney?.journey.slug ?? "", activeJourney?.currentDay ?? 0);
  const allPractices = [
    ...(sadhana.data?.practices ?? []),
    ...(sadhana.data?.suggested ? [sadhana.data.suggested] : []),
  ];
  const activeDayPractice = activeDay.data?.practiceSlug
    ? allPractices.find((p) => p.id === activeDay.data?.practiceSlug)
    : undefined;

  const suggestedJourney =
    (intent && journeys.data?.journeys.find((j) => j.theme.toLowerCase() === intent.toLowerCase())) ??
    journeys.data?.journeys[0] ??
    null;

  return (
    <ScreenContainer>
      <View style={styles.greetingRow}>
        <Text style={styles.greeting}>{profile?.name ? `Pranam, ${profile.name}` : "Pranam 🙏"}</Text>
        <View style={styles.streakBadge} accessibilityLabel={`${activeDaysThisWeek} practice days this week`}>
          <FlameIcon size={16} color={colors.goldDeep} />
          <Text style={styles.streakText}>{activeDaysThisWeek}</Text>
        </View>
      </View>
      <Text style={styles.headline}>Return to{"\n"}your center</Text>
      <Text style={styles.subheadline}>A moment of stillness can transform your entire day.</Text>

      <SignificanceCard significance={significance} />

      <Pressable onPress={() => router.push("/(tabs)/insights")} accessibilityRole="button">
        <LinearGradient
          colors={[colors.goldLight, colors.gold, colors.goldDeep]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.pathCard}
        >
          <View style={styles.pathHeaderRow}>
            <Text style={styles.pathLabel}>YOUR PATH</Text>
            <ChevronRightIcon color={colors.ink} />
          </View>
          <View style={styles.levelRow}>
            <Text style={styles.levelName}>{profile?.sadhakLevel ?? "—"}</Text>
            <Text style={styles.xpText}>
              {(profile?.xp ?? 0).toLocaleString()} / {(profile?.xpToNext ?? 0).toLocaleString()} XP
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.min(levelProgress, 1) * 100}%` }]} />
          </View>
          <View style={styles.pathStatsRow}>
            <StatCard label="Meditation" value={String(stats?.meditationMinutes ?? 0)} unit="min" />
            <StatCard label="Pratikraman" value={String(stats?.pratikramanSessions ?? 0)} />
            <StatCard label="Mantras" value={(stats?.mantrasChanted ?? 0).toLocaleString()} />
          </View>
        </LinearGradient>
      </Pressable>

      <Pressable onPress={() => router.push("/ask-jainam")} accessibilityRole="button">
        <Card style={styles.companionCard}>
          <View style={styles.companionIcon}>
            <BookIcon />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.companionTitle}>Your daily companion</Text>
            <Text style={styles.companionSub} numberOfLines={1}>
              {checkin.data?.checkin ?? "Ask anything — your inner dialogue, guided by Jain wisdom."}
            </Text>
          </View>
          <ChevronRightIcon />
        </Card>
      </Pressable>

      {activeJourney ? (
        <Pressable
          onPress={() => router.push(`/journeys/${activeJourney.journey.slug}/day/${activeJourney.currentDay}`)}
          accessibilityRole="button"
        >
          <LinearGradient
            colors={[colors.goldLight, colors.gold, colors.goldDeep]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            <Text style={styles.heroLabel}>Today’s practice</Text>
            <Text style={styles.heroTitle}>
              {activeJourney.journey.theme}, Day {activeJourney.currentDay} of {activeJourney.journey.lengthDays}
            </Text>
            <Text style={styles.heroSubtitle}>{activeDay.data?.title ?? "…"}</Text>
            <View style={styles.heroButton}>
              <Text style={styles.heroButtonText}>
                Begin{activeDayPractice?.duration ? `, ${activeDayPractice.duration}` : ""}
              </Text>
            </View>
          </LinearGradient>
        </Pressable>
      ) :
        (
          <View>
            <View style={styles.intentRow}>
              {INTENTS.map((label) => (
                <Chip key={label} label={label} active={intent === label} onPress={() => setIntent(label === intent ? null : label)} />
              ))}
            </View>

            {suggestedJourney ? (
              <Pressable onPress={() => router.push(`/journeys/${suggestedJourney.slug}`)} accessibilityRole="button">
                <Card style={styles.journeyCard}>
                  <Text style={styles.journeyLabel}>START A JOURNEY</Text>
                  <Text style={styles.journeyTitle}>{suggestedJourney.title}</Text>
                  <Text style={styles.journeyDescription}>{suggestedJourney.description}</Text>
                </Card>
              </Pressable>
            ) : null}
          </View>
        )}


      {/* <Card style={styles.thoughtCard}>
        <Text style={styles.thoughtLabel}>THOUGHT OF THE DAY</Text>
        <Text style={styles.thoughtSanskrit}>{thought.data?.transliteration ?? "…"}</Text>
        <Text style={styles.thoughtTranslation}>{thought.data?.translation ?? ""}</Text>
        {thought.data ? (
          <Text style={styles.thoughtSource}>
            {"—"} {thought.data.source}
          </Text>
        ) : null}
      </Card> */}

      <SectionHeader title="More ways to connect" />
      <View style={styles.quickActions}>
        <IconTile icon={<MeditateIcon />} label="Meditate" onPress={() => router.push("/meditate")} />
        <IconTile icon={<AhimsaHandIcon />} label="Pratikraman" onPress={() => router.push("/pratikraman")} />
        <IconTile
          icon={<StandingFigureIcon />}
          label="Kayotsarga"
          onPress={() => router.push("/sadhana/khayotsarga")}
        />
        <IconTile icon={<ChantIcon />} label="Chant" onPress={() => router.push("/(tabs)/journeys")} />
      </View>

      <SectionHeader
        title="Suggested Practice"
        actionLabel="View All"
        onAction={() => router.push("/(tabs)/journeys")}
      />
      {nextPractice ? (
        <PracticeListItem
          icon={<LotusIcon />}
          title={nextPractice.title}
          description={nextPractice.description}
          duration={nextPractice.duration}
          onPress={() => router.push(`/sadhana/${nextPractice.id}`)}
        />
      ) : null}

      <SectionHeader
        title="Bhajans"
        actionLabel="View All"
        onAction={() => router.push("/bhajans")}
      />
      <Pressable onPress={() => router.push("/bhajans")} accessibilityRole="button">
        <Card style={styles.bhajanCard}>
          <View style={styles.bhajanIcon}>
            <ChantIcon />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.bhajanTitle}>Devotional bhajans</Text>
            <Text style={styles.bhajanSub}>
              {bhajanCount > 0 ? `${bhajanCount} songs to ` : "Songs to "}read along and play.
            </Text>
          </View>
          <ChevronRightIcon />
        </Card>
      </Pressable>
    </ScreenContainer>
  );
}

/**
 * Tappable when there's a real destination — a known occasion (→ Jain
 * Calendar) or a guidance tip with a fitting in-app practice (→ that
 * practice's guided session). Otherwise renders as a plain, non-interactive
 * card, same "only show a chevron when something real happens" rule used
 * for Profile's settings rows.
 */
function SignificanceCard({ significance }: { significance: ReturnType<typeof useTodaysSignificance> }) {
  const practiceRef = significance.data?.guidance?.practiceRef;
  const hasOccasion = Boolean(significance.data?.occasion);
  const onPress = hasOccasion
    ? () => router.push("/calendar")
    : practiceRef
      ? () => router.push(practiceHref(practiceRef))
      : undefined;

  const content = significance.isLoading ? (
    <>
      <Text style={styles.significanceLabel}>LIVING TODAY</Text>
      <ActivityIndicator color={colors.goldDeep} style={styles.significanceSpinner} />
    </>
  ) : significance.error ? (
    <>
      <Text style={styles.significanceLabel}>LIVING TODAY</Text>
      <Text style={styles.significanceBody}>
        Couldn’t load today’s guidance —{" "}
        {significance.error instanceof Error ? significance.error.message : "please try again shortly."}
      </Text>
    </>
  ) : significance.data?.occasion ? (
    <>
      <Text style={styles.significanceLabel}>TODAY’S SIGNIFICANCE</Text>
      <Text style={styles.significanceTitle}>{significance.data.occasion.title}</Text>
      <Text style={styles.significanceBody}>{significance.data.occasion.description}</Text>
      <Text style={styles.significanceCta}>View Jain Calendar</Text>
    </>
  ) : significance.data?.guidance ? (
    <>
      <Text style={styles.significanceLabel}>LIVING TODAY</Text>
      <Text style={styles.significanceTitle}>{significance.data.guidance.title}</Text>
      <Text style={styles.significanceBody}>{significance.data.guidance.text}</Text>
      {practiceRef ? <Text style={styles.significanceCta}>Begin in the app</Text> : null}
    </>
  ) : (
    <>
      <Text style={styles.significanceLabel}>LIVING TODAY</Text>
      <Text style={styles.significanceBody}>No guidance is available right now — check back shortly.</Text>
    </>
  );

  if (!onPress) return <Card style={styles.significanceCard}>{content}</Card>;

  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <Card style={styles.significanceCard}>
        <View style={styles.significanceRow}>
          <View style={{ flex: 1 }}>{content}</View>
          <ChevronRightIcon />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  greetingRow: {
    marginTop: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greeting: {
    ...type.labelMd,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xxs,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  streakText: {
    ...type.labelSm,
    color: colors.goldDeep,
  },
  headline: {
    ...type.displayXl,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  subheadline: {
    ...type.bodyMd,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  intentRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: spacing.md,
  },
  hero: {
    minHeight: 200,
    borderRadius: 24,
    justifyContent: "center",
    marginBottom: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  heroIconWrap: {
    alignSelf: "center",
    opacity: 0.9,
  },
  heroLabel: {
    ...type.caption,
    color: colors.ink,
    opacity: 0.7,
  },
  heroTitle: {
    ...type.displayMd,
    color: colors.ink,
    marginTop: spacing.xxs,
  },
  heroSubtitle: {
    ...type.bodyMd,
    color: colors.ink,
    marginTop: spacing.xxs,
    opacity: 0.8,
  },
  heroButton: {
    alignSelf: "flex-start",
    backgroundColor: colors.cream,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginTop: spacing.lg,
  },
  heroButtonText: {
    ...type.labelMd,
    color: colors.ink,
  },
  significanceCard: {
    marginBottom: spacing.lg,
  },
  significanceRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  significanceLabel: {
    ...type.caption,
    color: colors.goldDeep,
    marginBottom: spacing.xs,
  },
  significanceSpinner: {
    alignSelf: "flex-start",
  },
  significanceTitle: {
    ...type.displaySm,
    color: colors.textPrimary,
  },
  significanceBody: {
    ...type.bodyMd,
    color: colors.textSecondary,
    marginTop: 4,
  },
  significanceCta: {
    ...type.caption,
    color: colors.goldDeep,
    marginTop: spacing.sm,
  },
  thoughtCard: {
    marginBottom: spacing.lg,
  },
  thoughtLabel: {
    ...type.caption,
    color: colors.goldDeep,
    marginBottom: spacing.xs,
  },
  thoughtSanskrit: {
    ...type.displaySm,
    color: colors.textPrimary,
  },
  thoughtTranslation: {
    ...type.bodyMd,
    color: colors.textSecondary,
    marginTop: 4,
  },
  thoughtSource: {
    ...type.bodySm,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  pathCard: {
    borderRadius: 24,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  pathHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  pathLabel: {
    ...type.caption,
    color: colors.ink,
    opacity: 0.7,
  },
  levelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: spacing.sm,
  },
  levelName: {
    ...type.displaySm,
    color: colors.ink,
  },
  xpText: {
    ...type.bodySm,
    color: colors.ink,
    opacity: 0.8,
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.cream,
    overflow: "hidden",
    marginBottom: spacing.md,
  },
  progressFill: {
    height: 8,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
  },
  pathStatsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  journeyCard: {
    marginBottom: spacing.lg,
  },
  journeyLabel: {
    ...type.caption,
    color: colors.goldDeep,
  },
  journeyTitle: {
    ...type.displaySm,
    color: colors.textPrimary,
    marginTop: spacing.xxs,
  },
  journeyDescription: {
    ...type.bodySm,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  companionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  companionIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  companionTitle: {
    ...type.labelMd,
    color: colors.textPrimary,
  },
  companionSub: {
    ...type.bodySm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  quickActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.xl,
  },
  bhajanCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  bhajanIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  bhajanTitle: {
    ...type.labelMd,
    color: colors.textPrimary,
  },
  bhajanSub: {
    ...type.bodySm,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
