import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSegments } from "expo-router";
import { useLanguage } from "@/lib/language";
import { colors, radius } from "@/theme";

/**
 * Floating language toggle — stacked just above the ambient-Oṃ button. Shows
 * the active content language (हिं by default); tap to switch मंत्र / Pratikramaṇa
 * text between Hindi and English.
 *
 * On Ask Jainam specifically, bottom-right sits directly over the message
 * input's send button, so both this and `AmbientOmButton` move to the
 * top-right there instead, keeping the same relative stacking order.
 */
export function LanguageButton() {
  const { lang, toggle } = useLanguage();
  const insets = useSafeAreaInsets();
  const group = useSegments()[0];

  if (group === undefined || group === "onboarding") return null;

  const inTabs = group === "(tabs)";
  const isAskJainam = group === "ask-jainam";

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <Pressable
        onPress={toggle}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={lang === "hi" ? "Switch to English" : "हिंदी में देखें"}
        style={({ pressed }) => [
          styles.fab,
          isAskJainam
            ? { top: insets.top + 8 }
            : { bottom: (inTabs ? 96 : 28) + insets.bottom + 56 },
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.label}>{lang === "hi" ? "हिं" : "EN"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    right: 16,
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.goldDeep,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  pressed: { opacity: 0.8 },
  label: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.goldDeep,
  },
});
