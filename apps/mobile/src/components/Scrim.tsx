// Dark fade behind text that sits on top of a photo, drawn in SVG so it
// looks the same on Android and in the browser.
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { color } from "../theme/tokens";

type Props = { direction: "up" | "down"; strength?: number };

export function Scrim({ direction, strength = 0.9 }: Props) {
  const id = `scrim-${direction}`;
  const [y1, y2] = direction === "up" ? ["1", "0"] : ["0", "1"];
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
    <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 1 1">
      <Defs>
        <LinearGradient id={id} x1="0" y1={y1} x2="0" y2={y2}>
          <Stop offset="0" stopColor={color.scrim} stopOpacity={strength} />
          <Stop offset="0.6" stopColor={color.scrim} stopOpacity={strength * 0.92} />
          <Stop offset="1" stopColor={color.scrim} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="1" height="1" fill={`url(#${id})`} />
    </Svg>
    </View>
  );
}
