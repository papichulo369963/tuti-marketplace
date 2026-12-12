// One product in a grid (Catálogo, Guardados), as in Stitch 02.3: square photo with the
// "Pago protegido" pill (or "Reservado"), price, title, and condition · area.
import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";
import { api } from "../data/api";
import type { Product } from "../data/types";
import { useI18n } from "../i18n/LanguageProvider";
import { formatBsCard } from "../money/formatBs";
import { color, radius, space } from "../theme/tokens";
import { Pill } from "./Pill";
import { Txt } from "./Txt";

type Props = { product: Product; width: number; onOpen: () => void };

export function ProductTile({ product, width, onOpen }: Props) {
  const { t } = useI18n();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={product.title}
      onPress={onOpen}
      style={({ pressed }) => [styles.tile, { width }, pressed && styles.pressed]}
    >
      <View>
        <Image source={api.imageUrl(product.images[0])} style={{ width, height: width }} contentFit="cover" transition={150} />
        <View style={styles.badge}>
          {product.status === "Reservado" ? (
            <Pill label={t("badge.reserved")} background={color["inverse-surface"]} foreground={color["inverse-on-surface"]} />
          ) : (
            <Pill label={t("badge.protected")} background={color["tertiary-container"]} foreground={color["on-tertiary-container"]} />
          )}
        </View>
      </View>
      <View style={styles.text}>
        <Txt variant="title-md">{formatBsCard(product.price_bob)}</Txt>
        <Txt variant="label-lg" numberOfLines={1}>{product.title}</Txt>
        <Txt variant="label-md" color={color["on-surface-variant"]} numberOfLines={1}>{`${product.condition} · ${product.zone}`}</Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    backgroundColor: color["surface-container-lowest"],
    overflow: "hidden",
  },
  pressed: { opacity: 0.85 },
  badge: { position: "absolute", top: 6, left: 6 },
  text: { padding: space.sm, gap: 2 },
});
