// Pay with QR (Stitch screen 04.2). This screen asks every few seconds if the payment
// arrived and moves on by itself. No bank is connected yet: a test button pays with test money.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { AmountRow } from "../../components/AmountRow";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ErrorLine } from "../../components/ErrorLine";
import { Pill } from "../../components/Pill";
import { Ready, Screen } from "../../components/Screen";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import type { Order } from "../../data/types";
import { useAction } from "../../data/useAction";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatBsExact } from "../../money/formatBs";
import { color, radius, space } from "../../theme/tokens";
import { clock, minutesLeft } from "../../time/duration";

const CHECK_EVERY_MS = 3000;

export default function PayScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { t } = useI18n();
  const loaded = useLoad(() => api.order(orderId), [orderId], CHECK_EVERY_MS);
  const state = loaded.data?.state;

  useEffect(() => {
    if (state && state !== "Esperando pago") router.replace({ pathname: "/pedido/[orderId]", params: { orderId } });
  }, [state, orderId]);

  return (
    <Screen title={t("pay.title")} onBack={() => router.replace({ pathname: "/pedido/[orderId]", params: { orderId } })}>
      <Ready loaded={loaded}>{(order) => <PayBody order={order} onPaid={loaded.reload} />}</Ready>
    </Screen>
  );
}

function useSecondsLeft(deadline: number): number {
  const [left, setLeft] = useState(() => minutesLeft(deadline) * 60);
  useEffect(() => {
    const timer = setInterval(() => setLeft(minutesLeft(deadline) * 60), 1000);
    return () => clearInterval(timer);
  }, [deadline]);
  return left;
}

function PayBody({ order, onPaid }: { order: Order; onPaid: () => void }) {
  const { t } = useI18n();
  const secondsLeft = useSecondsLeft(order.qr_expires_ts);
  const { busy, error, run } = useAction();
  const meta = useLoad(() => api.meta(), []);
  const expired = secondsLeft <= 0;
  const payTest = async () => { if (await run(() => api.payTest(order.id))) onPaid(); };

  return (
    <>
      <Card style={styles.qrCard}>
        <Pill label={`${t("badge.protected")} · ${formatBsExact(order.buyer_paid_bob)}`} icon="shield" background={color["tertiary-container"]} foreground={color["on-tertiary-container"]} />
        <Txt variant="body-md" color={color["on-surface-variant"]}>{t("pay.scan")}</Txt>
        <View style={[styles.qrBox, expired && styles.qrExpired]}>
          <QRCode value={order.qr_payload} size={192} color={color["on-surface"]} backgroundColor={color["surface-container-lowest"]} />
        </View>
        <Txt variant="display-lg-mobile">{formatBsExact(order.buyer_paid_bob)}</Txt>
        <Txt variant="mono-md" color={color["on-surface-variant"]}>{order.id}</Txt>
        {expired ? (
          <Txt variant="label-lg" color={color.error}>{t("pay.expired")}</Txt>
        ) : (
          <>
            <Pill label={t("pay.expires", { time: clock(secondsLeft) })} background={color["secondary-container"]} foreground={color["on-secondary-container"]} />
            <View style={styles.waiting}>
              <ActivityIndicator size="small" color={color.tertiary} />
              <Txt variant="label-md">{t(busy ? "pay.saving" : "pay.waiting")}</Txt>
            </View>
          </>
        )}
      </Card>

      {!expired && meta.data?.test_payments && (
        <Card style={styles.test}>
          <Txt variant="body-md" color={color["on-surface-variant"]}>{t("pay.testNote")}</Txt>
          <Button label={t("pay.simulate")} onPress={payTest} disabled={busy} />
          <ErrorLine>{error}</ErrorLine>
        </Card>
      )}

      <Card>
        <AmountRow label={order.product_title} amount={formatBsExact(order.agreed_price_bob)} />
        <AmountRow label={t("checkout.fee")} amount={formatBsExact(order.buyer_fee_bob)} />
        <AmountRow label={t("checkout.total")} amount={formatBsExact(order.buyer_paid_bob)} total />
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  qrCard: { alignItems: "center" },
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
