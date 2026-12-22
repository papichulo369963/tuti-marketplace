// Checkout (Stitch screen 04.1): how it is handed over, the total, then the QR.
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import { AmountRow } from "../../components/AmountRow";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ErrorLine } from "../../components/ErrorLine";
import { Icon } from "../../components/Icon";
import { ListRow } from "../../components/ListRow";
import { Ready, Screen } from "../../components/Screen";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import type { Product } from "../../data/types";
import { useAction } from "../../data/useAction";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatBsExact } from "../../money/formatBs";
import { useSession } from "../../session/SessionProvider";
import { color, space } from "../../theme/tokens";

export default function CheckoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const { ready, me } = useSession();
  const loaded = useLoad(() => api.product(id), [id, me?.handle]);
  const { busy, error, run } = useAction();

  if (ready && !me) {
    return <Redirect href={{ pathname: "/ingresar", params: { next: `/comprar/${encodeURIComponent(id)}` } }} />;
  }
  const product = loaded.data?.product;
  const canBuy = !!product && !product.mine && (product.status === "Activo" || product.reserved_for_me);
  const pay = () =>
    run(async () => {
      const order = await api.buy(id);
      router.replace({ pathname: "/pago/[orderId]", params: { orderId: order.id } });
    });

  return (
    <Screen
      title={t("checkout.title")}
      bottom={canBuy && (
        <>
          <ErrorLine>{error}</ErrorLine>
          <Button label={`${t("checkout.pay")} · ${formatBsExact(product.buyer_total_bob)}`} onPress={pay} disabled={busy} />
        </>
      )}
    >
      <Ready loaded={loaded}>
        {() => (canBuy ? <Summary product={product} /> : <Txt variant="title-md">{t("product.unavailable")}</Txt>)}
      </Ready>
    </Screen>
  );
}

function Summary({ product }: { product: Product }) {
  const { t } = useI18n();
  return (
    <>
      <ListRow image={product.images[0]} title={product.title} detail={product.seller.name} />
      <Card>
        <Txt variant="title-md">{t("checkout.inHand")}</Txt>
        <Txt variant="body-md" color={color["on-surface-variant"]}>{t("checkout.inHand.detail", { zone: product.zone })}</Txt>
      </Card>
      <Card>
        <Txt variant="title-md">{t("checkout.summary")}</Txt>
        <AmountRow label={product.reserved_for_me ? t("checkout.offer") : product.title} amount={formatBsExact(product.price_for_me_bob)} />
        <AmountRow label={t("checkout.fee")} amount={formatBsExact(product.buyer_fee_bob)} />
        <AmountRow label={t("checkout.total")} amount={formatBsExact(product.buyer_total_bob)} total />
      </Card>
      <Card style={styles.protected}>
        <Icon name="shield" color={color.tertiary} />
        <View style={styles.flex}><Txt variant="body-md">{t("checkout.protected")}</Txt></View>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  protected: { flexDirection: "row", alignItems: "center", gap: space.md, borderColor: color.tertiary },
});
