// One sale, seen by the seller: what they get, where the money is, and the box
// to type the buyer's delivery code. Typing the right code releases the money.
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ConfirmButton } from "../../components/ConfirmButton";
import { ErrorLine } from "../../components/ErrorLine";
import { Field } from "../../components/Field";
import { ClaimLink, Ending, OrderTop, OtherPerson } from "../../components/OrderParts";
import { Ready, Screen } from "../../components/Screen";
import { Txt } from "../../components/Txt";
import { cleanDeliveryCode } from "../../config/deliveryCode";
import { rules } from "../../config/rules";
import { api } from "../../data/api";
import type { Order } from "../../data/types";
import { useAction } from "../../data/useAction";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatBsExact } from "../../money/formatBs";
import { color, radius, space } from "../../theme/tokens";
import { minutesLeft } from "../../time/duration";
import { useDuration } from "../../time/useDuration";

export default function SaleScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { t } = useI18n();
  const loaded = useLoad(() => api.order(orderId), [orderId], 5000);
  if (loaded.data?.role === "buyer") return <Redirect href={{ pathname: "/pedido/[orderId]", params: { orderId } }} />;
  return (
    <Screen title={t("sale.title")} onBack={() => router.replace("/vender")}>
      <Ready loaded={loaded}>
        {(order) => (
          <>
            <OrderTop order={order} />
            {!order.final && (
              <Card>
                <Txt variant="title-lg">{t("sale.youGet", { amount: formatBsExact(order.seller_gets_bob) })}</Txt>
                <Txt variant="body-md" color={color["on-surface-variant"]}>{t("sale.youGet.detail")}</Txt>
              </Card>
            )}
            {order.state === "Pagado (retenido)" && <HandOver order={order} onChange={loaded.reload} />}
            <ClaimLink order={order} />
            <Ending order={order} onChange={loaded.reload} />
            <OtherPerson order={order} />
          </>
        )}
      </Ready>
    </Screen>
  );
}

function HandOver({ order, onChange }: { order: Order; onChange: () => void }) {
  const { t } = useI18n();
  const duration = useDuration();
  const { busy, error, setError, run } = useAction();
  const [code, setCode] = useState("");
  const digits = rules.deliveryCodeDigits;
  const left = minutesLeft(order.handover_deadline_ts ?? 0);

  const submit = async () => {
    if (code.length !== digits) return setError(t("sale.code.invalid", { digits }));
    await run(() => api.enterCode(order.id, code));
    onChange(); // also after a wrong code: it may be locked now
  };
  const refund = async () => { if (await run(() => api.refund(order.id))) onChange(); };

  return (
    <>
      {order.code_locked ? (
        <Card style={styles.alert}><Txt variant="body-md">{t("sale.codeLocked")}</Txt></Card>
      ) : (
        <Card style={styles.codeCard}>
          <Txt variant="title-md">{t("sale.handover.title")}</Txt>
          <Txt variant="body-md" color={color["on-surface-variant"]}>
            {left > 0 ? t("sale.handover.body", { zone: order.zone, time: duration(left), digits }) : t("sale.late.body")}
          </Txt>
          <View style={styles.warning}>
            <Txt variant="title-md">{t("sale.warning")}</Txt>
          </View>
          <Field
            label={t("sale.code.label")}
            value={code}
            onChangeText={(v) => setCode(cleanDeliveryCode(v))}
            keyboardType="number-pad"
            maxLength={digits}
            placeholder={"0".repeat(digits)}
            style={styles.codeInput}
            onSubmitEditing={submit}
          />
          <Button label={t("sale.code.submit")} onPress={submit} disabled={busy} />
        </Card>
      )}
      <ErrorLine>{error}</ErrorLine>
      <ConfirmButton label={t("sale.refund")} explain={t("sale.refund.explain", { amount: formatBsExact(order.buyer_paid_bob) })} confirm={t("sale.refund.confirm")} onConfirm={refund} disabled={busy} />
    </>
  );
}

const styles = StyleSheet.create({
  alert: { borderColor: color.error },
  codeCard: { gap: space.sm, borderColor: color.tertiary },
  warning: { borderWidth: 2, borderColor: color.error, borderRadius: radius.md, padding: space.md },
  codeInput: { textAlign: "center", letterSpacing: 8 },
});
