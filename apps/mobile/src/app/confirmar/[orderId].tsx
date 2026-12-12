// Confirm receipt (Stitch screen 05.3): three checks, then the money goes to the seller.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Icon } from "../../components/Icon";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import type { MessageKey } from "../../i18n/es";
import { useI18n } from "../../i18n/LanguageProvider";
import { color, radius, space } from "../../theme/tokens";

const CHECKS: MessageKey[] = ["confirm.check1", "confirm.check2", "confirm.check3"];

export default function ConfirmScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { t } = useI18n();
  const [checked, setChecked] = useState<boolean[]>(CHECKS.map(() => false));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const allChecked = checked.every(Boolean);

  const toggle = (i: number) => setChecked((c) => c.map((v, j) => (j === i ? !v : v)));

  const release = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.confirmReceipt(orderId);
      router.back();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title={t("confirm.title")} />
      <ScrollView contentContainerStyle={styles.body}>
        <Txt variant="body-lg">{t("confirm.intro")}</Txt>
        <Card>
          {CHECKS.map((key, i) => (
            <Pressable
              key={key}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: checked[i] }}
              onPress={() => toggle(i)}
              style={styles.check}
            >
              <View style={[styles.box, checked[i] && styles.boxOn]}>
                {checked[i] && <Icon name="check" size={16} color={color["on-tertiary"]} strokeWidth={3} />}
              </View>
              <Txt variant="body-lg" style={styles.flex}>{t(key)}</Txt>
            </Pressable>
          ))}
        </Card>
        <Txt variant="body-md" color={color["on-surface-variant"]}>{t("confirm.problem")}</Txt>
        {error && <Txt variant="body-md" color={color.error}>{error === "offline" ? t("error.offline") : t("error.generic")}</Txt>}
      </ScrollView>
      <SafeAreaView edges={["bottom"]} style={styles.bar}>
        <Button label={t("confirm.release")} onPress={release} disabled={!allChecked || busy} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  body: { padding: space["page-margin"], gap: space.md, width: "100%", maxWidth: 560, alignSelf: "center" },
  check: { flexDirection: "row", alignItems: "center", gap: space.md, minHeight: 48 },
  box: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: color.outline,
    alignItems: "center",
    justifyContent: "center",
  },
  boxOn: { backgroundColor: color.tertiary, borderColor: color.tertiary },
  flex: { flex: 1 },
  bar: {
    backgroundColor: color["surface-container-lowest"],
    borderTopWidth: 1,
    borderTopColor: color["outline-variant"],
    padding: space.md,
  },
});
