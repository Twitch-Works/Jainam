import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/ScreenContainer";
import { ScreenHeader } from "@/components/ScreenHeader";
import { AsyncBoundary } from "@/components/AsyncBoundary";
import { PrimaryButton } from "@/components/PrimaryButton";
import { LotusIcon } from "@/components/icons";
import { useActiveJourney, useJourney, useStartJourney } from "@/hooks/data";
import { colors, radius, spacing, type } from "@/theme";

export default function JourneyDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const journey = useJourney(slug ?? "");
  const active = useActiveJourney();
  const start = useStartJourney();

  // Only the single most-recently-started journey is tracked as "active" in
  // the UI (see PLAN.md §4.11) — a journey the user started earlier but isn't
  // the current active one reads as not-yet-started here. Known simplification.
  const isActive = active.data?.active?.journey.slug === slug;
  const currentDay = isActive ? (active.data?.active?.currentDay ?? 0) : 0;

  const beginOrContinue = async () => {
    if (!slug) return;
    if (isActive) {
      router.push(`/journeys/${slug}/day/${currentDay}`);
      return;
    }
    const result = await start.mutateAsync(slug);
    router.push(`/journeys/${slug}/day/${result.active.currentDay}`);
  };

  return (
    <ScreenContainer>
      <AsyncBoundary loading={journey.isLoading} error={journey.error} onRetry={journey.refetch}>
        {journey.data ? (
          <>
            <ScreenHeader title={journey.data.title} subtitle={journey.data.theme} />
            <Text style={styles.description}>{journey.data.description}</Text>

            <PrimaryButton
              label={isActive ? `Continue — Day ${currentDay}` : "Begin Journey"}
              onPress={beginOrContinue}
              disabled={start.isPending}
              style={styles.beginButton}
            />

            <View style={styles.days}>
              {journey.data.days.map((day) => {
                const done = isActive && day.dayNumber < currentDay;
                const isCurrent = isActive && day.dayNumber === currentDay;
                const unlocked = isActive && day.dayNumber <= currentDay;
                return (
                  <Pressable
                    key={day.dayNumber}
                    disabled={!unlocked}
                    onPress={() => router.push(`/journeys/${slug}/day/${day.dayNumber}`)}
                    style={[styles.dayRow, isCurrent && styles.dayRowCurrent]}
                  >
                    <View style={[styles.dayBadge, done && styles.dayBadgeDone]}>
                      {done ? <LotusIcon size={16} /> : <Text style={styles.dayNumber}>{day.dayNumber}</Text>}
                    </View>
                    <Text style={[styles.dayTitle, !unlocked && styles.dayTitleLocked]}>{day.title}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}
      </AsyncBoundary>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  description: {
    ...type.bodyMd,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  beginButton: {
    alignSelf: "flex-start",
    marginBottom: spacing.xl,
  },
  days: {
    gap: spacing.sm,
  },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  dayRowCurrent: {
    borderColor: colors.goldDeep,
  },
  dayBadge: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  dayBadgeDone: {
    backgroundColor: colors.goldDeep,
  },
  dayNumber: {
    ...type.labelSm,
    color: colors.textSecondary,
  },
  dayTitle: {
    ...type.labelMd,
    color: colors.textPrimary,
  },
  dayTitleLocked: {
    color: colors.textMuted,
  },
});
