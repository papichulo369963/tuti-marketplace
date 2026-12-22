// You: account, messages, notices, saved products, help and language.
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Linking, Platform, StyleSheet } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ChoiceChips } from "../../components/ChoiceChips";
import { ListRow } from "../../components/ListRow";
import { TabPage } from "../../components/TabPage";
import { Txt } from "../../components/Txt";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatPhone } from "../../session/phone";
import { useSession } from "../../session/SessionProvider";
import { useNeedAccount } from "../../session/useNeedAccount";
import { color, space } from "../../theme/tokens";

export default function YouScreen() {
  const { t, language, setLanguage } = useI18n();
  const { me, unread, signOut, refresh } = useSession();
  const needAccount = useNeedAccount();
  useFocusEffect(useCallback(() => { if (me) refresh(); }, [me?.handle, refresh])); // eslint-disable-line react-hooks/exhaustive-deps
  const names = { es: t("settings.language.es"), en: t("settings.language.en") };

  return (
    <TabPage title={t("tab.you")}>
      {me ? (
        <>
          <Card>
            <Txt variant="title-lg">{me.name}</Txt>
            <Txt variant="body-md" color={color["on-surface-variant"]}>{formatPhone(me.phone)} · {me.zone}</Txt>
            <Txt variant="body-md" color={color["on-surface-variant"]}>
              {me.rating === null ? t("person.new") : `★ ${me.rating.toFixed(1)} (${me.rating_count})`} · {t("person.sales", { count: me.sales_count })} · {t("person.purchases", { count: me.purchases_count })}
            </Txt>
          </Card>
          <ListRow icon="chat_bubble" title={t("chats.title")} dot={unread.chats > 0} onPress={() => router.push("/chats")} />
          <ListRow icon="notifications" title={t("notices.title")} dot={unread.notices > 0} onPress={() => router.push("/avisos")} />
          <ListRow icon="favorite" title={t("saved.title")} onPress={() => router.push("/guardados")} />
          <ListRow icon="edit" title={t("account.title")} onPress={() => router.push("/cuenta")} />
        </>
      ) : (
        <Card>
          <Txt variant="body-lg">{t("you.signIn")}</Txt>
          <Button label={t("login.enter")} onPress={() => needAccount(() => undefined, "/perfil")} />
        </Card>
      )}
      <ListRow icon="help" title={t("help.title")} onPress={() => router.push("/ayuda")} />
      {Platform.OS === "web" && (
        <ListRow icon="open_in_new" title={t("you.about")} onPress={() => Linking.openURL("/conoce/")} />
      )}

      <Txt variant="title-md" style={styles.section}>{t("settings.language")}</Txt>
      <ChoiceChips
        label={t("settings.language")}
        options={[names.es, names.en]}
        selected={names[language]}
        onSelect={(name) => setLanguage(name === names.en ? "en" : "es")}
      />
      {me && <Button label={t("settings.signOut")} variant="outline" onPress={signOut} style={styles.section} />}
    </TabPage>
  );
}

const styles = StyleSheet.create({ section: { marginTop: space.lg } });
