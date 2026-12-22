// One line of a list: picture, title, detail and an optional label. Tapping opens it.
import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { api } from "../data/api";
import { color, radius, space } from "../theme/tokens";
import { Icon, type IconName } from "./Icon";
import { Txt } from "./Txt";

type Props = {
  title: string;
  detail?: string;
  image?: string;
  icon?: IconName;
  extra?: ReactNode;
  /** Something new to see: the title carries a red dot. */
  dot?: boolean;
  onPress?: () => void;
};

export function ListRow({ title, detail, image, icon, extra, dot, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {image && <Image source={api.imageUrl(image)} style={styles.thumb} contentFit="cover" />}
      {icon && <Icon name={icon} color={color.primary} />}
      <View style={styles.flex}>
        <View style={styles.titleRow}>
          <Txt variant="title-md" numberOfLines={image ? 1 : 2} style={styles.title}>{title}</Txt>
          {dot && <View style={styles.dot} />}
        </View>
        {detail ? <Txt variant="body-md" color={color["on-surface-variant"]} numberOfLines={3}>{detail}</Txt> : null}
        {extra}
      </View>
      {onPress && <Icon name="chevron_right" color={color.outline} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    backgroundColor: color["surface-container-lowest"],
  },
  pressed: { opacity: 0.85 },
  thumb: { width: 64, height: 64, borderRadius: radius.default, backgroundColor: color["surface-container"] },
  flex: { flex: 1, gap: 4 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: space.sm },
  title: { flexShrink: 1 },
  dot: { width: 10, height: 10, borderRadius: radius.full, backgroundColor: color.primary },
});
