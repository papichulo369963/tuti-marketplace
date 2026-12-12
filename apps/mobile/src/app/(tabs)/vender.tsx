// Sell (Stitch 07.x hub): money held for you, your sales and your listings.
// Buying and selling use the same account.
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ErrorState } from "../../components/ErrorState";
import { StatusPill } from "../../components/StatusPill";
import { TricolorStripe } from "../../components/TricolorStripe";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { canConfirmReceipt, orderStatus, type Tone } from "../../data/orderStatus";
import type { Order, Product } from "../../data/types";
import { useLoad } from "../../data/useLoad";
import type { MessageKey } from "../../i18n/es";
import { useI18n } from "../../i18n/LanguageProvider";
import { useWide } from "../../layout/useWide";
import { formatBsExact } from "../../money/formatBs";
import { useSession } from "../../session/SessionProvider";
import { color, radius, space } from "../../theme/tokens";

const LISTING: Record<Product["status"], { label: MessageKey; tone: Tone }> = {
  Activo: { label: "listing.active", tone: "done" },
  Reservado: { label: "listing.reserved", tone: "held" },
  Vendido: { label: "listing.sold", tone: "neutral" },
};

export default function SellScreen() {
  const { t } = useI18n();
  const wide = useWide();
  const data = useLoad(async () => {
    const [sales, listings] = await Promise.all([api.mySales(), api.myListings()]);
    return { sales, listings };
  }, []);
  const { reload } = data;
  const { profile } = useSession();
  // Selling needs an account, like buying: first time goes through welcome and sign in.
  const publish = () =>
    profile ? router.push("/publicar") : router.push({ pathname: "/bienvenida", params: { next: "/publicar" } });
  useFocusEffect(useCallback(() => reload(), [reload]));

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {!wide && <TricolorStripe />}
      <ScrollView contentContainerStyle={[styles.body, wide && styles.wide]}>
        <Txt variant="headline-md">{t("sell.title")}</Txt>
        <Txt variant="body-md" color={color["on-surface-variant"]}>{t("sell.intro")}</Txt>
        <Button label={t("sell.publish")} onPress={publish} style={styles.publish} />
        {data.loading && !data.data && <ActivityIndicator color={color.primary} />}
        {data.error && <ErrorState error={data.error} onRetry={reload} />}
        {data.data && <SellBody sales={data.data.sales} listings={data.data.listings} />}
      </ScrollView>
    </SafeAreaView>
  );
}

function SellBody({ sales, listings }: { sales: Order[]; listings: Product[] }) {
  const { t } = useI18n();
  const held = sales.filter((o) => canConfirmReceipt(o.state)).reduce((sum, o) => sum + o.seller_gets_bob, 0);
  const paid = sales.filter((o) => o.state === "Liberado").reduce((sum, o) => sum + o.seller_gets_bob, 0);

  return (
    <>
      <View style={styles.money}>
        <Card style={[styles.moneyCard, styles.heldCard]}>
          <Txt variant="label-md" color={color["on-secondary-container"]}>{t("sell.held")}</Txt>
          <Txt variant="headline-md" color={color["on-secondary-container"]}>{formatBsExact(held)}</Txt>
        </Card>
        <Card style={[styles.moneyCard, styles.paidCard]}>
          <Txt variant="label-md" color={color["on-tertiary"]}>{t("sell.paid")}</Txt>
          <Txt variant="headline-md" color={color["on-tertiary"]}>{formatBsExact(paid)}</Txt>
        </Card>
      </View>

      <Txt variant="title-lg">{t("sell.sales")}</Txt>
      {sales.length === 0 && <Txt variant="body-md" color={color["on-surface-variant"]}>{t("sell.salesEmpty")}</Txt>}
      {sales.map((o) => {
        const status = orderStatus(o.state);
        return (
          <Row
            key={o.id}
            image={o.product_image}
            title={o.product_title}
            detail={`${formatBsExact(o.seller_gets_bob)} · ${o.id}`}
            pill={<StatusPill label={t(status.label)} tone={status.tone} />}
            onPress={() => router.push({ pathname: "/venta/[orderId]", params: { orderId: o.id } })}
          />
        );
      })}

      <Txt variant="title-lg">{t("sell.listings")}</Txt>
      {listings.length === 0 && <Txt variant="body-md" color={color["on-surface-variant"]}>{t("sell.listingsEmpty")}</Txt>}
      {listings.map((p) => (
        <Row
          key={p.id}
          image={p.images[0]}
          title={p.title}
          detail={formatBsExact(p.price_bob)}
          pill={<StatusPill label={t(LISTING[p.status].label)} tone={LISTING[p.status].tone} />}
          onPress={() => router.push({ pathname: "/producto/[id]", params: { id: p.id } })}
        />
      ))}
    </>
  );
}

function Row(props: { image: string; title: string; detail: string; pill: React.ReactNode; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={props.onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Image source={api.imageUrl(props.image)} style={styles.thumb} contentFit="cover" />
      <View style={styles.flex}>
        <Txt variant="title-md" numberOfLines={1}>{props.title}</Txt>
        <Txt variant="body-md" color={color["on-surface-variant"]}>{props.detail}</Txt>
        {props.pill}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color["background-aguayo"] },
  body: { padding: space["page-margin"], gap: space.sm, width: "100%", maxWidth: 560, alignSelf: "center" },
  // Computer layout: one centered column of 768 px (docs/diseno/pantalla-ancha.md).
  wide: { maxWidth: 768 },
  publish: { marginVertical: space.sm },
  money: { flexDirection: "row", gap: space.sm, marginVertical: space.sm },
  moneyCard: { flex: 1, gap: 4 },
  heldCard: { backgroundColor: color["secondary-container"], borderColor: color["secondary-container"] },
  paidCard: { backgroundColor: color.tertiary, borderColor: color.tertiary },
  row: {
    flexDirection: "row",
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    backgroundColor: color["surface-container-lowest"],
  },
  pressed: { opacity: 0.85 },
  thumb: { width: 64, height: 64, borderRadius: radius.default },
  flex: { flex: 1, gap: 4 },
});
