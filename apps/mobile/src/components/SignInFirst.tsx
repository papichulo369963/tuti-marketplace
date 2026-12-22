// What a section shows to someone without an account.
import { StyleSheet, View } from "react-native";
import type { MessageKey } from "../i18n/es";
import { useI18n } from "../i18n/LanguageProvider";
import { useNeedAccount } from "../session/useNeedAccount";
import { color, space } from "../theme/tokens";
import { Art } from "./Art";
import { Button } from "./Button";
import { Txt } from "./Txt";

export function SignInFirst({ why, next }: { why: MessageKey; next: string }) {
  const { t } = useI18n();
  const needAccount = useNeedAccount();
  return (
    <View style={styles.box}>
      <Art name="guideWaving" size={180} />
      <Txt variant="body-lg" color={color["on-surface-variant"]} style={styles.text}>{t(why)}</Txt>
      <Button label={t("login.enter")} onPress={() => needAccount(() => undefined, next)} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", gap: space.md, paddingTop: space.xl },
  text: { textAlign: "center" },
});
