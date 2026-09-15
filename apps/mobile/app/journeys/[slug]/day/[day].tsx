import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/ScreenContainer";
import { ScreenHeader } from "@/components/ScreenHeader";
import { AsyncBoundary } from "@/components/AsyncBoundary";
import { Card } from "@/components/Card";
import { FormField } from "@/components/FormField";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useCompleteJourneyDay, useJourney, useJourneyDay } from "@/hooks/data";
import type { JourneyDayContent } from "@jainam/shared";
import { colors, spacing, type } from "@/theme";

export default function JourneyDayScreen() {
  const { slug, day } = useLocalSearchParams<{ slug: string; day: string }>();
  const dayNumber = Number(day);
  const journey = useJourney(slug ?? "");
  const dayContent = useJourneyDay(slug ?? "", dayNumber);

  return (
    <ScreenContainer>
      <AsyncBoundary loading={dayContent.isLoading} error={dayContent.error} onRetry={dayContent.refetch}>
        {dayContent.data ? (
          <DayForm
            slug={slug ?? ""}
            dayNumber={dayNumber}
            journeyTitle={journey.data?.title}
            data={dayContent.data}
          />
        ) : null}
      </AsyncBoundary>
    </ScreenContainer>
  );
}

type DayFormProps = {
  slug: string;
  dayNumber: number;
  journeyTitle: string | undefined;
  data: JourneyDayContent;
};

/**
 * Split out so `reflection`'s initial state can read `data.reflection`
 * directly (this component only mounts once the query has resolved) rather
 * than syncing it in via a `useEffect`.
 */
function DayForm({ slug, dayNumber, journeyTitle, data }: DayFormProps) {
  const [reflection, setReflection] = useState(data.reflection ?? "");
  const complete = useCompleteJourneyDay(slug);

  const practiceHref =
    data.practiceSlug === "pratikraman" ? "/pratikraman" : (`/sadhana/${data.practiceSlug}` as const);

  const onComplete = () => {
    if (reflection.trim().length === 0) return;
    complete.mutate(
      { day: dayNumber, reflection: reflection.trim() },
      {
        onSuccess: () => {
          if (router.canGoBack()) router.back();
          else router.replace(`/journeys/${slug}`);
        },
      },
    );
  };

  return (
    <>
      <ScreenHeader title={data.title} subtitle={`Day ${dayNumber}${journeyTitle ? ` — ${journeyTitle}` : ""}`} />

      {data.practiceSlug ? (
        <Card style={styles.practiceCard}>
          <Text style={styles.practiceLabel}>TODAY’S PRACTICE</Text>
          <PrimaryButton label="Begin" onPress={() => router.push(practiceHref)} style={styles.beginButton} />
        </Card>
      ) : null}

      <View style={styles.reflectionSection}>
        <Text style={styles.prompt}>{data.reflectionPrompt}</Text>
        <FormField
          label="Reflection"
          value={reflection}
          onChangeText={setReflection}
          placeholder="Write a few words…"
          multiline
          numberOfLines={5}
          style={styles.reflectionInput}
        />
      </View>

      <PrimaryButton
        label="Complete Day"
        onPress={onComplete}
        disabled={complete.isPending || reflection.trim().length === 0}
        style={styles.completeButton}
      />
    </>
  );
}

const styles = StyleSheet.create({
  practiceCard: {
    marginBottom: spacing.xl,
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  practiceLabel: {
    ...type.caption,
    color: colors.goldDeep,
  },
  beginButton: {
    alignSelf: "flex-start",
  },
  reflectionSection: {
    marginBottom: spacing.xl,
  },
  prompt: {
    ...type.displaySm,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  reflectionInput: {
    minHeight: 120,
    textAlignVertical: "top",
  },
  completeButton: {
    alignSelf: "flex-start",
  },
});
