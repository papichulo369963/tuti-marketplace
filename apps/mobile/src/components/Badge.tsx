// Small red counter on top of an icon.
import { StyleSheet, View } from "react-native";
import { color, radius } from "../theme/tokens";
import { Txt } from "./Txt";

export function Badge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <View style={styles.badge}>
      <Txt variant="label-md" color={color["on-primary"]}>{count > 9 ? "9+" : count}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: "absolute",
    top: -4,
    right: -8,
    minWidth: 18,
    paddingHorizontal: 4,
    borderRadius: radius.full,
    alignItems: "center",
    backgroundColor: color.primary,
  },
});
