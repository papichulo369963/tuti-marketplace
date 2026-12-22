// One full-screen product in the Descubrir feed (Stitch screen 02.2).
import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";
import { api } from "../data/api";
import type { Product } from "../data/types";
import { useI18n } from "../i18n/LanguageProvider";
import { formatBsCard } from "../money/formatBs";
import { color, space } from "../theme/tokens";
import { Button } from "./Button";
import { Pill } from "./Pill";
import { SaveButton } from "./SaveButton";
import { Scrim } from "./Scrim";
import { Txt } from "./Txt";

type Props = { product: Product; height: number; onOpen: () => void };

export function FeedCard({ product, height, onOpen }: Props) {
  const { t, fixed } = useI18n();
  const { seller } = product;
  const meta = `${product.zone} · ${seller.short_name}${seller.rating === null ? "" : ` · ★ ${seller.rating.toFixed(1)}`}`;
  return (
    <Pressable onPress={onOpen} style={[styles.card, { height }]} accessibilityLabel={product.title}>
      <Image source={api.imageUrl(product.images[0])} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      <View style={styles.bottom}>
        <Scrim direction="up" strength={0.96} />
        <View style={styles.pills}>
          <Pill label={t("badge.protected")} icon="shield" background={color.tertiary} foreground={color["on-tertiary"]} />
          <Pill label={fixed(product.condition)} background={color["secondary-container"]} foreground={color["on-secondary-container"]} />
          {product.status === "Reservado" && (
            <Pill label={t("badge.reserved")} background={color["inverse-surface"]} foreground={color["inverse-on-surface"]} />
          )}
        </View>
        <Txt variant="display-lg-mobile" color={color["on-primary"]}>{formatBsCard(product.price_bob)}</Txt>
        <Txt variant="title-md" color={color["on-primary"]}>{product.title}</Txt>
        <Txt variant="label-md" color={color["inverse-on-surface"]}>{meta}</Txt>
        <View style={styles.actions}>
          <Button label={t("discover.seeProduct")} onPress={onOpen} style={styles.cta} />
          <SaveButton product={product} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: "100%", backgroundColor: color["inverse-surface"], justifyContent: "flex-end" },
  bottom: {
    padding: space.md,
    paddingTop: space.section * 2,
    gap: 6,
  },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  actions: { flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: space.xs },
  cta: { flex: 1 },
});
