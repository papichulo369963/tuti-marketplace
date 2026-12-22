// Search: words, category and order. Results refresh while typing.
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { ChoiceChips } from "../../components/ChoiceChips";
import { Field } from "../../components/Field";
import { ProductGrid } from "../../components/ProductGrid";
import { Ready } from "../../components/Screen";
import { TabPage } from "../../components/TabPage";
import { Txt } from "../../components/Txt";
import { api, type Search } from "../../data/api";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { color, space } from "../../theme/tokens";

const TYPING_PAUSE_MS = 300;
const SORTS = { nuevos: "search.newest", precio_asc: "search.cheapest", precio_desc: "search.dearest" } as const;

export default function SearchScreen() {
  const { t, fixed } = useI18n();
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<NonNullable<Search["sort"]>>("nuevos");
  const meta = useLoad(() => api.meta(), []);
  const results = useLoad(() => api.products({ q, category, sort }), [q, category, sort]);

  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  const everything = t("search.all");
  const sortKeys = Object.keys(SORTS) as (keyof typeof SORTS)[];

  return (
    <TabPage title={t("tab.search")} grid>
      <Field label={t("search.label")} value={text} onChangeText={setText} placeholder={t("search.placeholder")} returnKeyType="search" />
      <ChoiceChips
        label={t("publish.category")}
        options={[everything, ...(meta.data?.categories ?? [])]}
        selected={category ?? everything}
        show={fixed}
        onSelect={(c) => setCategory(c === everything ? null : c)}
      />
      <ChoiceChips
        label={t("search.order")}
        options={sortKeys.map((k) => t(SORTS[k]))}
        selected={t(SORTS[sort])}
        onSelect={(label) => setSort(sortKeys.find((k) => t(SORTS[k]) === label) ?? "nuevos")}
      />
      <View style={styles.results}>
        <Ready loaded={results}>
          {(products) =>
            products.length ? <ProductGrid products={products} /> : <Txt variant="body-lg" color={color["on-surface-variant"]}>{t("search.empty")}</Txt>
          }
        </Ready>
      </View>
    </TabPage>
  );
}

const styles = StyleSheet.create({ results: { marginTop: space.sm } });
