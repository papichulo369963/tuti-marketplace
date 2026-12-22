// Spinner while something loads. If it takes long it says why: the server may be waking up.
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useI18n } from "../i18n/LanguageProvider";
import { color, space } from "../theme/tokens";
import { Txt } from "./Txt";

const SLOW_MS = 4000;

export function Loading({ onDark }: { onDark?: boolean }) {
  const { t } = useI18n();
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <View style={styles.box}>
      <ActivityIndicator color={onDark ? color["on-primary"] : color.primary} />
      {slow && (
        <Txt variant="body-md" color={onDark ? color["inverse-on-surface"] : color["on-surface-variant"]} style={styles.text}>
          {t("common.waking")}
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center", padding: space.section, gap: space.md },
  text: { textAlign: "center" },
});
