// Descubrir: products one at a time, full screen, swipe up for the next one.
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Scrim } from "../../components/Scrim";
import { CategoryChips } from "../../components/CategoryChips";
import { ErrorState } from "../../components/ErrorState";
import { FeedCard } from "../../components/FeedCard";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { color, space } from "../../theme/tokens";

export default function DiscoverScreen() {
  const { t } = useI18n();
  const [category, setCategory] = useState<string | null>(null);
  const [height, setHeight] = useState(0);
  const categories = useLoad(() => api.categories(), []);
  const feed = useLoad(() => api.discover(category), [category]);

  const openProduct = (id: string) => router.push({ pathname: "/producto/[id]", params: { id } });

  return (
    <View style={styles.screen} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      {feed.loading && <ActivityIndicator style={styles.center} color={color["on-primary"]} />}
      {feed.error && <ErrorState error={feed.error} onRetry={feed.reload} />}
      {feed.data && feed.data.length === 0 && (
        <View style={styles.center}>
          <Txt variant="title-lg" color={color["on-primary"]}>{t("discover.empty.title")}</Txt>
          <Txt variant="body-md" color={color["inverse-on-surface"]}>{t("discover.empty.body")}</Txt>
        </View>
      )}
      {feed.data && height > 0 && (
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
      <SafeAreaView edges={["top"]} style={styles.top} pointerEvents="box-none">
        <View style={styles.topBar}>
          <Scrim direction="down" strength={0.6} />
          <CategoryChips categories={categories.data ?? []} selected={category} onSelect={setCategory} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["inverse-surface"] },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: space.sm, padding: space.xl },
  top: { position: "absolute", top: 0, left: 0, right: 0 },
  topBar: {
    paddingVertical: space.md,
  },
});
