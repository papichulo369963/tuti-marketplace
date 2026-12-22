// Claims and appeals: both versions, the photos, and the decision of the team.
import { useState } from "react";
import { StyleSheet } from "react-native";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { ChoiceChips } from "../components/ChoiceChips";
import { ConfirmButton } from "../components/ConfirmButton";
import { ErrorLine } from "../components/ErrorLine";
import { Field } from "../components/Field";
import { Photos } from "../components/Photos";
import { Ready } from "../components/Screen";
import { StatusPill } from "../components/StatusPill";
import { Txt } from "../components/Txt";
import { useAction } from "../data/useAction";
import { useLoad } from "../data/useLoad";
import { formatBsExact } from "../money/formatBs";
import { parsePrice } from "../sell/listing";
import { color, space } from "../theme/tokens";
import { ChainLinks } from "./ChainLinks";
import { teamApi, type Decision, type TeamClaim } from "./teamApi";

const PENDING = ["En apelación", "En revisión"];

export function ClaimsTab() {
  const loaded = useLoad(() => teamApi.claims(), [], 15_000);
  return (
    <Ready loaded={loaded}>
      {(claims) => {
        if (claims.length === 0) return <Txt variant="body-lg">No hay reclamos.</Txt>;
        const first = claims.filter((c) => PENDING.includes(c.status));
        const rest = claims.filter((c) => !PENDING.includes(c.status));
        return <>{[...first, ...rest].map((c) => <ClaimCard key={c.id} claim={c} onChange={loaded.reload} />)}</>;
      }}
    </Ready>
  );
}

function ClaimCard({ claim: c, onChange }: { claim: TeamClaim; onChange: () => void }) {
  const [open, setOpen] = useState(PENDING.includes(c.status));
  return (
    <Card>
      <StatusPill label={c.status} tone={c.status === "Cerrado" ? "neutral" : "alert"} />
      <Txt variant="title-md">{c.product_title} · {formatBsExact(c.amount_bob)}</Txt>
      <Txt variant="body-md" color={color["on-surface-variant"]}>{c.id} · {c.created_at} · compra {c.buyer_handle}, vende {c.seller_handle}</Txt>
      {!open && <Button label="Ver detalle" variant="outline" onPress={() => setOpen(true)} />}
      {open && (
        <>
          <Part title="Comprador" text={`${c.reason}. ${c.description}`} images={c.buyer_images} />
          <Part title="Vendedor" text={c.seller_answer ?? "Todavía no respondió."} images={c.seller_images} />
          {c.decision && <Part title={`Primera decisión (${c.decided_by})`} text={`${c.decision}. ${c.decision_explanation ?? ""}`} />}
          {c.appeal_reason && <Part title={`Apelación de ${c.appealed_by}`} text={c.appeal_reason} />}
          {c.appeal_decision && <Part title={`Decisión final (${c.appeal_decided_by})`} text={`${c.appeal_decision}. ${c.appeal_explanation ?? ""}`} />}
          <ChainLinks settlement={c.order.settlement} />
          {c.status === "En revisión" && <Decide claim={c} onChange={onChange} />}
          {c.status === "En apelación" && (c.can_decide
            ? <Decide claim={c} appeal onChange={onChange} />
            : <Txt variant="body-md" color={color.error}>Tú tomaste la primera decisión: la apelación la decide otra persona del equipo.</Txt>)}
        </>
      )}
    </Card>
  );
}

function Part({ title, text, images = [] }: { title: string; text: string; images?: string[] }) {
  return (
    <>
      <Txt variant="label-lg" color={color["on-surface-variant"]}>{title}</Txt>
      <Txt variant="body-lg">{text}</Txt>
      <Photos images={images} />
    </>
  );
}

const KINDS = { "Devolver al comprador": "refund", "Pagar al vendedor": "release", Repartir: "split" } as const;
type KindName = keyof typeof KINDS;

function Decide({ claim, appeal, onChange }: { claim: TeamClaim; appeal?: boolean; onChange: () => void }) {
  const { busy, error, setError, run } = useAction();
  const [kind, setKind] = useState<KindName | null>(null);
  const [share, setShare] = useState("");
  const [explanation, setExplanation] = useState("");

  const send = async () => {
    if (!kind) return setError("Elige una decisión.");
    if (explanation.trim().length < 10) return setError("Explica la decisión: la leerán las dos personas.");
    const buyer = parsePrice(share) ?? 0;
    if (kind === "Repartir" && !(buyer > 0 && buyer < claim.amount_bob)) return setError("Escribe cuánto recibe el comprador, menos que el total.");
    const decision: Decision = { kind: KINDS[kind], buyer_bob: buyer, explanation: explanation.trim() };
    if (await run(() => (appeal ? teamApi.decideAppeal(claim.id, decision) : teamApi.decide(claim.id, decision)))) onChange();
  };

  return (
    <Card style={styles.decide}>
      <Txt variant="title-md">{appeal ? "Decisión final de la apelación" : "Decisión del equipo"}</Txt>
      <ChoiceChips label="Decisión" options={Object.keys(KINDS)} selected={kind} onSelect={(k) => setKind(k as KindName)} />
      {kind === "Repartir" && (
        <Field label={`Bs para el comprador (el resto de ${formatBsExact(claim.amount_bob)} va al vendedor)`} value={share} onChangeText={setShare} keyboardType="decimal-pad" />
      )}
      <Field label="Explicación para las dos personas" value={explanation} onChangeText={setExplanation} multiline maxLength={1000} style={styles.text} />
      <ErrorLine>{error}</ErrorLine>
      <ConfirmButton
        primary
        label="Decidir"
        explain={appeal ? "El dinero se mueve ahora mismo y no se puede deshacer." : "Las dos personas reciben el aviso. El dinero se mueve cuando termina el plazo para apelar."}
        confirm="Confirmar"
        onConfirm={send}
        disabled={busy}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  decide: { borderColor: color.primary },
  text: { minHeight: 80, paddingTop: space.sm, textAlignVertical: "top" },
});
