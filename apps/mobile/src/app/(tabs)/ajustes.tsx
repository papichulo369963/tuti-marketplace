// Settings: choose the app language (Spanish or English) and see where data comes from.
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { TricolorStripe } from "../../components/TricolorStripe";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { useI18n, type Language } from "../../i18n/LanguageProvider";
import { router } from "expo-router";
import { Button } from "../../components/Button";
import { formatPhone } from "../../session/phone";
import { useSession } from "../../session/SessionProvider";
import { color, radius, space } from "../../theme/tokens";

const LANGUAGES: Language[] = ["es", "en"];

export default function SettingsScreen() {
  const { t, language, setLanguage } = useI18n();
  const { profile, signOut } = useSession();
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TricolorStripe />
      <ScrollView contentContainerStyle={styles.content}>
        <Txt variant="headline-md">{t("settings.title")}</Txt>

        <Txt variant="title-md" style={styles.section}>{t("settings.account")}</Txt>
        {profile ? (
          <View style={[styles.card, styles.account]}>
            <Txt variant="title-md">{profile.name}</Txt>
            <Txt variant="body-md" color={color["on-surface-variant"]}>{formatPhone(profile.phone)} · {profile.zone}</Txt>
            <Button label={t("settings.signOut")} variant="outline" onPress={signOut} />
          </View>
        ) : (
          <Button label={t("settings.signIn")} onPress={() => router.push("/ingresar")} />
        )}

        <Pressable
          accessibilityRole="link"
          onPress={() => router.push("/guardados")}
          style={[styles.card, styles.row, styles.linkRow]}
        >
          <Icon name="bookmark" color={color.primary} />
          <Txt variant="body-lg" style={styles.flex}>{t("settings.saved")}</Txt>
          <Icon name="chevron_right" color={color["on-surface-variant"]} />
        </Pressable>

        <Txt variant="title-md" style={styles.section}>{t("settings.language")}</Txt>
        <View style={styles.card}>
          {LANGUAGES.map((lang, i) => (
            <Pressable
              key={lang}
              accessibilityRole="radio"
              accessibilityState={{ selected: language === lang }}
              onPress={() => setLanguage(lang)}
              style={[styles.row, i > 0 && styles.rowBorder]}
            >
              <Txt variant="body-lg">{t(`settings.language.${lang}`)}</Txt>
              {language === lang && <Icon name="check" color={color.primary} />}
            </Pressable>
          ))}
        </View>

        <Txt variant="title-md" style={styles.section}>{t("settings.data")}</Txt>
        <View style={[styles.card, styles.row]}>
          <Txt variant="body-md" color={color["on-surface-variant"]}>
            {api.kind === "preview" ? t("settings.data.preview") : t("settings.data.server")}
          </Txt>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  linkRow: { marginTop: space.md, gap: space.sm },
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: color["background-aguayo"] },
  content: { padding: space["page-margin"], gap: space.sm },
  section: { marginTop: space.lg },
  card: {
    backgroundColor: color["surface-container-lowest"],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color["outline-variant"],
  },
  row: {
    minHeight: 52,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  account: { padding: space.md, gap: space.sm },
  rowBorder: { borderTopWidth: 1, borderTopColor: color["outline-variant"] },
});
