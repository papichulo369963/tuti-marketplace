// Pay with QR (Stitch screen 04.2). The bank tells Tuti automatically when the
// QR is paid; this screen checks every few seconds and moves on by itself.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { AmountRow } from "../../components/AmountRow";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ErrorState } from "../../components/ErrorState";
import { Pill } from "../../components/Pill";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import type { Order } from "../../data/types";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatBsExact } from "../../money/formatBs";
import { color, radius, space } from "../../theme/tokens";

const QR_MINUTES = 15; // same as the server ("QR válido por 15 minutos")
const CHECK_EVERY_MS = 3000;

export default function PayScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { t } = useI18n();
  const loaded = useLoad(() => api.order(orderId), [orderId]);

  return (
    <View style={styles.screen}>
      <ScreenHeader title={t("pay.title")} />
      {loaded.loading && <ActivityIndicator style={styles.loading} color={color.primary} />}
      {loaded.error && <ErrorState error={loaded.error} onRetry={loaded.reload} />}
      {loaded.data && <PayBody initial={loaded.data} />}
    </View>
  );
}

function useCountdown(minutes: number) {
  const [left, setLeft] = useState(minutes * 60);
  useEffect(() => {
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, []);
  return left;
}

function PayBody({ initial }: { initial: Order }) {
  const { t } = useI18n();
  const secondsLeft = useCountdown(QR_MINUTES);
  const [busy, setBusy] = useState(false);
  const expired = secondsLeft === 0;

  const goToOrder = () => router.replace({ pathname: "/pedido/[orderId]", params: { orderId: initial.id } });

  // Ask the server if the bank already confirmed the payment.
  useEffect(() => {
    if (expired) return;
    const timer = setInterval(async () => {
      const latest = await api.order(initial.id).catch(() => null);
      if (latest && latest.state !== "Esperando pago") goToOrder();
    }, CHECK_EVERY_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expired, initial.id]);

  const simulate = async () => {
    setBusy(true);
    await api.simulateBankPayment(initial.id).catch(() => null);
    goToOrder();
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <ScrollView contentContainerStyle={styles.body}>
      <Card style={styles.qrCard}>
        <View style={styles.qrTop}>
          <Pill label={`${t("badge.protected")} · ${formatBsExact(initial.buyer_paid_bob)}`} icon="shield" background={color["tertiary-container"]} foreground={color["on-tertiary-container"]} />
          <Txt variant="mono-md" color={color["on-surface-variant"]}>{initial.id}</Txt>
        </View>
        <Txt variant="body-md" color={color["on-surface-variant"]}>{t("pay.scan")}</Txt>
        <View style={[styles.qrBox, expired && styles.qrExpired]}>
          <QRCode value={initial.qr_payload ?? initial.id} size={192} color={color["on-surface"]} backgroundColor={color["surface-container-lowest"]} />
        </View>
        <Txt variant="display-lg-mobile">{formatBsExact(initial.buyer_paid_bob)}</Txt>
        {expired ? (
          <Txt variant="label-lg" color={color.error}>{t("pay.expired")}</Txt>
        ) : (
          <>
            <Pill label={t("pay.expires", { time: `${mm}:${ss}` })} background={color["secondary-container"]} foreground={color["on-secondary-container"]} />
            <View style={styles.waiting}>
              <ActivityIndicator size="small" color={color.tertiary} />
              <Txt variant="label-md">{t("pay.waiting")}</Txt>
            </View>
          </>
        )}
      </Card>

      <Card>
        <AmountRow label={initial.product_title} amount={formatBsExact(initial.agreed_price_bob)} />
        <AmountRow label={t("checkout.fee")} amount={formatBsExact(initial.buyer_fee_bob)} />
        <AmountRow label={initial.delivery_label} amount={formatBsExact(initial.shipping_bob)} />
        <AmountRow label={t("checkout.total")} amount={formatBsExact(initial.buyer_paid_bob)} total />
      </Card>

      {!expired && (
        <Card style={styles.test}>
          <Txt variant="label-md" color={color["on-surface-variant"]}>{t("pay.testNote")}</Txt>
          <Button label={t("pay.simulate")} variant="outline" onPress={simulate} disabled={busy} />
        </Card>
      )}
      <Button label={t("pay.seeOrder")} variant="outline" onPress={goToOrder} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  loading: { marginTop: space.section },
  body: { padding: space["page-margin"], gap: space.md, width: "100%", maxWidth: 560, alignSelf: "center" },
  qrCard: { alignItems: "center" },
  qrTop: { width: "100%", flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: space.sm },
  qrBox: {
    padding: space.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    backgroundColor: color["surface-container-lowest"],
  },
  qrExpired: { opacity: 0.25 },
  waiting: { flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: space.xs },
  test: { borderStyle: "dashed", borderColor: color.outline },
});
