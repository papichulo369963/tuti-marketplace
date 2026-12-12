// Product photos, swipe sideways. Dots show which photo is visible.
import { Image } from "expo-image";
import { useState } from "react";
import { FlatList, StyleSheet, View, useWindowDimensions } from "react-native";
import { api } from "../data/api";
import { color, radius } from "../theme/tokens";

const MAX_WIDTH = 560;

export function PhotoCarousel({ images, title }: { images: string[]; title: string }) {
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.min(windowWidth, MAX_WIDTH);
  const [index, setIndex] = useState(0);
  return (
    <View style={{ width, alignSelf: "center" }}>
      <FlatList
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(src) => src}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        onScroll={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        scrollEventThrottle={100}
        renderItem={({ item }) => (
          <Image source={api.imageUrl(item)} style={{ width, height: width }} contentFit="cover" accessibilityLabel={title} />
        )}
      />
      {images.length > 1 && (
        <View style={styles.dots}>
          {images.map((src, i) => (
            <View key={src} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { position: "absolute", bottom: 12, alignSelf: "center", flexDirection: "row", gap: 6 },
  dot: { width: 6, height: 6, borderRadius: radius.full, backgroundColor: "rgba(255,255,255,0.6)" },
  dotActive: { width: 18, backgroundColor: color.primary },
});
