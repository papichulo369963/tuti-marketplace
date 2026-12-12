// Friendly error box with a retry button. Never shows technical details.
import { StyleSheet, View } from "react-native";
import { useI18n } from "../i18n/LanguageProvider";
import { space } from "../theme/tokens";
import { Button } from "./Button";
import { Txt } from "./Txt";

export function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  const { t } = useI18n();
  const text = error === "offline" ? t("error.offline") : t("error.generic");
  return (
    <View style={styles.box}>
      <Txt variant="body-lg" style={styles.text}>{text}</Txt>
      <Button label={t("common.retry")} variant="outline" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: "center", justifyContent: "center", padding: space.xl, gap: space.md },
  text: { textAlign: "center" },
});
