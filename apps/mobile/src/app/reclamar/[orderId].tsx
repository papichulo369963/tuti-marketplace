// Open a claim: what went wrong, in the buyer's words, with photos.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ChoiceChips } from "../../components/ChoiceChips";
import { ErrorLine } from "../../components/ErrorLine";
import { Field } from "../../components/Field";
import { PhotoPicker } from "../../components/PhotoPicker";
import { Screen } from "../../components/Screen";
import { Txt } from "../../components/Txt";
import { rules } from "../../config/rules";
import { api } from "../../data/api";
import { useAction } from "../../data/useAction";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { color, space } from "../../theme/tokens";
import { useDuration } from "../../time/useDuration";

// Same reasons as the server (services/api/app/routers/claims.py), written for each language.
const REASONS = {
  "No es lo descrito": "claim.reason.different",
  "No funciona": "claim.reason.broken",
  "Está dañado": "claim.reason.damaged",
  "Es otro producto": "claim.reason.other",
  "El vendedor no aparece": "claim.reason.noShow",
} as const;
type Reason = keyof typeof REASONS;
const ALL = Object.keys(REASONS) as Reason[];
const MIN_LETTERS = 20;

export default function OpenClaimScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { t } = useI18n();
  const duration = useDuration();
  const meta = useLoad(() => api.meta(), []);
  const { busy, error, setError, run } = useAction();
  const [reason, setReason] = useState<Reason | null>(null);
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);

  const submit = () => {
    if (!reason) return setError(t("claim.reason.missing"));
    if (description.trim().length < MIN_LETTERS) return setError(t("claim.description.short", { min: MIN_LETTERS }));
    run(async () => {
      const claim = await api.openClaim({ order_id: orderId, reason, description: description.trim(), images });
      router.replace({ pathname: "/reclamo/[claimId]", params: { claimId: claim.id } });
    });
  };

  return (
    <Screen
      title={t("claim.open")}
      bottom={
        <>
          <ErrorLine>{error}</ErrorLine>
          <Button label={t("claim.send")} onPress={submit} disabled={busy} />
        </>
      }
    >
      <Card>
        <Txt variant="body-md">
          {t("claim.howItWorks", { time: meta.data ? duration(meta.data.rules.claim_answer_minutes) : "…" })}
        </Txt>
      </Card>
      <Txt variant="title-md">{t("claim.reason")}</Txt>
      <ChoiceChips
        label={t("claim.reason")}
        options={ALL.map((r) => t(REASONS[r]))}
        selected={reason && t(REASONS[reason])}
        onSelect={(label) => setReason(ALL.find((r) => t(REASONS[r]) === label) ?? null)}
      />
      <Field label={t("claim.description")} value={description} onChangeText={setDescription} multiline maxLength={1000} style={styles.text} />
      <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("claim.photos")}</Txt>
      <PhotoPicker photos={images} onChange={setImages} max={rules.claimPhotosMax} />
    </Screen>
  );
}

const styles = StyleSheet.create({ text: { minHeight: 120, paddingTop: space.sm, textAlignVertical: "top" } });
