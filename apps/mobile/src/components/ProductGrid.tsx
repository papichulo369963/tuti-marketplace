// Products side by side: 2 per row on a phone, more on a computer.
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { api } from "../data/api";
import type { Product } from "../data/types";
import { useI18n } from "../i18n/LanguageProvider";
import { useWide } from "../layout/useWide";
import { formatBsCard } from "../money/formatBs";
import { color, radius, space } from "../theme/tokens";
import { Txt } from "./Txt";

export function ProductGrid({ products }: { products: Product[] }) {
  const { t } = useI18n();
  const wide = useWide();
  return (
    <View style={styles.grid}>
      {products.map((p) => (
        <Pressable
          key={p.id}
          accessibilityRole="button"
          accessibilityLabel={p.title}
          onPress={() => router.push({ pathname: "/producto/[id]", params: { id: p.id } })}
          style={({ pressed }) => [styles.cell, { width: wide ? "23.5%" : "48%" }, pressed && styles.pressed]}
        >
          <Image source={api.imageUrl(p.images[0])} style={styles.photo} contentFit="cover" />
          <View style={styles.text}>
            <Txt variant="title-md">{formatBsCard(p.price_bob)}</Txt>
            <Txt variant="body-md" numberOfLines={1}>{p.title}</Txt>
            <Txt variant="label-md" color={color["on-surface-variant"]} numberOfLines={1}>
              {p.status === "Activo" ? p.zone : t(p.status === "Vendido" ? "listing.sold" : "listing.reserved")}
            </Txt>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", columnGap: "2%", rowGap: space.md },
  cell: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    backgroundColor: color["surface-container-lowest"],
    overflow: "hidden",
  },
  pressed: { opacity: 0.85 },
  photo: { width: "100%", aspectRatio: 1, backgroundColor: color["surface-container"] },
  text: { padding: space.sm, gap: 2 },
});
