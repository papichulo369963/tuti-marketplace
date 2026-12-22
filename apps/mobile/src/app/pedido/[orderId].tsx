// Order status for the buyer (Stitch screen 05.2): where the money is and what can be done now.
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StyleSheet } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ConfirmButton } from "../../components/ConfirmButton";
import { ErrorLine } from "../../components/ErrorLine";
import { ClaimLink, Ending, OrderTop, OtherPerson } from "../../components/OrderParts";
import { Ready, Screen } from "../../components/Screen";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import type { Order } from "../../data/types";
import { useAction } from "../../data/useAction";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { color } from "../../theme/tokens";
import { minutesLeft } from "../../time/duration";
import { useDuration } from "../../time/useDuration";

export default function OrderScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { t } = useI18n();
  const loaded = useLoad(() => api.order(orderId), [orderId], 5000);
  if (loaded.data?.role === "seller") return <Redirect href={{ pathname: "/venta/[orderId]", params: { orderId } }} />;
  return (
    <Screen title={t("order.title")} onBack={() => router.replace("/pedidos")}>
      <Ready loaded={loaded}>
        {(order) => (
          <>
            <OrderTop order={order} />
            {order.state === "Esperando pago" && <Unpaid order={order} onChange={loaded.reload} />}
            {order.state === "Pagado (retenido)" && <Held order={order} onChange={loaded.reload} />}
            <ClaimLink order={order} />
            <Ending order={order} onChange={loaded.reload} />
            {order.state !== "Esperando pago" && <OtherPerson order={order} />}
          </>
        )}
      </Ready>
    </Screen>
  );
}

type Props = { order: Order; onChange: () => void };

function Unpaid({ order, onChange }: Props) {
  const { t } = useI18n();
  const { busy, error, run } = useAction();
  const cancel = async () => { if (await run(() => api.cancelOrder(order.id))) onChange(); };
  return (
    <>
      <Button label={t("order.payNow")} onPress={() => router.push({ pathname: "/pago/[orderId]", params: { orderId: order.id } })} />
      <Button label={t("order.cancel")} variant="outline" onPress={cancel} disabled={busy} />
      <ErrorLine>{error}</ErrorLine>
    </>
  );
}

function Held({ order, onChange }: Props) {
  const { t } = useI18n();
  const duration = useDuration();
  const { busy, error, run } = useAction();
  const cancel = async () => { if (await run(() => api.cancelOrder(order.id))) onChange(); };
  const left = minutesLeft(order.handover_deadline_ts ?? 0);
  const orderId = order.id;

  return (
    <>
      <Card>
        <Txt variant="title-md">{t("order.handover.title")}</Txt>
        <Txt variant="body-md" color={color["on-surface-variant"]}>
          {left > 0 ? t("order.handover.body", { zone: order.zone, time: duration(left) }) : t("order.late.body")}
        </Txt>
      </Card>
      {order.code_locked && <Card style={styles.alert}><Txt variant="body-md">{t("order.codeLocked")}</Txt></Card>}
      <Button
        label={t(order.code_locked ? "order.payByHand" : "order.haveItCode")}
        onPress={() => router.push({ pathname: "/confirmar/[orderId]", params: { orderId } })}
      />
      {order.can_cancel_late && (
        <ConfirmButton label={t("order.cancelLate")} explain={t("order.cancelLate.explain")} confirm={t("order.cancelLate.confirm")} onConfirm={cancel} disabled={busy} />
      )}
      <Button label={t("claim.open")} variant="outline" onPress={() => router.push({ pathname: "/reclamar/[orderId]", params: { orderId } })} />
      <ErrorLine>{error}</ErrorLine>
    </>
  );
}

const styles = StyleSheet.create({ alert: { borderColor: color.error } });
