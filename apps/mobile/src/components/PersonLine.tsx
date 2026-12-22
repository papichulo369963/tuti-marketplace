// A person with their stars and sales. Tapping opens their public profile.
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import type { Person } from "../data/types";
import { useI18n } from "../i18n/LanguageProvider";
import { color, space } from "../theme/tokens";
import { Icon } from "./Icon";
import { Txt } from "./Txt";

export function PersonLine({ person, label }: { person: Person; label?: string }) {
  const { t } = useI18n();
  const open = () => router.push({ pathname: "/persona/[handle]", params: { handle: person.handle.replace("@", "") } });
  return (
    <Pressable accessibilityRole="button" onPress={open} style={styles.row}>
      <Icon name="person" color={color.primary} />
      <View style={styles.flex}>
        {label && <Txt variant="label-md" color={color["on-surface-variant"]}>{label}</Txt>}
        <Txt variant="title-md">{person.name}</Txt>
        <Txt variant="body-md" color={color["on-surface-variant"]}>
          {person.rating === null ? t("person.new") : `★ ${person.rating.toFixed(1)} (${person.rating_count})`} · {t("person.sales", { count: person.sales_count })}
        </Txt>
      </View>
      <Icon name="chevron_right" color={color.outline} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.md },
  flex: { flex: 1 },
});
