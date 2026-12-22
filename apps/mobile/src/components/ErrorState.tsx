// Friendly error box with a button to try again, or to sign in when that is what is missing. Never shows technical details.
import { StyleSheet, View } from "react-native";
import { errorText, NEEDS_ACCOUNT } from "../data/errorText";
import { useI18n } from "../i18n/LanguageProvider";
import { useNeedAccount } from "../session/useNeedAccount";
import { space } from "../theme/tokens";
import { Button } from "./Button";
import { Txt } from "./Txt";

export function ErrorState({ error, onRetry, textColor }: { error: string; onRetry: () => void; textColor?: string }) {
  const { t } = useI18n();
  const needAccount = useNeedAccount();
  const signIn = error === NEEDS_ACCOUNT;
  return (
    <View style={styles.box}>
      <Txt variant="body-lg" color={textColor} style={styles.text}>{errorText(t, error)}</Txt>
      <Button
        label={t(signIn ? "login.enter" : "common.retry")}
        variant={signIn ? "primary" : "outline"}
        onPress={signIn ? () => needAccount(onRetry) : onRetry}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center", padding: space.xl, gap: space.md },
  text: { textAlign: "center" },
});
