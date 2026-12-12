// One line of a money breakdown: label on the left, amount on the right.
import { StyleSheet, View } from "react-native";
import { color } from "../theme/tokens";
import { Txt } from "./Txt";

type Props = { label: string; amount: string; total?: boolean; amountColor?: string };

export function AmountRow({ label, amount, total, amountColor }: Props) {
  return (
    <View style={[styles.row, total && styles.total]}>
      <Txt variant={total ? "title-md" : "body-md"} color={total ? color["on-surface"] : color["on-surface-variant"]}>
        {label}
      </Txt>
      <Txt variant={total ? "title-md" : "body-md"} color={amountColor ?? (total ? color.primary : color["on-surface"])}>
        {amount}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  total: { borderTopWidth: 1, borderTopColor: color["outline-variant"], paddingTop: 8, marginTop: 2 },
});
