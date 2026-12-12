// Julio's Tuti logo, exactly as in his Stitch screens (packages/ui/logo):
// a red rounded square with the white "verified_user" shield (Google Material Symbols,
// Apache-2.0), then "TUTI", the slogan and a small Bolivian flag.
// The logo lettering stays "TUTI" as in Stitch; running text always says "Tuti".
import { StyleSheet, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { color, radius, space } from "../theme/tokens";
import { Txt } from "./Txt";

const SHIELD = "m436-347 228-228-42-41-183 183-101-101-44 44 142 143Zm44 266q-140-35-230-162.5T160-523v-238l320-120 320 120v238q0 152-90 279.5T480-81Zm0-62q115-38 187.5-143.5T740-523v-196l-260-98-260 98v196q0 131 72.5 236.5T480-143Zm0-337Z";

export function LogoMark({ size = 44 }: { size?: number }) {
  const icon = size / 2;
  return (
    <View style={{ width: size, height: size, borderRadius: radius.default, backgroundColor: color.primary, alignItems: "center", justifyContent: "center" }}>
      <Svg width={icon} height={icon} viewBox="0 -960 960 960">
        <Path d={SHIELD} fill={color["on-primary"]} />
      </Svg>
    </View>
  );
}

function Flag() {
  return (
    <Svg width={14} height={10} viewBox="0 0 18 12" style={styles.flag}>
      <Rect width={18} height={4} y={0} fill="#D52B1E" />
      <Rect width={18} height={4} y={4} fill="#F9E300" />
      <Rect width={18} height={4} y={8} fill="#007934" />
    </Svg>
  );
}

/** Mark + "TUTI" + slogan with flag. compact hides the slogan. */
export function Logo({ size = 36, compact = false }: { size?: number; compact?: boolean }) {
  return (
    <View style={styles.row} accessible accessibilityRole="image" accessibilityLabel="Tuti">
      <LogoMark size={size} />
      <View>
        <Txt variant="title-lg" style={styles.word}>TUTI</Txt>
        {!compact && (
          <View style={styles.slogan}>
            <Txt variant="label-md" color={color["on-surface-variant"]}>Tu tiendita de confianza</Txt>
            <Flag />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  word: { lineHeight: 22 },
  slogan: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 },
  flag: { borderRadius: 2 },
});
