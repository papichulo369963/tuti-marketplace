// White rounded box with a thin border, used for sections of a screen.
import { StyleSheet, View, type ViewProps } from "react-native";
import { color, radius, space } from "../theme/tokens";

export function Card({ style, ...rest }: ViewProps) {
  return <View {...rest} style={[styles.card, style]} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: color["surface-container-lowest"],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    padding: space.md,
    gap: space.sm,
  },
});
