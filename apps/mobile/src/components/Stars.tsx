// Five stars: to show a rating, or to choose one when onChange is given.
import { Pressable, StyleSheet, View } from "react-native";
import { useI18n } from "../i18n/LanguageProvider";
import { color } from "../theme/tokens";
import { Icon } from "./Icon";

export function Stars({ value, onChange, size = 20 }: { value: number; onChange?: (stars: number) => void; size?: number }) {
  const { t } = useI18n();
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable
          key={n}
          disabled={!onChange}
          accessibilityRole={onChange ? "button" : undefined}
          accessibilityLabel={t("rate.stars", { count: n })}
          onPress={() => onChange?.(n)}
        >
          <Icon name="star" size={size} filled={n <= value} color={n <= value ? color["secondary-container"] : color.outline} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", gap: 4 } });
