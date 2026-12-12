// Provisional Tuti mark, following the Stitch logo: red rounded square with a white
// shield-and-check, plus the name. Swap for the shared kit's logo file when it lands.
import { StyleSheet, View } from "react-native";
import { color, radius, space } from "../theme/tokens";
import { Icon } from "./Icon";
import { Txt } from "./Txt";

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <View style={styles.row} accessibilityRole="image" accessibilityLabel="Tuti">
      <View style={[styles.square, { width: size, height: size }]}>
        <Icon name="shield" size={size * 0.6} color={color["on-primary"]} />
      </View>
      <Txt variant="headline-md" color={color.primary}>Tuti</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  square: { borderRadius: radius.md, backgroundColor: color.primary, alignItems: "center", justifyContent: "center" },
});
