// The 4 steps of a purchase, with the done ones checked in green.
import { StyleSheet, View } from "react-native";
import { JOURNEY_STEPS } from "../data/orderStatus";
import { useI18n } from "../i18n/LanguageProvider";
import { color, radius, space } from "../theme/tokens";
import { Icon } from "./Icon";
import { Txt } from "./Txt";

export function JourneySteps({ stepsDone }: { stepsDone: number }) {
  const { t } = useI18n();
  return (
    <View style={styles.list}>
      {JOURNEY_STEPS.map((key, i) => {
        const done = i < stepsDone;
        const current = i === stepsDone;
        return (
          <View key={key} style={styles.row}>
            <View style={[styles.dot, done && styles.dotDone, current && styles.dotCurrent]}>
              {done && <Icon name="check" size={14} color={color["on-tertiary"]} strokeWidth={3} />}
            </View>
            <Txt variant={current ? "title-md" : "body-md"} color={done || current ? color["on-surface"] : color["on-surface-variant"]}>
              {t(key)}
            </Txt>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  dot: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: color["outline-variant"],
    alignItems: "center",
    justifyContent: "center",
  },
  dotDone: { backgroundColor: color.tertiary, borderColor: color.tertiary },
  dotCurrent: { borderColor: color.primary },
});
