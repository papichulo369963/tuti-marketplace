// "I have the product" (Stitch screen 05.3). Three checks first.
// In-person handover: the checks reveal the delivery code; the seller types it
// and the money is released at once. Seller shipping (hidden at launch): the
// checks release the money directly.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ErrorState } from "../../components/ErrorState";
import { Icon } from "../../components/Icon";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Txt } from "../../components/Txt";
import { formatDeliveryCode } from "../../config/deliveryCode";
import { api } from "../../data/api";
import type { Order } from "../../data/types";
import { useLoad } from "../../data/useLoad";
import type { MessageKey } from "../../i18n/es";
import { useI18n } from "../../i18n/LanguageProvider";
import { color, radius, space } from "../../theme/tokens";

const CHECKS: MessageKey[] = ["confirm.check1", "confirm.check2", "confirm.check3"];

export default function ConfirmScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { t } = useI18n();
  const loaded = useLoad(() => api.order(orderId), [orderId]);

  return (
    <View style={styles.screen}>
      <ScreenHeader title={t("confirm.title")} />
      {loaded.loading && !loaded.data && <ActivityIndicator style={styles.loading} color={color.primary} />}
      {loaded.error && <ErrorState error={loaded.error} onRetry={loaded.reload} />}
      {loaded.data && <ConfirmBody order={loaded.data} />}
    </View>
  );
}

function ConfirmBody({ order }: { order: Order }) {
  const { t } = useI18n();
  const inHand = order.delivery_type === "en_mano";
  const [checked, setChecked] = useState<boolean[]>(CHECKS.map(() => false));
  const [showCode, setShowCode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const allChecked = checked.every(Boolean);

  const toggle = (i: number) => setChecked((c) => c.map((v, j) => (j === i ? !v : v)));

  // While the code is on screen, watch for the seller typing it.
  useEffect(() => {
    if (!showCode) return;
    const timer = setInterval(async () => {
      const fresh = await api.order(order.id).catch(() => null);
      if (fresh?.state === "Liberado") router.back();
    }, 3000);
    return () => clearInterval(timer);
  }, [showCode, order.id]);

  const run = async (action: () => Promise<Order>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      router.back();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  if (showCode && order.delivery_code) {
    return (
      <>
        <ScrollView contentContainerStyle={styles.body}>
          <Card style={styles.codeCard}>
            <Txt variant="label-md" color={color["on-surface-variant"]}>{t("order.code.title")}</Txt>
            <Txt variant="display-lg-mobile" style={styles.code}>{formatDeliveryCode(order.delivery_code)}</Txt>
            <Txt variant="body-md" color={color["on-surface-variant"]} style={styles.center}>{t("code.give")}</Txt>
            <View style={styles.waiting}>
              <ActivityIndicator size="small" color={color.primary} />
              <Txt variant="body-md" color={color["on-surface-variant"]}>{t("code.waiting")}</Txt>
            </View>
          </Card>
          {error && <Txt variant="body-md" color={color.error}>{errorText(t, error)}</Txt>}
        </ScrollView>
        {/* Test data mode only: a build connected to the server never shows this button. */}
        {api.kind === "preview" && (
          <SafeAreaView edges={["bottom"]} style={styles.bar}>
            <Button
              label={t("code.simulateSeller")}
              variant="outline"
              disabled={busy}
              onPress={() => run(() => api.enterDeliveryCode(order.id, order.delivery_code ?? ""))}
            />
          </SafeAreaView>
        )}
      </>
    );
  }

  return (
    <>
      <ScrollView contentContainerStyle={styles.body}>
        <Txt variant="body-lg">{inHand ? t("confirm.introCode") : t("confirm.intro")}</Txt>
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
                {checked[i] && <Icon name="check" size={16} color={color["on-tertiary"]} />}
              </View>
              <Txt variant="body-lg" style={styles.flex}>{t(key)}</Txt>
            </Pressable>
          ))}
        </Card>
        <Txt variant="body-md" color={color["on-surface-variant"]}>{t("confirm.problem")}</Txt>
        {error && <Txt variant="body-md" color={color.error}>{errorText(t, error)}</Txt>}
      </ScrollView>
      <SafeAreaView edges={["bottom"]} style={styles.bar}>
        {inHand ? (
          <Button label={t("confirm.showCode")} onPress={() => setShowCode(true)} disabled={!allChecked} />
        ) : (
          <Button label={t("confirm.release")} onPress={() => run(() => api.confirmReceipt(order.id))} disabled={!allChecked || busy} />
        )}
      </SafeAreaView>
    </>
  );
}

function errorText(t: (key: MessageKey) => string, error: string): string {
  if (error === "offline") return t("error.offline");
  if (error === "wrongCode") return t("code.wrong");
  if (error === "codeLocked") return t("code.locked");
  return t("error.generic");
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  loading: { marginTop: space.section },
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
  codeCard: { alignItems: "center", borderColor: color.tertiary, gap: space.sm },
  waiting: { flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: space.sm },
  code: { letterSpacing: 6 },
  center: { textAlign: "center" },
  bar: {
    backgroundColor: color["surface-container-lowest"],
    borderTopWidth: 1,
    borderTopColor: color["outline-variant"],
    padding: space.md,
  },
});
