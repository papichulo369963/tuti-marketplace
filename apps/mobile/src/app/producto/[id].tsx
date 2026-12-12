// Product page (Stitch screen 03.1): photos, price, seller, delivery and details.
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Button } from "../../components/Button";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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
import { useSession } from "../../session/SessionProvider";
import { formatBsCard, formatBsExact } from "../../money/formatBs";
import { color, radius, space } from "../../theme/tokens";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const detail = useLoad(() => api.product(id), [id]);
  const product = detail.data?.product;

  return (
    <View style={styles.screen}>
      <ScreenHeader title={product?.title ?? t("common.loading")} />
      {detail.loading && <ActivityIndicator style={styles.loading} color={color.primary} />}
      {detail.error && <ErrorState error={detail.error} onRetry={detail.reload} />}
      {product && (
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
          <BottomBar product={product} />
        </>
      )}
    </View>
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

function BottomBar({ product }: { product: Product }) {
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
    <SafeAreaView edges={["bottom"]} style={styles.bottomBar}>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  loading: { marginTop: space.section },
  scroll: { paddingBottom: space.section },
  body: { padding: space["page-margin"], gap: space.md, width: "100%", maxWidth: 560, alignSelf: "center" },
  gapSm: { gap: space.sm },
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
  bottomBar: {
    backgroundColor: color["surface-container-lowest"],
    borderTopWidth: 1,
    borderTopColor: color["outline-variant"],
    paddingHorizontal: space["page-margin"],
    paddingTop: space.md,
    paddingBottom: space.md,
  },
});
