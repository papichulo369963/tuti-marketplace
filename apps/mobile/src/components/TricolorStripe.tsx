// The 3 px red-yellow-green stripe from the Tuti design system.
import { StyleSheet, View } from "react-native";
import { color } from "../theme/tokens";

export function TricolorStripe() {
  return (
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.part, { backgroundColor: color.primary }]} />
      <View style={[styles.part, { backgroundColor: color["secondary-container"] }]} />
      <View style={[styles.part, { backgroundColor: color.tertiary }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", height: 3, width: "100%" },
  part: { flex: 1 },
});
