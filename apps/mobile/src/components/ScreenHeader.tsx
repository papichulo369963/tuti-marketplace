// Header for inner screens: tricolor stripe, back button, a title and an optional action on the right.
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useI18n } from "../i18n/LanguageProvider";
import { useWide } from "../layout/useWide";
import { color, space } from "../theme/tokens";
import { Icon } from "./Icon";
import { TricolorStripe } from "./TricolorStripe";
import { Txt } from "./Txt";

export function ScreenHeader({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  const { t } = useI18n();
  const wide = useWide();
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/")));
  return (
    <SafeAreaView edges={["top"]} style={styles.wrap}>
      {!wide && <TricolorStripe />}
      <View style={[styles.row, wide && styles.rowWide]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t("common.back")} onPress={back} style={styles.back} hitSlop={8}>
          <Icon name="back" color={color["on-surface-variant"]} />
        </Pressable>
        <Txt variant="title-lg" numberOfLines={1} style={styles.title}>{title}</Txt>
        {right}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: color["surface-container-lowest"], borderBottomWidth: 1, borderBottomColor: color["outline-variant"] },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm, paddingHorizontal: space.md, paddingVertical: 10 },
  // Computer layout: same 1280 px column as the top bar.
  rowWide: { width: "100%", maxWidth: 1280, alignSelf: "center", paddingHorizontal: space.lg },
  back: { padding: 4 },
  title: { flex: 1 },
});
