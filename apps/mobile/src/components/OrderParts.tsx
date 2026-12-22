// Pieces shared by the buyer's and the seller's view of an order.
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { api } from "../data/api";
import { JOURNEY_STEPS, SALE_STEPS, orderStatus } from "../data/orderStatus";
import type { Order } from "../data/types";
import { useAction } from "../data/useAction";
import { useI18n } from "../i18n/LanguageProvider";
import { formatBsExact } from "../money/formatBs";
import { color, space } from "../theme/tokens";
import { Art } from "./Art";
import { Button } from "./Button";
import { Card } from "./Card";
import { ErrorLine } from "./ErrorLine";
import { Field } from "./Field";
import { JourneySteps } from "./JourneySteps";
import { ListRow } from "./ListRow";
import { PersonLine } from "./PersonLine";
import { Stars } from "./Stars";
import { StatusPill } from "./StatusPill";
import { Txt } from "./Txt";

export function OrderTop({ order }: { order: Order }) {
  const { t } = useI18n();
  const status = orderStatus(order.state);
  const buyer = order.role === "buyer";
  return (
    <>
      <ListRow
        image={order.product_image}
        title={order.product_title}
        detail={`${formatBsExact(buyer ? order.buyer_paid_bob : order.seller_gets_bob)} · ${order.id}`}
        onPress={() => router.push({ pathname: "/producto/[id]", params: { id: order.product_id } })}
      />
      <Card>
        <StatusPill label={t(status.label)} tone={status.tone} />
        {status.stepsDone !== null && <JourneySteps stepsDone={status.stepsDone} steps={buyer ? JOURNEY_STEPS : SALE_STEPS} />}
      </Card>
    </>
  );
}

export function OtherPerson({ order }: { order: Order }) {
  const { t } = useI18n();
  return (
    <Card>
      <PersonLine person={order.counterpart} label={t(order.role === "buyer" ? "product.seller" : "order.buyer")} />
      <Button
        label={t("order.chat")}
        variant="outline"
        onPress={() => router.push({ pathname: "/chat/[threadId]", params: { threadId: order.thread_id } })}
      />
    </Card>
  );
}

export function ClaimLink({ order }: { order: Order }) {
  const { t } = useI18n();
  if (!order.claim_id) return null;
  const claimId = order.claim_id;
  return <ListRow icon="gavel" title={t("claim.see")} onPress={() => router.push({ pathname: "/reclamo/[claimId]", params: { claimId } })} />;
}

/** How it ended: who got the money, and the rating once the sale is done. */
export function Ending({ order, onChange }: { order: Order; onChange: () => void }) {
  const { t } = useI18n();
  if (!order.final) return null;
  const mine = order.role === "buyer" ? order.final.buyer_gets_bob : order.final.seller_gets_bob;
  const done = order.state === "Liberado";
  return (
    <>
      <Card style={styles.done}>
        {done && <Art name="guideCelebrating" size={180} />}
        <Txt variant="title-md" style={styles.center}>
          {done && order.role === "buyer" ? t("order.released.body") : mine > 0
            ? t(order.role === "buyer" ? "order.back" : "sale.paid.body", { amount: formatBsExact(mine) })
            : t("order.noMoney")}
        </Txt>
      </Card>
      {done && (order.rated ? <Txt variant="body-md" color={color.tertiary}>{t("rate.done")}</Txt> : <Rate order={order} onDone={onChange} />)}
    </>
  );
}

function Rate({ order, onDone }: { order: Order; onDone: () => void }) {
  const { t } = useI18n();
  const { busy, error, run } = useAction();
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const send = async () => { if (await run(() => api.rate(order.id, stars, comment.trim()))) onDone(); };
  return (
    <Card>
      <Txt variant="title-md">{t("rate.title", { name: order.counterpart.short_name })}</Txt>
      <View style={styles.stars}><Stars value={stars} onChange={setStars} size={36} /></View>
      <Field label={t("rate.comment")} value={comment} onChangeText={setComment} maxLength={300} />
      <ErrorLine>{error}</ErrorLine>
      <Button label={t("rate.send")} onPress={send} disabled={busy || stars === 0} />
    </Card>
  );
}

const styles = StyleSheet.create({
  done: { alignItems: "center", borderColor: color.tertiary },
  center: { textAlign: "center" },
  stars: { alignItems: "center", paddingVertical: space.sm },
});
