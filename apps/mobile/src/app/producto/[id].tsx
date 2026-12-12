// Product page (Stitch screen 03.1): photos, price, seller, delivery and details.
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { BottomBar } from "../../components/BottomBar";
import { Button } from "../../components/Button";
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { Card } from "../../components/Card";
import { ErrorState } from "../../components/ErrorState";
import { Icon } from "../../components/Icon";
import { PhotoCarousel } from "../../components/PhotoCarousel";
import { Pill } from "../../components/Pill";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import type { Product } from "../../data/types";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { useWide } from "../../layout/useWide";
import { useSession } from "../../session/SessionProvider";
import { formatBsCard, formatBsExact } from "../../money/formatBs";
import { color, radius, space } from "../../theme/tokens";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const detail = useLoad(() => api.product(id), [id]);
  const product = detail.data?.product;
  const wide = useWide();

  return (
    <View style={styles.screen}>
      <ScreenHeader title={product?.title ?? t("common.loading")} right={product ? <SaveButton productId={product.id} /> : null} />
      {detail.loading && <ActivityIndicator style={styles.loading} color={color.primary} />}
      {detail.error && <ErrorState error={detail.error} onRetry={detail.reload} />}
      {product && wide && <WideProduct product={product} />}
      {product && !wide && (
        <>
          <ScrollView contentContainerStyle={styles.scroll}>
            <PhotoCarousel images={product.images} title={product.title} />
            <View style={styles.body}>
              <PriceBlock product={product} />
              <ProtectedBox product={product} />
              <SellerCard product={product} />
              <DeliveryCard product={product} />
              <DetailsCard product={product} />
              {product.defects.length > 0 && <DefectsCard product={product} />}
            </View>
          </ScrollView>
          <BuyBar product={product} />
        </>
      )}
    </View>
  );
}

// Computer layout (docs/diseno/pantalla-ancha.md): photos and details on the left (7 of 12),
// price, Pago protegido and the buy button on the right (5 of 12), always in view.
const WIDE_MAX = 1280;
const WIDE_GAP = space.xl;

function WideProduct({ product }: { product: Product }) {
  const { width } = useWindowDimensions();
  const inner = Math.min(width, WIDE_MAX) - space.lg * 2 - WIDE_GAP;
  const left = Math.round((inner * 7) / 12);
  return (
    <ScrollView contentContainerStyle={styles.wideScroll}>
      <View style={styles.wideRow}>
        <View style={[styles.gapMd, { width: left }]}>
          <PhotoCarousel images={product.images} title={product.title} size={left} />
          <DetailsCard product={product} />
          {product.defects.length > 0 && <DefectsCard product={product} />}
        </View>
        <View style={[styles.gapMd, styles.wideSide]}>
          <Card>
            <PriceBlock product={product} />
            <BuyRow product={product} />
          </Card>
          <ProtectedBox product={product} />
          <SellerCard product={product} />
          <DeliveryCard product={product} />
        </View>
      </View>
    </ScrollView>
  );
}

function PriceBlock({ product }: { product: Product }) {
  return (
    <View style={styles.gapSm}>
      <View style={styles.priceRow}>
        <Txt variant="display-lg-mobile">{formatBsCard(product.price_bob)}</Txt>
        {product.previous_price_bob ? (
          <Txt variant="body-md" color={color["on-surface-variant"]} style={styles.strike}>
            {formatBsCard(product.previous_price_bob)}
          </Txt>
        ) : null}
      </View>
      <Txt variant="title-lg">{product.title}</Txt>
      <View style={styles.pills}>
        <Pill label={product.condition} background={color["secondary-container"]} foreground={color["on-secondary-container"]} />
        <Pill label={product.category} background={color["surface-container-high"]} foreground={color["on-surface"]} />
      </View>
    </View>
  );
}

function ProtectedBox({ product }: { product: Product }) {
  const { t } = useI18n();
  return (
    <Card style={styles.protected}>
      <View style={styles.inline}>
        <Icon name="shield" color={color.tertiary} />
        <Txt variant="title-md" color={color.tertiary} style={styles.flex}>
          {t("product.youPay", { amount: formatBsExact(product.buyer_total_en_mano_bob) })}
        </Txt>
      </View>
      <Txt variant="body-md" color={color["on-surface-variant"]}>{t("product.protectedNote")}</Txt>
    </Card>
  );
}

function SellerCard({ product }: { product: Product }) {
  const { t } = useI18n();
  const s = product.seller;
  return (
    <Card>
      <Txt variant="label-md" color={color["on-surface-variant"]}>{t("product.seller")}</Txt>
      <Txt variant="title-md">{s.name}</Txt>
      <View style={styles.inline}>
        <Icon name="star" size={16} color={color["secondary-container"]} />
        <Txt variant="body-md">{s.rating.toFixed(1)}</Txt>
        <Txt variant="body-md" color={color["on-surface-variant"]}>
          · {t("product.sales", { count: s.sales_count })} · {s.seller_tier}
        </Txt>
      </View>
      <Txt variant="body-md" color={color["on-surface-variant"]}>{t("product.responds", { time: s.response_time })}</Txt>
    </Card>
  );
}

