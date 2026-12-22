// Descubrir: products one at a time, full screen, swipe up for the next one.
import { router } from "expo-router";
import { useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Scrim } from "../../components/Scrim";
import { CategoryChips } from "../../components/CategoryChips";
import { ErrorState } from "../../components/ErrorState";
import { FeedCard } from "../../components/FeedCard";
import { Loading } from "../../components/Loading";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { useWide } from "../../layout/useWide";
import { color, radius, space } from "../../theme/tokens";

export default function DiscoverScreen() {
  const { t } = useI18n();
  const [category, setCategory] = useState<string | null>(null);
  const [height, setHeight] = useState(0);
  const wide = useWide();
  const meta = useLoad(() => api.meta(), []);
  const feed = useLoad(() => api.products({ category }), [category]);

  const openProduct = (id: string) => router.push({ pathname: "/producto/[id]", params: { id } });

  const chips = <CategoryChips categories={meta.data?.categories ?? []} selected={category} onSelect={setCategory} />;

  return (
    <View style={styles.screen}>
      {/* Computer layout: chips in a 1024 px column, then one 9:16 card at a time, at most 448 px wide. */}
      {wide && <View style={styles.chipsWide}>{chips}</View>}
      <View
        style={[styles.feed, wide && [styles.feedWide, { width: Math.min(448, (height * 9) / 16) }]]}
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      >
        {!feed.data && !feed.error && <View style={styles.center}><Loading onDark /></View>}
        {!feed.data && feed.error && (
          <View style={styles.center}><ErrorState error={feed.error} onRetry={feed.reload} textColor={color["on-primary"]} /></View>
        )}
        {feed.data && feed.data.length === 0 && (
          <View style={styles.center}>
            <Txt variant="title-lg" color={color["on-primary"]}>{t("discover.empty.title")}</Txt>
            <Txt variant="body-md" color={color["inverse-on-surface"]}>{t("discover.empty.body")}</Txt>
          </View>
        )}
        {feed.data && feed.data.length > 0 && height > 0 && (
          <FlatList
            data={feed.data}
            keyExtractor={(p) => p.id}
            renderItem={({ item }) => <FeedCard product={item} height={height} onOpen={() => openProduct(item.id)} />}
            pagingEnabled
            snapToInterval={height}
            decelerationRate="fast"
            showsVerticalScrollIndicator={false}
            getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
          />
        )}
        {!wide && (
          <SafeAreaView edges={["top"]} style={styles.top} pointerEvents="box-none">
            <View style={styles.topBar}>
              <Scrim direction="down" strength={0.6} />
              {chips}
            </View>
          </SafeAreaView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["inverse-surface"] },
  feed: { flex: 1, width: "100%", alignSelf: "center", overflow: "hidden" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: space.sm, padding: space.xl },
  top: { position: "absolute", top: 0, left: 0, right: 0 },
  feedWide: { borderRadius: radius.md, marginBottom: space.lg },
  chipsWide: { width: "100%", maxWidth: 1024, alignSelf: "center", paddingVertical: space.md },
  topBar: {
    paddingVertical: space.md,
  },
});
