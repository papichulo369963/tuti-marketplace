// Small rounded label, e.g. "Pago protegido" or a product condition.
import { StyleSheet, View } from "react-native";
import { radius } from "../theme/tokens";
import { Icon, type IconName } from "./Icon";
import { Txt } from "./Txt";

type Props = { label: string; background: string; foreground: string; icon?: IconName };

export function Pill({ label, background, foreground, icon }: Props) {
  return (
    <View style={[styles.pill, { backgroundColor: background }]}>
      {icon && <Icon name={icon} size={14} color={foreground} />}
      <Txt variant="label-md" color={foreground}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.full,
    alignSelf: "flex-start",
  },
});
