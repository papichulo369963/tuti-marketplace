// One sale, seen by the seller: what they get, where the money is, and the box
// to type the buyer's delivery code. Typing the right code releases the money.
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { Art } from "../../components/Art";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ErrorState } from "../../components/ErrorState";
import { Field } from "../../components/Field";
import { JourneySteps } from "../../components/JourneySteps";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusPill } from "../../components/StatusPill";
import { Txt } from "../../components/Txt";
import { cleanDeliveryCode } from "../../config/deliveryCode";
import { rules } from "../../config/rules";
import { api } from "../../data/api";
import { SALE_STEPS, canConfirmReceipt, orderStatus } from "../../data/orderStatus";
import type { Order } from "../../data/types";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatBsExact } from "../../money/formatBs";
import { color, radius, space } from "../../theme/tokens";

export default function SaleScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { t } = useI18n();
  const loaded = useLoad(() => api.order(orderId), [orderId]);

  return (
    <View style={styles.screen}>
      <ScreenHeader title={t("sale.title", { id: orderId })} onBack={() => router.replace("/vender")} />
      {loaded.loading && !loaded.data && <ActivityIndicator style={styles.loading} color={color.primary} />}
      {loaded.error && <ErrorState error={loaded.error} onRetry={loaded.reload} />}
      {loaded.data && <SaleBody order={loaded.data} onChange={loaded.reload} />}
    </View>
  );
}

function SaleBody({ order, onChange }: { order: Order; onChange: () => void }) {
  const { t } = useI18n();
  const status = orderStatus(order.state);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const waitingForCode = order.delivery_type === "en_mano" && canConfirmReceipt(order.state) && !order.code_locked;
  const zone = order.delivery_label.split("·").pop()?.trim() ?? "";

  const submit = async () => {
    if (code.length !== rules.deliveryCodeDigits) {
      setError(t("sale.code.invalid", { digits: rules.deliveryCodeDigits }));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.enterDeliveryCode(order.id, code);
      onChange();
    } catch (e) {
      const m = (e as Error).message;
      setError(m === "wrongCode" ? t("code.wrong") : m === "codeLocked" ? t("code.locked") : m === "offline" ? t("error.offline") : t("error.generic"));
      if (m === "codeLocked") onChange();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
      <Card style={styles.productRow}>
        <Image source={api.imageUrl(order.product_image)} style={styles.thumb} contentFit="cover" />
        <View style={styles.flex}>
          <Txt variant="title-md" numberOfLines={2}>{order.product_title}</Txt>
          <Txt variant="body-md" color={color["on-surface-variant"]}>{order.buyer_handle}</Txt>
        </View>
      </Card>

      <Card>
        <Txt variant="title-lg">{t("sale.youGet", { amount: formatBsExact(order.seller_gets_bob) })}</Txt>
        <Txt variant="body-md" color={color["on-surface-variant"]}>{t("sale.youGet.detail")}</Txt>
      </Card>

      <Card>
        <StatusPill label={t(status.label)} tone={status.tone} />
        <JourneySteps stepsDone={status.stepsDone} steps={SALE_STEPS} />
      </Card>

      {order.code_locked && (
        <Card style={styles.alert}>
          <Txt variant="body-md" color={color.error}>{t("code.locked")}</Txt>
        </Card>
      )}

      {waitingForCode && (
        <Card style={styles.codeCard}>
          <Txt variant="title-md">{t("sale.handover.title")}</Txt>
          <Txt variant="body-md" color={color["on-surface-variant"]}>
            {t("sale.handover.body", { zone, days: rules.sellerHandoverDays, digits: rules.deliveryCodeDigits })}
          </Txt>
          <Field
            label={t("sale.code.label")}
            value={code}
            onChangeText={(v) => setCode(cleanDeliveryCode(v))}
            keyboardType="number-pad"
            maxLength={rules.deliveryCodeDigits}
            placeholder={"0".repeat(rules.deliveryCodeDigits)}
            style={styles.codeInput}
            error={error}
          />
          <Button label={t("sale.code.submit")} onPress={submit} disabled={busy} />
        </Card>
      )}

      {order.state === "Liberado" && (
        <Card style={styles.done}>
          <Art name="guideCelebrating" size={180} />
          <Txt variant="title-md" style={styles.center}>
            {t("sale.paid.body", { amount: formatBsExact(order.seller_gets_bob) })}
          </Txt>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  loading: { marginTop: space.section },
  body: { padding: space["page-margin"], gap: space.md, width: "100%", maxWidth: 560, alignSelf: "center" },
  productRow: { flexDirection: "row", alignItems: "center", gap: space.md },
  thumb: { width: 56, height: 56, borderRadius: radius.default },
  flex: { flex: 1 },
  alert: { borderColor: color.error },
  codeCard: { gap: space.sm, borderColor: color.tertiary },
  codeInput: { textAlign: "center", letterSpacing: 8 },
  done: { alignItems: "center" },
  center: { textAlign: "center" },
});