function DeliveryCard({ product }: { product: Product }) {
  const { t } = useI18n();
  return (
    <Card>
      <Txt variant="label-md" color={color["on-surface-variant"]}>{t("product.delivery")}</Txt>
      {product.delivery_en_mano && (
        <View style={styles.inline}>
          <Icon name="pin" size={18} color={color["on-surface"]} />
          <Txt variant="body-md">{t("product.inHand", { zone: product.zone })} · {product.distance_km} km</Txt>
        </View>
      )}
      {product.delivery_envio && (
        <Txt variant="body-md">{t("product.sellerShips", { amount: formatBsCard(product.shipping_bob) })}</Txt>
      )}
    </Card>
  );
}

function DetailsCard({ product }: { product: Product }) {
  const { t } = useI18n();
  return (
    <Card>
      <Txt variant="label-md" color={color["on-surface-variant"]}>{t("product.description")}</Txt>
      <Txt variant="body-lg">{product.description}</Txt>
      {Object.keys(product.specs).length > 0 && (
        <View style={styles.specs}>
          <Txt variant="label-md" color={color["on-surface-variant"]}>{t("product.details")}</Txt>
          {Object.entries(product.specs).map(([key, value]) => (
            <View key={key} style={styles.specRow}>
              <Txt variant="body-md" color={color["on-surface-variant"]}>{key}</Txt>
              <Txt variant="body-md" style={styles.specValue}>{value}</Txt>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

function DefectsCard({ product }: { product: Product }) {
  const { t } = useI18n();
  return (
    <Card>
      <Txt variant="label-md" color={color["on-surface-variant"]}>{t("product.defects")}</Txt>
      {product.defects.map((d) => (
        <View key={d.note} style={styles.defect}>
          {d.image ? <Image source={api.imageUrl(d.image)} style={styles.defectImage} contentFit="cover" /> : null}
          <Txt variant="body-md" style={styles.flex}>{d.note}</Txt>
        </View>
      ))}
    </Card>
  );
}

// The heart: keeps the product in Guardados.
function SaveButton({ productId }: { productId: string }) {
  const { t } = useI18n();
  const saved = useLoad(() => api.saved(), []);
  const [mine, setMine] = useState<boolean | null>(null);
  const isSaved = mine ?? !!saved.data?.some((p) => p.id === productId);
  const toggle = async () => {
    setMine(!isSaved);
    try {
      setMine(await api.toggleSave(productId));
    } catch {
      setMine(isSaved);
    }
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isSaved ? t("product.unsave") : t("product.save")}
      accessibilityState={{ selected: isSaved }}
      onPress={toggle}
      hitSlop={8}
      style={styles.save}
    >
      <Icon name="bookmark" filled={isSaved} color={isSaved ? color.primary : color["on-surface-variant"]} />
    </Pressable>
  );
}

function BuyBar({ product }: { product: Product }) {
  return (
    <BottomBar>
      <BuyRow product={product} />
    </BottomBar>
  );
}

function BuyRow({ product }: { product: Product }) {
  const { t } = useI18n();
  const { profile } = useSession();
  const buy = () => {
    const checkout = `/comprar/${encodeURIComponent(product.id)}`;
    if (profile) router.push({ pathname: "/comprar/[id]", params: { id: product.id } });
    else router.push({ pathname: "/bienvenida", params: { next: checkout } });
  };
  const available = product.status === "Activo";
  const me = useLoad(() => api.myHandle(), []);
  const mine = me.data === product.seller.handle;
  return (
    <>
      {mine ? (
        <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("product.yours")}</Txt>
      ) : available ? (
        <View style={styles.buyRow}>
          <View style={styles.flex}>
            <Txt variant="title-lg">{formatBsExact(product.buyer_total_en_mano_bob)}</Txt>
            <Txt variant="label-md" color={color.tertiary}>{t("badge.protected")}</Txt>
          </View>
          <Button
            label={t("product.buy")}
            onPress={buy}
            style={styles.buy}
          />
        </View>
      ) : (
        <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("product.unavailable")}</Txt>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  save: { padding: 4 },
  loading: { marginTop: space.section },
  scroll: { paddingBottom: space.section },
  body: { padding: space["page-margin"], gap: space.md, width: "100%", maxWidth: 560, alignSelf: "center" },
  gapSm: { gap: space.sm },
  gapMd: { gap: space.md },
  wideScroll: { paddingVertical: space.lg, paddingBottom: space.section },
  wideRow: { flexDirection: "row", gap: WIDE_GAP, width: "100%", maxWidth: WIDE_MAX, alignSelf: "center", paddingHorizontal: space.lg },
  // On the web the right column stays in view while the page scrolls.
  wideSide: { flex: 1, alignSelf: "flex-start", ...(Platform.OS === "web" ? { position: "sticky" as "relative", top: space.lg } : {}) },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: space.sm },
  strike: { textDecorationLine: "line-through" },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  protected: { borderColor: color.tertiary, backgroundColor: color["surface-container-lowest"] },
  inline: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  flex: { flex: 1 },
  specs: { gap: 6, marginTop: space.sm },
  specRow: { flexDirection: "row", justifyContent: "space-between", gap: space.md },
  specValue: { flexShrink: 1, textAlign: "right" },
  defect: { flexDirection: "row", gap: space.md, alignItems: "center" },
  defectImage: { width: 64, height: 64, borderRadius: radius.default },
  buyRow: { flexDirection: "row", alignItems: "center", gap: space.md },
  buy: { minWidth: 140 },
});
