import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { ScreenContainer } from "@/components/ScreenContainer";
import { ScreenHeader } from "@/components/ScreenHeader";
import { SectionHeader } from "@/components/SectionHeader";
import { Card } from "@/components/Card";
import { PracticeListItem } from "@/components/PracticeListItem";
import { AsyncBoundary } from "@/components/AsyncBoundary";
import { iconForKey } from "@/components/iconForKey";
import { ChevronRightIcon, LotusIcon } from "@/components/icons";
import { useActiveJourney, useJourneys, useSadhana } from "@/hooks/data";
import { useLanguage } from "@/lib/language";
import { colors, radius, spacing, type } from "@/theme";

export default function JourneysScreen() {
  const { lang } = useLanguage();
  const journeys = useJourneys();
  const active = useActiveJourney();
  const sadhana = useSadhana(lang);

  const activeJourney = active.data?.active ?? null;

  return (
    <ScreenContainer>
      <ScreenHeader title="Journeys" subtitle="Paths of practice, not a checklist." showBack={false} />

      {activeJourney ? (
        <>
          <SectionHeader title="Continue" />
          <Pressable
            onPress={() =>
              router.push(`/journeys/${activeJourney.journey.slug}/day/${activeJourney.currentDay}`)
            }
            accessibilityRole="button"
          >
            <Card style={styles.continueCard}>
              <View style={styles.continueIcon}>
                <LotusIcon />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.continueTitle}>{activeJourney.journey.title}</Text>
                <Text style={styles.continueSub}>
                  Day {activeJourney.currentDay} of {activeJourney.journey.lengthDays}
                </Text>
              </View>
              <ChevronRightIcon />
            </Card>
          </Pressable>
        </>
      ) : null}

      <SectionHeader title="Suggested Journeys" />
      <AsyncBoundary loading={journeys.isLoading} error={journeys.error} onRetry={journeys.refetch}>
        <View style={{ gap: spacing.sm, marginBottom: spacing.xl }}>
          {(journeys.data?.journeys ?? []).map((journey) => (
            <Pressable
              key={journey.slug}
              onPress={() => router.push(`/journeys/${journey.slug}`)}
              accessibilityRole="button"
            >
              <Card>
                <Text style={styles.journeyTheme}>{journey.theme.toUpperCase()}</Text>
                <Text style={styles.journeyTitle}>{journey.title}</Text>
                <Text style={styles.journeyDescription}>{journey.description}</Text>
                <Text style={styles.journeyLength}>{journey.lengthDays} days</Text>
              </Card>
            </Pressable>
          ))}
        </View>
      </AsyncBoundary>

      <SectionHeader title="Individual practices" />
      <AsyncBoundary loading={sadhana.isLoading} error={sadhana.error} onRetry={sadhana.refetch}>
        <View>
          {(sadhana.data?.practices ?? []).map((practice) => {
            const Icon = iconForKey[practice.icon];
            const href =
              practice.id === "pratikraman" ? "/pratikraman" : (`/sadhana/${practice.id}` as const);
            return (
              <PracticeListItem
                key={practice.id}
                icon={<Icon />}
                title={practice.title}
                description={practice.description}
                duration={practice.duration}
                onPress={() => router.push(href)}
              />
            );
          })}
        </View>
      </AsyncBoundary>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  continueCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  continueIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  continueTitle: {
    ...type.labelMd,
    color: colors.textPrimary,
  },
  continueSub: {
    ...type.bodySm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  journeyTheme: {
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
  journeyLength: {
    ...type.labelSm,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
});
