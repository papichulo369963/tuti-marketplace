// Friendly error box with a retry button. Never shows technical details.
import { StyleSheet, View } from "react-native";
import { errorText } from "../data/errorText";
import { useI18n } from "../i18n/LanguageProvider";
import { space } from "../theme/tokens";
import { Button } from "./Button";
import { Txt } from "./Txt";

export function ErrorState({ error, onRetry, textColor }: { error: string; onRetry: () => void; textColor?: string }) {
  const { t } = useI18n();
  return (
    <View style={styles.box}>
      <Txt variant="body-lg" color={textColor} style={styles.text}>{errorText(t, error)}</Txt>
      <Button label={t("common.retry")} variant="outline" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center", padding: space.xl, gap: space.md },
  text: { textAlign: "center" },
});
