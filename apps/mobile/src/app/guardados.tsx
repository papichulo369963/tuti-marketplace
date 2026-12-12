// Saved products (Stitch 08.x): everything you marked with the heart.
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { ActivityIndicator, FlatList, StyleSheet, useWindowDimensions, View } from "react-native";
import { Art } from "../components/Art";
import { ErrorState } from "../components/ErrorState";
import { ProductTile } from "../components/ProductTile";
import { ScreenHeader } from "../components/ScreenHeader";
import { Txt } from "../components/Txt";
import { api } from "../data/api";
import { useLoad } from "../data/useLoad";
import { useI18n } from "../i18n/LanguageProvider";
import { useWide } from "../layout/useWide";
import { color, space } from "../theme/tokens";

const PHONE_MAX = 480;
const WIDE_MAX = 1024;

export default function SavedScreen() {
  const { t } = useI18n();
  const wide = useWide();
  const { width } = useWindowDimensions();
  const saved = useLoad(() => api.saved(), []);
  const { reload } = saved;
  useFocusEffect(useCallback(() => reload(), [reload]));

  const columns = wide ? 4 : 2;
  const area = Math.min(width, wide ? WIDE_MAX : PHONE_MAX) - space["page-margin"] * 2;
  const tileWidth = Math.floor((area - space.sm * (columns - 1)) / columns);

  return (
    <View style={styles.screen}>
      <ScreenHeader title={t("saved.title")} />
      {saved.loading && !saved.data && <ActivityIndicator style={styles.loading} color={color.primary} />}
      {saved.error && <ErrorState error={saved.error} onRetry={reload} />}
      {saved.data && (
        <FlatList
          key={columns}
          data={saved.data}
          numColumns={columns}
          keyExtractor={(p) => p.id}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[styles.grid, { maxWidth: area + space["page-margin"] * 2 }]}
          renderItem={({ item }) => (
            <ProductTile product={item} width={tileWidth} onOpen={() => router.push({ pathname: "/producto/[id]", params: { id: item.id } })} />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Art name="guideWaving" size={180} />
              <Txt variant="body-lg" color={color["on-surface-variant"]} style={styles.center}>{t("saved.empty")}</Txt>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  loading: { marginTop: space.section },
  grid: { padding: space["page-margin"], gap: space.sm, width: "100%", alignSelf: "center" },
  row: { gap: space.sm },
  empty: { alignItems: "center", gap: space.md, paddingTop: space.section },
  center: { textAlign: "center" },
});
