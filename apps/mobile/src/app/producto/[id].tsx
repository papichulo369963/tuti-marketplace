// Product page (Stitch screen 03.1): photos, price, seller, delivery and details.
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { BottomBar } from "../../components/BottomBar";
import { Button } from "../../components/Button";
import { Platform, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { Card } from "../../components/Card";
import { ErrorLine } from "../../components/ErrorLine";
import { Field } from "../../components/Field";
import { Icon } from "../../components/Icon";
import { PhotoCarousel } from "../../components/PhotoCarousel";
import { Pill } from "../../components/Pill";
import { PersonLine } from "../../components/PersonLine";
import { ProductGrid } from "../../components/ProductGrid";
import { SaveButton } from "../../components/SaveButton";
import { Ready } from "../../components/Screen";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { LISTING_STATUS } from "../../data/orderStatus";
import type { Product } from "../../data/types";
import { useAction } from "../../data/useAction";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { useWide } from "../../layout/useWide";
import { useNeedAccount } from "../../session/useNeedAccount";
import { formatBsCard, formatBsExact } from "../../money/formatBs";
import { color, radius, space } from "../../theme/tokens";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const detail = useLoad(() => api.product(id), [id]);
  const product = detail.data?.product;
  const similar = detail.data?.similar_items ?? [];
  const wide = useWide();

  return (
    <View style={styles.screen}>
      <ScreenHeader title={product?.title ?? t("common.loading")} />
      {!product && <Ready loaded={detail}>{() => null}</Ready>}
      {product && wide && <WideProduct product={product} similar={similar} />}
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
              <Similar products={similar} />
              <Report product={product} />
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

function WideProduct({ product, similar }: { product: Product; similar: Product[] }) {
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
          <Similar products={similar} />
          <Report product={product} />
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
  const { fixed } = useI18n();
  return (
    <View style={styles.gapSm}>
      <View style={styles.priceRow}>
        <Txt variant="display-lg-mobile" style={styles.flex}>{formatBsCard(product.price_bob)}</Txt>
        {!product.mine && <SaveButton product={product} />}
      </View>
      <Txt variant="title-lg">{product.title}</Txt>
      <View style={styles.pills}>
        <Pill label={fixed(product.condition)} background={color["secondary-container"]} foreground={color["on-secondary-container"]} />
        <Pill label={fixed(product.category)} background={color["surface-container-high"]} foreground={color["on-surface"]} />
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
          {t("product.youPay", { amount: formatBsExact(product.buyer_total_bob) })}
        </Txt>
      </View>
      <Txt variant="body-md" color={color["on-surface-variant"]}>{t("product.protectedNote")}</Txt>
    </Card>
  );
}

function SellerCard({ product }: { product: Product }) {
  const { t } = useI18n();
  return (
    <Card>
      <PersonLine person={product.seller} label={t("product.seller")} />
    </Card>
  );
}

function DeliveryCard({ product }: { product: Product }) {
  const { t, fixed } = useI18n();
  return (
    <Card>
      <Txt variant="label-md" color={color["on-surface-variant"]}>{t("product.delivery")}</Txt>
      <View style={styles.inline}>
        <Icon name="pin" size={18} color={color["on-surface"]} />
        <Txt variant="body-md">{t("product.inHand", { zone: product.zone })}</Txt>
      </View>
      <Txt variant="label-md" color={color["on-surface-variant"]}>{fixed(product.published_ago)}</Txt>
    </Card>
  );
}

function Similar({ products }: { products: Product[] }) {
  const { t } = useI18n();
  if (products.length === 0) return null;
  return (
    <View style={styles.gapSm}>
      <Txt variant="title-md">{t("product.similar")}</Txt>
      <ProductGrid products={products} />
    </View>
  );
}

// Tells the team something is wrong with this listing.
function Report({ product }: { product: Product }) {
  const { t } = useI18n();
  const needAccount = useNeedAccount();
  const { busy, error, run } = useAction();
  const [step, setStep] = useState<"closed" | "open" | "sent">("closed");
  const [reason, setReason] = useState("");
  if (product.mine) return null;
  if (step === "sent") return <Txt variant="body-md" color={color.tertiary}>{t("report.done")}</Txt>;
  if (step === "closed") return <Button label={t("report.open")} variant="outline" onPress={() => needAccount(() => setStep("open"))} />;
  return (
    <Card>
      <Field label={t("report.reason")} value={reason} onChangeText={setReason} maxLength={300} multiline />
      <ErrorLine>{error}</ErrorLine>
      <Button
        label={t("report.send")}
        variant="outline"
        onPress={async () => { if (await run(() => api.report(product.id, reason.trim()))) setStep("sent"); }}
        disabled={busy || reason.trim().length < 3}
      />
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

function BuyBar({ product }: { product: Product }) {
  return (
    <BottomBar>
      <BuyRow product={product} />
    </BottomBar>
  );
}

function BuyRow({ product }: { product: Product }) {
  const { t } = useI18n();
  const needAccount = useNeedAccount();
  const { busy, error, run } = useAction();

  if (product.mine) {
    const canEdit = product.status === "Activo" || product.status === "Pausado";
    const status = LISTING_STATUS[product.status];
    return (
      <View style={styles.gapSm}>
        <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("product.yours")} {t(status.label)}.</Txt>
        {canEdit && <Button label={t("edit.title")} onPress={() => router.push({ pathname: "/editar/[id]", params: { id: product.id } })} />}
      </View>
    );
  }
  if (product.status !== "Activo" && !product.reserved_for_me) {
    return (
      <Txt variant="label-lg" color={color["on-surface-variant"]}>
        {t(product.status === "Reservado" ? "product.reserved" : "product.unavailable")}
      </Txt>
    );
  }
  const buy = () => needAccount(
    () => router.push({ pathname: "/comprar/[id]", params: { id: product.id } }),
    `/comprar/${encodeURIComponent(product.id)}`,
  );
  const chat = () => needAccount(() => run(async () => {
    const thread = await api.startThread(product.id);
    router.push({ pathname: "/chat/[threadId]", params: { threadId: thread.id } });
  }));
  return (
    <View style={styles.gapSm}>
      {product.reserved_for_me && <Txt variant="label-lg" color={color.tertiary}>{t("product.offerAccepted")}</Txt>}
      <View>
        <Txt variant="title-lg">{formatBsExact(product.buyer_total_bob)}</Txt>
        <Txt variant="label-md" color={color.tertiary}>{t("badge.protected")}</Txt>
      </View>
      <View style={styles.buyRow}>
        <Button label={t(product.accepts_offers ? "product.chatOffer" : "product.chat")} variant="outline" onPress={chat} disabled={busy} style={styles.flex} />
        <Button label={t("product.buy")} onPress={buy} style={styles.flex} />
      </View>
      <ErrorLine>{error}</ErrorLine>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  scroll: { paddingBottom: space.section },
  body: { padding: space["page-margin"], gap: space.md, width: "100%", maxWidth: 560, alignSelf: "center" },
  gapSm: { gap: space.sm },
  gapMd: { gap: space.md },
  wideScroll: { paddingVertical: space.lg, paddingBottom: space.section },
  wideRow: { flexDirection: "row", gap: WIDE_GAP, width: "100%", maxWidth: WIDE_MAX, alignSelf: "center", paddingHorizontal: space.lg },
  // On the web the right column stays in view while the page scrolls.
  wideSide: { flex: 1, alignSelf: "flex-start", ...(Platform.OS === "web" ? { position: "sticky" as "relative", top: space.lg } : {}) },
  priceRow: { flexDirection: "row", alignItems: "center", gap: space.sm },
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
});
