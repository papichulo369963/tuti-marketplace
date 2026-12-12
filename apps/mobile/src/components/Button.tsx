// Tuti buttons. "primary" is red with a very soft gradient (Julio's pick);
// "outline" is white with a thin border.
import { Pressable, StyleSheet, type ViewStyle } from "react-native";
import { color, radius, space } from "../theme/tokens";
import { Txt } from "./Txt";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "outline";
  disabled?: boolean;
  style?: ViewStyle;
};

export function Button({ label, onPress, variant = "primary", disabled, style }: Props) {
  const primary = variant === "primary";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        primary ? styles.primary : styles.outline,
        { opacity: disabled ? 0.5 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
        style,
      ]}
    >
      <Txt variant="label-lg" color={primary ? color["on-primary"] : color["on-surface"]}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: space.lg,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: {
    backgroundColor: color.primary,
    experimental_backgroundImage: `linear-gradient(180deg, ${color["primary-container"]} 0%, ${color.primary} 100%)`,
  },
  outline: {
    backgroundColor: color["surface-container-lowest"],
    borderWidth: 1,
    borderColor: color["outline-variant"],
  },
});
