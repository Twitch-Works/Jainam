import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSegments } from "expo-router";
import { SoundIcon } from "@/components/icons";
import { useAmbientOm } from "@/lib/ambientOm";
import { colors, radius } from "@/theme";

/**
 * Floating control for the ambient Oṃ hum — sits bottom-right over every screen
 * from the auth screen onward (hidden during onboarding). Tap to mute/unmute;
 * struck-through speaker = muted by the user.
 *
 * On Ask Jainam specifically, bottom-right sits directly over the message
 * input's send button, so it moves to the top-right there instead — see
 * `LanguageButton`, which stacks with it and needs the same exception.
 */
export function AmbientOmButton() {
  const { enabled, suspended, toggle } = useAmbientOm();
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
        accessibilityRole="switch"
        accessibilityState={{ checked: enabled }}
        accessibilityLabel={enabled ? "Mute ambient Om" : "Play ambient Om"}
        style={({ pressed }) => [
          styles.fab,
          isAskJainam
            ? { top: insets.top + 64 }
            : { bottom: (inTabs ? 96 : 28) + insets.bottom },
          !enabled && styles.fabMuted,
          suspended && enabled && styles.fabDim,
          pressed && styles.fabPressed,
        ]}
      >
        <SoundIcon size={22} color={colors.cream} muted={!enabled} />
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
    backgroundColor: colors.goldDeep,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  fabMuted: { backgroundColor: colors.textMuted },
  fabDim: { opacity: 0.6 },
  fabPressed: { opacity: 0.85 },
});
