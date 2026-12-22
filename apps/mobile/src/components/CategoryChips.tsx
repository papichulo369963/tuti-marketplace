// Row of category chips over the feed. null means "Para ti" (everything).
import { Pressable, ScrollView, StyleSheet } from "react-native";
import { useI18n } from "../i18n/LanguageProvider";
import { color, radius, space } from "../theme/tokens";
import { Txt } from "./Txt";

type Props = { categories: string[]; selected: string | null; onSelect: (c: string | null) => void };

export function CategoryChips({ categories, selected, onSelect }: Props) {
  const { t, fixed } = useI18n();
  const items: { key: string | null; label: string }[] = [
    { key: null, label: t("discover.forYou") },
    ...categories.map((c) => ({ key: c, label: fixed(c) })),
  ];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {items.map((item) => {
        const active = item.key === selected;
        return (
          <Pressable
            key={item.label}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(item.key)}
            style={[styles.chip, { backgroundColor: active ? color.primary : "rgba(0,0,0,0.55)" }]}
          >
            <Txt variant="label-md" color={color["on-primary"]}>{item.label}</Txt>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 6, paddingHorizontal: space.md },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full },
});
