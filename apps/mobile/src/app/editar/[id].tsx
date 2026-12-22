// Change my listing: title, price, description; pause it or take it down.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { Button } from "../../components/Button";
import { ConfirmButton } from "../../components/ConfirmButton";
import { ErrorLine } from "../../components/ErrorLine";
import { Field } from "../../components/Field";
import { Ready, Screen } from "../../components/Screen";
import { rules } from "../../config/rules";
import { api, type ListingChanges } from "../../data/api";
import type { Product } from "../../data/types";
import { useAction } from "../../data/useAction";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { parsePrice } from "../../sell/listing";
import { space } from "../../theme/tokens";

export default function EditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const loaded = useLoad(() => api.product(id), [id]);
  return <Screen title={t("edit.title")}><Ready loaded={loaded}>{(d) => <EditForm product={d.product} />}</Ready></Screen>;
}

function EditForm({ product }: { product: Product }) {
  const { t } = useI18n();
  const { busy, error, setError, run } = useAction();
  const [title, setTitle] = useState(product.title);
  const [price, setPrice] = useState(String(product.price_bob).replace(".", ","));
  const [description, setDescription] = useState(product.description);
  const paused = product.status === "Pausado";

  const change = async (changes: ListingChanges) => {
    if (await run(() => api.editListing(product.id, changes))) {
      if (changes.status === "Eliminado") router.replace("/vender");
      else router.back();
    }
  };
  const save = () => {
    const value = parsePrice(price);
    if (value === null) return setError(t("publish.problem.price", { min: rules.priceMinBob, max: rules.priceMaxBob }));
    change({ title: title.trim(), description: description.trim(), price_bob: value });
  };

  return (
    <>
      <Field label={t("publish.name")} value={title} onChangeText={setTitle} maxLength={60} />
      <Field
        label={t("publish.price", { min: rules.priceMinBob, max: rules.priceMaxBob })}
        value={price}
        onChangeText={(v) => setPrice(v.replace(/[^\d,.]/g, ""))}
        keyboardType="decimal-pad"
      />
      <Field label={t("publish.description")} value={description} onChangeText={setDescription} multiline maxLength={1000} style={styles.description} />
      <ErrorLine>{error}</ErrorLine>
      <Button label={t("common.save")} onPress={save} disabled={busy} />
      <Button label={t(paused ? "edit.show" : "edit.pause")} variant="outline" onPress={() => change({ status: paused ? "Activo" : "Pausado" })} disabled={busy} />
      <ConfirmButton label={t("edit.remove")} explain={t("edit.remove.explain")} confirm={t("edit.remove.confirm")} onConfirm={() => change({ status: "Eliminado" })} disabled={busy} />
    </>
  );
}

const styles = StyleSheet.create({ description: { minHeight: 120, paddingTop: space.sm, textAlignVertical: "top" } });
