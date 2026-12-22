// List a product (Stitch 07.1): real photos, title, category, condition, price, area and
// description. Checked like the server before sending.
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { ChoiceChips } from "../components/ChoiceChips";
import { ErrorLine } from "../components/ErrorLine";
import { Field } from "../components/Field";
import { PhotoPicker } from "../components/PhotoPicker";
import { Ready, Screen } from "../components/Screen";
import { Txt } from "../components/Txt";
import { rules } from "../config/rules";
import { api } from "../data/api";
import type { Meta } from "../data/types";
import { useAction } from "../data/useAction";
import { useLoad } from "../data/useLoad";
import type { MessageKey } from "../i18n/es";
import { useI18n } from "../i18n/LanguageProvider";
import { calculateOrderAmounts } from "../money/amounts";
import { formatBsExact } from "../money/formatBs";
import { CONDITIONS, listingProblems, needsDefect, parsePrice, type Condition, type ListingProblem } from "../sell/listing";
import { useSession } from "../session/SessionProvider";
import { color, space } from "../theme/tokens";

const PROBLEM_TEXT: Record<ListingProblem, MessageKey> = {
  photos: "publish.problem.photos",
  title: "publish.problem.title",
  category: "publish.problem.category",
  price: "publish.problem.price",
  zone: "publish.problem.zone",
  defect: "publish.problem.defect",
  description: "publish.problem.description",
  contact: "publish.problem.contact",
};

export default function PublishScreen() {
  const { ready, me } = useSession();
  const meta = useLoad(() => api.meta(), []);
  const { t } = useI18n();
  if (ready && !me) return <Redirect href={{ pathname: "/ingresar", params: { next: "/publicar" } }} />;
  if (!meta.data || !me) return <Screen title={t("publish.title")}><Ready loaded={meta}>{() => null}</Ready></Screen>;
  return <PublishForm meta={meta.data} myZone={me.zone} />;
}

function PublishForm({ meta: { categories, zones }, myZone }: { meta: Meta; myZone: string }) {
  const { t, fixed } = useI18n();
  const { busy, error, run } = useAction();
  const [photos, setPhotos] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [condition, setCondition] = useState<Condition>("Usado · buen estado");
  const [price, setPrice] = useState("");
  const [zone, setZone] = useState<string | null>(zones.includes(myZone) ? myZone : null);
  const [defect, setDefect] = useState("");
  const [description, setDescription] = useState("");
  // Problems show after the first try to publish, then update as the seller fixes them.
  const [tried, setTried] = useState(false);

  const draft = { photos, title, category: category ?? "", condition, price, zone: zone ?? "", defect, description };
  const problems = tried ? listingProblems(draft) : [];
  const show = (p: ListingProblem) =>
    problems.includes(p) ? t(PROBLEM_TEXT[p], { min: p === "photos" ? rules.photosMin : rules.priceMinBob, max: rules.priceMaxBob }) : null;
  const priceValue = parsePrice(price);
  const youGet = priceValue && priceValue >= rules.priceMinBob && priceValue <= rules.priceMaxBob
    ? calculateOrderAmounts(priceValue).seller_gets_bob
    : null;

  const publish = () => {
    setTried(true);
    if (listingProblems(draft).length > 0) return;
    run(async () => {
      const product = await api.publish(draft);
      router.replace({ pathname: "/producto/[id]", params: { id: product.id } });
    });
  };

  return (
    <Screen
      title={t("publish.title")}
      bottom={
        <>
          {problems.length > 0 && <ErrorLine>{show(problems[0])}</ErrorLine>}
          <ErrorLine>{error}</ErrorLine>
          <Button label={t("publish.submit")} onPress={publish} disabled={busy} />
        </>
      }
    >
      <Txt variant="title-md">{t("publish.photos")}</Txt>
      <Txt variant="body-md" color={color["on-surface-variant"]}>
        {t("publish.photos.hint", { min: rules.photosMin, max: rules.photosMax })}
      </Txt>
      <PhotoPicker photos={photos} onChange={setPhotos} max={rules.photosMax} />
      <ErrorLine>{show("photos")}</ErrorLine>

      <Field
        label={t("publish.name")}
        value={title}
        onChangeText={setTitle}
        placeholder={t("publish.name.placeholder")}
        maxLength={60}
        error={show("title")}
      />

      <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("publish.category")}</Txt>
      <ChoiceChips label={t("publish.category")} options={categories} selected={category} onSelect={setCategory} show={fixed} />
      {show("category") && <Txt variant="label-md" color={color.error}>{show("category")}</Txt>}

      <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("publish.condition")}</Txt>
      <ChoiceChips label={t("publish.condition")} options={CONDITIONS} selected={condition} show={fixed} onSelect={(c) => setCondition(c as Condition)} />

      {needsDefect(condition) && (
        <Field
          label={t("publish.defect")}
          value={defect}
          onChangeText={setDefect}
          placeholder={t("publish.defect.placeholder")}
          error={show("defect")}
        />
      )}

      <Field
        label={t("publish.price", { min: rules.priceMinBob, max: rules.priceMaxBob })}
        value={price}
        onChangeText={(v) => setPrice(v.replace(/[^\d,.]/g, ""))}
        keyboardType="decimal-pad"
        placeholder="190"
        error={show("price")}
      />
      {youGet !== null && (
        <Txt variant="body-md" color={color.tertiary}>{t("publish.youGet", { amount: formatBsExact(youGet) })}</Txt>
      )}

      <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("publish.zone")}</Txt>
      <ChoiceChips label={t("publish.zone")} options={zones} selected={zone} onSelect={setZone} />
      {show("zone") && <Txt variant="label-md" color={color.error}>{show("zone")}</Txt>}

      <Field
        label={t("publish.description")}
        value={description}
        onChangeText={setDescription}
        placeholder={t("publish.description.placeholder")}
        multiline
        maxLength={1000}
        style={styles.description}
        error={show("description")}
      />

      <Card>
        <Txt variant="body-md" color={color["on-surface-variant"]}>{t("publish.inHandOnly")}</Txt>
      </Card>
      {show("contact") && <Txt variant="body-md" color={color.error}>{show("contact")}</Txt>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  description: { minHeight: 120, paddingTop: space.sm, textAlignVertical: "top" },
});
