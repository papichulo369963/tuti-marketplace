// Catalog (Stitch 02.3): search by words and filter by category. A bookmark in the header
// opens Guardados. Phone: 2 columns with chips on top. Computer: categories on the left,
// 4 columns (docs/diseno/pantalla-ancha.md).
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from "react-native";
import { noWebOutline } from "../../components/Field";
import { SafeAreaView } from "react-native-safe-area-context";
import { Art } from "../../components/Art";
import { ChoiceChips } from "../../components/ChoiceChips";
import { ErrorState } from "../../components/ErrorState";
import { Icon } from "../../components/Icon";
import { LogoMark } from "../../components/Logo";
import { ProductTile } from "../../components/ProductTile";
import { TricolorStripe } from "../../components/TricolorStripe";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { rules } from "../../config/rules";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatBsCard } from "../../money/formatBs";
import { useWide } from "../../layout/useWide";
import { textStyle } from "../../theme/fonts";
import { color, radius, space } from "../../theme/tokens";

const PHONE_MAX = 480; // the phone column on narrow web windows
const WIDE_MAX = 1280;
const SIDEBAR = 220;

export default function CatalogScreen() {
  const { t } = useI18n();
  const wide = useWide();
  const { width } = useWindowDimensions();
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const categories = useLoad(() => api.categories(), []);
  const results = useLoad(() => api.search({ q, category, sort: "relevantes" }), [q, category]);

  // Search a moment after typing stops.
  useEffect(() => {
    const timer = setTimeout(() => setQ(text), 250);
    return () => clearTimeout(timer);
  }, [text]);

  const all = t("catalog.all");
  const categoryOptions = [all, ...(categories.data ?? [])];
  const columns = wide ? 4 : 2;
  // Width of the results column, measured once it is on screen (first guess before that).
  const [focused, setFocused] = useState(false);
  const [measured, setMeasured] = useState<number | null>(null);
  const guess = wide ? Math.min(width, WIDE_MAX) - SIDEBAR - space["page-margin"] * 3 : Math.min(width, PHONE_MAX);
  const area = (measured ?? guess) - space["page-margin"] * 2;
  const tileWidth = Math.floor((area - space.sm * (columns - 1)) / columns);

  const filters = (
    <>
      {wide && <Txt variant="label-md" color={color["on-surface-variant"]}>{t("catalog.categories")}</Txt>}
      <ChoiceChips
        label={t("catalog.categories")}
        options={categoryOptions}
        selected={category ?? all}
        onSelect={(c) => setCategory(c === all ? null : c)}
        scroll={!wide}
        size="sm"
      />
    </>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {!wide && <TricolorStripe />}
      <View style={[styles.page, wide && styles.widePage]}>
        {wide && <View style={styles.sidebar}>{filters}</View>}
        <View style={styles.flex} onLayout={(e) => setMeasured(e.nativeEvent.layout.width)}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={styles.titleLeft}>
                {!wide && <LogoMark size={32} />}
                <Txt variant={wide ? "headline-md" : "title-lg"}>{t("catalog.title")}</Txt>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("saved.title")}
                onPress={() => router.push("/guardados")}
                hitSlop={8}
                style={styles.iconButton}
              >
                <Icon name="bookmark" color={color["on-surface-variant"]} />
              </Pressable>
            </View>
            <View style={[styles.search, focused && styles.searchFocused]}>
              <Icon name="search" size={20} color={color["on-surface-variant"]} />
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder={t("catalog.search", { max: formatBsCard(rules.priceMaxBob) })}
                placeholderTextColor={color.outline}
                accessibilityLabel={t("catalog.search")}
                returnKeyType="search"
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                style={[styles.input, textStyle("body-lg"), noWebOutline]}
              />
            </View>
            {!wide && filters}
          </View>
          {results.loading && !results.data && <ActivityIndicator color={color.primary} />}
          {results.error && <ErrorState error={results.error} onRetry={results.reload} />}
          {results.data && (
            <FlatList
              key={columns}
              data={results.data}
              numColumns={columns}
              keyExtractor={(p) => p.id}
              columnWrapperStyle={styles.gridRow}
              contentContainerStyle={styles.grid}
              renderItem={({ item }) => (
                <ProductTile
                  product={item}
                  width={tileWidth}
                  onOpen={() => router.push({ pathname: "/producto/[id]", params: { id: item.id } })}
                />
              )}
              ListHeaderComponent={
                <View style={styles.meta}>
                  <Txt variant="label-md" color={color["on-surface-variant"]} style={styles.flex} numberOfLines={1}>
                    {t("catalog.scope", { max: formatBsCard(rules.priceMaxBob) })}
                  </Txt>
                  <Txt variant="label-md" color={color.primary}>
                    {t(results.data.length === 1 ? "catalog.countOne" : "catalog.count", { count: results.data.length })}
                  </Txt>
                </View>
              }
              ListEmptyComponent={
                <View style={styles.empty}>
                  <Art name="guideWaving" size={180} />
                  <Txt variant="body-lg" color={color["on-surface-variant"]} style={styles.center}>{t("catalog.empty")}</Txt>
                </View>
              }
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color["background-aguayo"] },
  page: { flex: 1 },
  widePage: { flexDirection: "row", width: "100%", maxWidth: WIDE_MAX, alignSelf: "center", gap: space["page-margin"], paddingHorizontal: space["page-margin"] },
  sidebar: { width: SIDEBAR, paddingTop: space.section, gap: space.md },
  flex: { flex: 1 },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  titleLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
  iconButton: { padding: space.xs },
  meta: { flexDirection: "row", alignItems: "center", gap: space.sm },
  header: { padding: space["page-margin"], paddingBottom: space.sm, gap: space.sm },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingHorizontal: space.md,
    minHeight: 48,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    backgroundColor: color["surface-container-lowest"],
  },
  // Keyboard focus: a 2 px primary ring that follows the pill (padding shrinks by 1 so nothing moves).
  searchFocused: { borderWidth: 2, borderColor: color.primary, paddingHorizontal: space.md - 1 },
  input: { flex: 1, minHeight: 46, color: color["on-surface"] },
  grid: { paddingHorizontal: space["page-margin"], paddingBottom: space.section, gap: space.sm },
  gridRow: { gap: space.sm },
  empty: { alignItems: "center", gap: space.md, paddingTop: space.section },
  center: { textAlign: "center" },
});
