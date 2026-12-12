// Tuti buttons, the same on Android and the web.
// "primary": red with a very soft top-to-bottom gradient (Julio's pick), drawn with SVG so it
// shows on every platform. "outline": white with a thin border.
// Press: shrinks to 0.96 in 150 ms with ease-out and springs back (shared kit rule);
// a disabled button never moves.
import { useId, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, type ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { color, radius, space } from "../theme/tokens";
import { Txt } from "./Txt";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "outline";
  disabled?: boolean;
  style?: ViewStyle;
};

export const PRESS_SCALE = 0.96;
export const PRESS_MS = 150;

export function usePressScale(disabled?: boolean) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (value: number) =>
    Animated.timing(scale, { toValue: value, duration: PRESS_MS, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  return {
    style: { transform: [{ scale }] },
    onPressIn: () => { if (!disabled) to(PRESS_SCALE); },
    onPressOut: () => to(1),
  };
}

function SoftGradient() {
  // Each button needs its own gradient id: on the web every screen stays in the page, and
  // url(#id) picks the first match, which may sit in a hidden screen and draw nothing.
  const id = `tutiPrimary${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 10 10">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color["primary-container"]} />
          <Stop offset="1" stopColor={color.primary} />
        </LinearGradient>
      </Defs>
      <Rect width="10" height="10" fill={`url(#${id})`} />
    </Svg>
  );
}

export function Button({ label, onPress, variant = "primary", disabled, style }: Props) {
  const primary = variant === "primary";
  const press = usePressScale(disabled);
  return (
    <Animated.View style={[press.style, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !!disabled }}
        onPress={onPress}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        disabled={disabled}
        style={[styles.base, primary ? styles.primary : styles.outline, { opacity: disabled ? 0.5 : 1 }]}
      >
        {primary && <SoftGradient />}
        <Txt variant="label-lg" color={primary ? color["on-primary"] : color["on-surface"]}>
          {label}
        </Txt>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: space.lg,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  primary: {
    backgroundColor: color.primary,
  },
  outline: {
    backgroundColor: color["surface-container-lowest"],
    borderWidth: 1,
    borderColor: color["outline-variant"],
  },
});
