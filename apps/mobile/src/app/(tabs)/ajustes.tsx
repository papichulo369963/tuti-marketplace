// Settings: choose the app language (Spanish or English) and see where data comes from.
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { TricolorStripe } from "../../components/TricolorStripe";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { useI18n, type Language } from "../../i18n/LanguageProvider";
import { color, radius, space } from "../../theme/tokens";

const LANGUAGES: Language[] = ["es", "en"];

export default function SettingsScreen() {
  const { t, language, setLanguage } = useI18n();
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TricolorStripe />
      <ScrollView contentContainerStyle={styles.content}>
        <Txt variant="headline-md">{t("settings.title")}</Txt>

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
  rowBorder: { borderTopWidth: 1, borderTopColor: color["outline-variant"] },
});
