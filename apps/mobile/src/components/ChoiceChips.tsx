// Pick one option from a short list (zones, categories, condition): rounded chips,
// the chosen one filled in primary red.
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { color, radius, space } from "../theme/tokens";
import { Txt } from "./Txt";

type Props = {
  options: readonly string[];
  selected: string | null;
  onSelect: (value: string) => void;
  label?: string;
  // One line that scrolls sideways instead of wrapping (long lists on a phone).
  scroll?: boolean;
  // Show different words than the values (for example translated sort names).
  labels?: Record<string, string>;
  // "sm": the compact chips of Stitch's catalog filters.
  size?: "md" | "sm";
};

export function ChoiceChips({ options, selected, onSelect, label, scroll, labels, size = "md" }: Props) {
  const chips = (
    <View style={[styles.row, scroll && styles.oneLine]} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((option) => {
        const active = option === selected;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(option)}
            style={[styles.chip, size === "sm" && styles.small, active && styles.active]}
          >
            <Txt variant={size === "sm" ? "label-md" : "label-lg"} color={active ? color["on-primary"] : size === "sm" ? color["on-surface-variant"] : color["on-surface"]}>{labels?.[option] ?? option}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
  return scroll ? (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {chips}
    </ScrollView>
  ) : (
    chips
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  oneLine: { flexWrap: "nowrap" },
  chip: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    backgroundColor: color["surface-container-lowest"],
  },
  small: { paddingHorizontal: 12, paddingVertical: space.xs },
  active: { backgroundColor: color.primary, borderColor: color.primary },
});
