// Pick one option from a short list (zones, categories, condition): rounded chips,
// the chosen one filled in primary red.
import { Pressable, StyleSheet, View } from "react-native";
import { color, radius, space } from "../theme/tokens";
import { Txt } from "./Txt";

type Props = { options: readonly string[]; selected: string | null; onSelect: (value: string) => void; label?: string; show?: (option: string) => string };

export function ChoiceChips({ options, selected, onSelect, label, show = (option) => option }: Props) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((option) => {
        const active = option === selected;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(option)}
            style={[styles.chip, active && styles.active]}
          >
            <Txt variant="label-lg" color={active ? color["on-primary"] : color["on-surface"]}>{show(option)}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  chip: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    backgroundColor: color["surface-container-lowest"],
  },
  active: { backgroundColor: color.primary, borderColor: color.primary },
});
