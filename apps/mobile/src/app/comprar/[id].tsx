// Checkout (Stitch screen 04.1): choose delivery, see the total, go to the QR.
import { Image } from "expo-image";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AmountRow } from "../../components/AmountRow";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ErrorState } from "../../components/ErrorState";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { calculateOrderAmounts } from "../../money/amounts";
import type { DeliveryType, Product } from "../../data/types";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { useSession } from "../../session/SessionProvider";
import { formatBsExact } from "../../money/formatBs";
import { illustrations } from "../../theme/illustrations";
import { color, radius, space } from "../../theme/tokens";

export default function CheckoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const detail = useLoad(() => api.product(id), [id]);
  const { ready, profile } = useSession();
  const product = detail.data?.product;

  if (ready && !profile) {
    return <Redirect href={{ pathname: "/ingresar", params: { next: `/comprar/${encodeURIComponent(id)}` } }} />;
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader title={t("checkout.title")} />
      {detail.loading && <ActivityIndicator style={styles.loading} color={color.primary} />}
      {detail.error && <ErrorState error={detail.error} onRetry={detail.reload} />}
      {product && product.status !== "Activo" && (
        <View style={styles.unavailable}>
          <Txt variant="title-md">{t("product.unavailable")}</Txt>
        </View>
      )}
      {product && product.status === "Activo" && <CheckoutBody product={product} />}
    </View>
  );
}

function CheckoutBody({ product }: { product: Product }) {
  const { t } = useI18n();
  const [delivery, setDelivery] = useState<DeliveryType>(product.delivery_en_mano ? "en_mano" : "envio");
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Preview of the amounts; the server computes the real ones when the order is created.
  const a = calculateOrderAmounts(product.price_bob, delivery === "envio" ? product.shipping_bob : 0);

  const pay = async () => {
    setPaying(true);
    setError(null);
    try {
      const order = await api.createOrder(product.id, delivery);
      router.replace({ pathname: "/pago/[orderId]", params: { orderId: order.id } });
    } catch (e) {
      setError((e as Error).message);
      setPaying(false);
    }
  };

  return (
    <>
      <ScrollView contentContainerStyle={styles.body}>
        <Card style={styles.productRow}>
          <Image source={api.imageUrl(product.images[0])} style={styles.thumb} contentFit="cover" />
          <View style={styles.flex}>
            <Txt variant="title-md" numberOfLines={2}>{product.title}</Txt>
            <Txt variant="body-md" color={color["on-surface-variant"]}>{product.seller.handle}</Txt>
          </View>
        </Card>

        <Txt variant="title-md">{t("checkout.howDelivery")}</Txt>
        {product.delivery_en_mano && (
          <Option
            selected={delivery === "en_mano"}
            title={t("checkout.inHand")}
            detail={t("checkout.inHand.detail", { zone: product.zone })}
            price={formatBsExact(0)}
            onPress={() => setDelivery("en_mano")}
          />
        )}
        {product.delivery_envio && (
          <Option
            selected={delivery === "envio"}
            title={t("checkout.ship")}
            detail={t("checkout.ship.detail")}
            price={formatBsExact(product.shipping_bob)}
            onPress={() => setDelivery("envio")}
          />
        )}

        <Card>
          <Txt variant="title-md">{t("checkout.summary")}</Txt>
          <AmountRow label={product.title} amount={formatBsExact(a.price_bob)} />
          <AmountRow label={t("checkout.fee")} amount={formatBsExact(a.buyer_fee_bob)} />
          <AmountRow label={t("checkout.delivery")} amount={formatBsExact(a.shipping_bob)} amountColor={a.shipping_bob === 0 ? color.tertiary : undefined} />
          <AmountRow label={t("checkout.total")} amount={formatBsExact(a.buyer_pays_bob)} total />
        </Card>

        <Card style={styles.protected}>
          <Image source={illustrations.protectedPayment} style={styles.illustration} contentFit="contain" />
          <Txt variant="body-md" style={styles.flex}>{t("checkout.protected")}</Txt>
        </Card>

        {error && (
          <Txt variant="body-md" color={color.error}>{error === "offline" ? t("error.offline") : t("error.generic")}</Txt>
        )}
      </ScrollView>
      <SafeAreaView edges={["bottom"]} style={styles.bar}>
        <Button label={`${t("checkout.pay")} · ${formatBsExact(a.buyer_pays_bob)}`} onPress={pay} disabled={paying} />
      </SafeAreaView>
    </>
  );
}

type OptionProps = { selected: boolean; title: string; detail: string; price: string; onPress: () => void };

function Option({ selected, title, detail, price, onPress }: OptionProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.option, selected && styles.optionSelected]}
    >
      <View style={[styles.radio, selected && styles.radioSelected]} />
      <View style={styles.flex}>
        <Txt variant="title-md">{title}</Txt>
        <Txt variant="body-md" color={color["on-surface-variant"]}>{detail}</Txt>
      </View>
      <Txt variant="label-lg">{price}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  loading: { marginTop: space.section },
  unavailable: { padding: space.xl, alignItems: "center" },
  body: { padding: space["page-margin"], gap: space.md, width: "100%", maxWidth: 560, alignSelf: "center" },
  productRow: { flexDirection: "row", alignItems: "center", gap: space.md },
  thumb: { width: 56, height: 56, borderRadius: radius.default },
  flex: { flex: 1 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    backgroundColor: color["surface-container-lowest"],
  },
  optionSelected: { borderColor: color.primary, borderWidth: 2 },
  radio: { width: 20, height: 20, borderRadius: radius.full, borderWidth: 2, borderColor: color.outline },
  radioSelected: { borderColor: color.primary, borderWidth: 6 },
  protected: { flexDirection: "row", alignItems: "center", gap: space.md, borderColor: color.tertiary },
  illustration: { width: 72, height: 60 },
  bar: {
    backgroundColor: color["surface-container-lowest"],
    borderTopWidth: 1,
    borderTopColor: color["outline-variant"],
    padding: space.md,
  },
});
