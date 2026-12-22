// A claim, for both sides: what each one said, the team's decision and the single appeal.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ConfirmButton } from "../../components/ConfirmButton";
import { ErrorLine } from "../../components/ErrorLine";
import { Field } from "../../components/Field";
import { Ending } from "../../components/OrderParts";
import { PhotoPicker } from "../../components/PhotoPicker";
import { Photos } from "../../components/Photos";
import { Ready, Screen } from "../../components/Screen";
import { StatusPill } from "../../components/StatusPill";
import { Txt } from "../../components/Txt";
import { rules } from "../../config/rules";
import { api } from "../../data/api";
import type { Claim, ClaimStatus, Order } from "../../data/types";
import { useAction } from "../../data/useAction";
import { useLoad } from "../../data/useLoad";
import type { MessageKey } from "../../i18n/es";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatBsExact } from "../../money/formatBs";
import { color, space } from "../../theme/tokens";
import { minutesLeft } from "../../time/duration";
import { useDuration } from "../../time/useDuration";

const STATUS: Record<ClaimStatus, MessageKey> = {
  "Esperando al vendedor": "claim.status.waiting",
  "En revisión": "claim.status.review",
  Decidido: "claim.status.decided",
  "En apelación": "claim.status.appeal",
  Cerrado: "claim.status.closed",
};
const MIN_LETTERS = 10;

type Props = { claim: Claim; order: Order; onChange: () => void };

export default function ClaimScreen() {
  const { claimId } = useLocalSearchParams<{ claimId: string }>();
  const { t } = useI18n();
  const loaded = useLoad(() => api.claim(claimId), [claimId], 5000);
  return (
    <Screen title={t("claim.title")}>
      <Ready loaded={loaded}>{(d) => <ClaimBody {...d} onChange={loaded.reload} />}</Ready>
    </Screen>
  );
}

function ClaimBody({ claim, order, onChange }: Props) {
  const { t } = useI18n();
  const duration = useDuration();
  const buyer = order.role === "buyer";
  const open = claim.status !== "Cerrado";
  const answerLeft = duration(minutesLeft(claim.answer_deadline_ts));
  const openOrder = () =>
    router.push({ pathname: buyer ? "/pedido/[orderId]" : "/venta/[orderId]", params: { orderId: order.id } });

  return (
    <>
      <Card>
        <StatusPill label={t(STATUS[claim.status])} tone={open ? "alert" : "neutral"} />
        <Txt variant="title-md">{claim.product_title}</Txt>
        <Txt variant="body-md" color={color["on-surface-variant"]}>{formatBsExact(claim.amount_bob)} · {claim.id}</Txt>
        {open && <Txt variant="body-md">{t("claim.moneyHeld")}</Txt>}
        {claim.status === "Esperando al vendedor" && (
          <Txt variant="body-md">{t(buyer ? "claim.waitSeller" : "claim.yourTurn", { time: answerLeft })}</Txt>
        )}
        {claim.status === "En revisión" && <Txt variant="body-md">{t("claim.waitTeam")}</Txt>}
        {claim.status === "En apelación" && <Txt variant="body-md">{t("claim.waitAppeal")}</Txt>}
      </Card>

      <Said title={t("claim.buyerSaid")} text={`${claim.reason}. ${claim.description}`} images={claim.buyer_images} />
      {claim.seller_answer && <Said title={t("claim.sellerSaid")} text={claim.seller_answer} images={claim.seller_images} />}
      {claim.decision && <Said title={t("claim.decision")} strong={claim.decision} text={claim.decision_explanation ?? ""} />}
      {claim.appeal_reason && (
        <Said title={t(claim.appealed_by === claim.buyer_handle ? "claim.buyerAppealed" : "claim.sellerAppealed")} text={claim.appeal_reason} />
      )}
      {claim.appeal_decision && <Said title={t("claim.finalDecision")} strong={claim.appeal_decision} text={claim.appeal_explanation ?? ""} />}

      {claim.status === "Esperando al vendedor" && !buyer && <Answer claim={claim} onChange={onChange} />}
      {order.state === "En reclamo" && <Settle order={order} onChange={onChange} />}
      {claim.status === "Decidido" && <Appeal claim={claim} onChange={onChange} />}
      <Ending order={order} onChange={onChange} />
      <Button label={t("pay.seeOrder")} variant="outline" onPress={openOrder} />
    </>
  );
}

function Said({ title, strong, text, images = [] }: { title: string; strong?: string; text: string; images?: string[] }) {
  return (
    <Card>
      <Txt variant="label-md" color={color["on-surface-variant"]}>{title}</Txt>
      {strong && <Txt variant="title-md">{strong}</Txt>}
      <Txt variant="body-lg">{text}</Txt>
      <Photos images={images} />
    </Card>
  );
}

function Answer({ claim, onChange }: { claim: Claim; onChange: () => void }) {
  const { t } = useI18n();
  const { busy, error, run } = useAction();
  const [text, setText] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const send = async () => { if (await run(() => api.answerClaim(claim.id, text.trim(), images))) onChange(); };
  return (
    <Card>
      <Field label={t("claim.answer")} value={text} onChangeText={setText} multiline maxLength={1000} style={styles.text} />
      <PhotoPicker photos={images} onChange={setImages} max={rules.claimPhotosMax} />
      <ErrorLine>{error}</ErrorLine>
      <Button label={t("claim.answer.send")} onPress={send} disabled={busy || text.trim().length < MIN_LETTERS} />
    </Card>
  );
}

// Either side can end the claim in favour of the other without waiting for the team.
function Settle({ order, onChange }: { order: Order; onChange: () => void }) {
  const { t } = useI18n();
  const { busy, error, run } = useAction();
  const buyer = order.role === "buyer";
  const act = async () => { if (await run(() => (buyer ? api.confirmByHand(order.id) : api.refund(order.id)))) onChange(); };
  return (
    <>
      <ConfirmButton
        label={t(buyer ? "claim.solved" : "sale.refund")}
        explain={buyer ? t("claim.solved.explain") : t("sale.refund.explain", { amount: formatBsExact(order.buyer_paid_bob) })}
        confirm={t(buyer ? "claim.solved.confirm" : "sale.refund.confirm")}
        onConfirm={act}
        disabled={busy}
      />
      <ErrorLine>{error}</ErrorLine>
    </>
  );
}

function Appeal({ claim, onChange }: { claim: Claim; onChange: () => void }) {
  const { t } = useI18n();
  const duration = useDuration();
  const { busy, error, run } = useAction();
  const [reason, setReason] = useState("");
  const left = minutesLeft(claim.appeal_deadline_ts ?? 0);
  if (left === 0) return <Card><Txt variant="body-md">{t("claim.paying")}</Txt></Card>;
  const send = async () => { if (await run(() => api.appealClaim(claim.id, reason.trim()))) onChange(); };
  return (
    <Card>
      <Txt variant="title-md">{t("claim.appeal.title")}</Txt>
      <Txt variant="body-md" color={color["on-surface-variant"]}>{t("claim.appeal.body", { time: duration(left) })}</Txt>
      <Field label={t("claim.appeal.reason")} value={reason} onChangeText={setReason} multiline maxLength={1000} style={styles.text} />
      <ErrorLine>{error}</ErrorLine>
      <Button label={t("claim.appeal.send")} variant="outline" onPress={send} disabled={busy || reason.trim().length < MIN_LETTERS} />
    </Card>
  );
}

const styles = StyleSheet.create({ text: { minHeight: 96, paddingTop: space.sm, textAlignVertical: "top" } });
