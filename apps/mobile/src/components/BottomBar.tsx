// White bar fixed at the bottom of a screen for its main action. On wide screens its
// content stays in the same centered column as the form above it (docs/diseno/pantalla-ancha.md).
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { color, space } from "../theme/tokens";

export const COLUMN_MAX = 560;

export function BottomBar({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView edges={["bottom"]} style={styles.bar}>
      <View style={styles.inner}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: color["surface-container-lowest"],
    borderTopWidth: 1,
    borderTopColor: color["outline-variant"],
    padding: space.md,
  },
  inner: { width: "100%", maxWidth: COLUMN_MAX, alignSelf: "center" },
});
