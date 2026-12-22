// Sell (Stitch 07.x hub): money held for you, your sales and your listings.
// Buying and selling use the same account.
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ListRow } from "../../components/ListRow";
import { Ready } from "../../components/Screen";
import { StatusPill } from "../../components/StatusPill";
import { TabPage } from "../../components/TabPage";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { isMoneyHeld, LISTING_STATUS, orderStatus } from "../../data/orderStatus";
import type { Order, Product } from "../../data/types";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatBsCard, formatBsExact } from "../../money/formatBs";
import { useSession } from "../../session/SessionProvider";
import { useNeedAccount } from "../../session/useNeedAccount";
import { color, space } from "../../theme/tokens";

export default function SellScreen() {
  const { t } = useI18n();
  const { me } = useSession();
  const needAccount = useNeedAccount();
  return (
    <TabPage title={t("sell.title")}>
      <Txt variant="body-md" color={color["on-surface-variant"]}>{t("sell.intro")}</Txt>
      <Button label={t("sell.publish")} onPress={() => needAccount(() => router.push("/publicar"), "/publicar")} style={styles.publish} />
      {me && <Mine key={me.handle} />}
    </TabPage>
  );
}

function Mine() {
  const loaded = useLoad(async () => {
    const [sales, listings] = await Promise.all([api.orders("seller"), api.myListings()]);
    return { sales, listings };
  }, [], 10_000);
  return <Ready loaded={loaded}>{(d) => <SellBody {...d} />}</Ready>;
}

function SellBody({ sales, listings }: { sales: Order[]; listings: Product[] }) {
  const { t } = useI18n();
  const sum = (amounts: number[]) => formatBsExact(amounts.reduce((a, b) => a + b, 0));
  const held = sum(sales.filter((o) => isMoneyHeld(o.state)).map((o) => o.seller_gets_bob));
  const paid = sum(sales.map((o) => o.final?.seller_gets_bob ?? 0));

  return (
    <>
      <View style={styles.money}>
        <Card style={[styles.moneyCard, styles.heldCard]}>
          <Txt variant="label-md" color={color["on-secondary-container"]}>{t("sell.held")}</Txt>
          <Txt variant="title-lg" color={color["on-secondary-container"]}>{held}</Txt>
        </Card>
        <Card style={[styles.moneyCard, styles.paidCard]}>
          <Txt variant="label-md" color={color["on-tertiary"]}>{t("sell.paid")}</Txt>
          <Txt variant="title-lg" color={color["on-tertiary"]}>{paid}</Txt>
        </Card>
      </View>

      <Txt variant="title-lg">{t("sell.sales")}</Txt>
      {sales.length === 0 && <Txt variant="body-md" color={color["on-surface-variant"]}>{t("sell.salesEmpty")}</Txt>}
      {sales.map((o) => {
        const status = orderStatus(o.state);
        return (
          <ListRow
            key={o.id}
            image={o.product_image}
            title={o.product_title}
            detail={`${formatBsExact(o.seller_gets_bob)} · ${o.counterpart.short_name}`}
            extra={<StatusPill label={t(status.label)} tone={status.tone} />}
            onPress={() => router.push({ pathname: "/venta/[orderId]", params: { orderId: o.id } })}
          />
        );
      })}

      <Txt variant="title-lg">{t("sell.listings")}</Txt>
      {listings.length === 0 && <Txt variant="body-md" color={color["on-surface-variant"]}>{t("sell.listingsEmpty")}</Txt>}
      {listings.map((p) => (
        <ListRow
          key={p.id}
          image={p.images[0]}
          title={p.title}
          detail={`${formatBsCard(p.price_bob)} · ${t("sell.views", { count: p.views })}`}
          extra={<StatusPill label={t(LISTING_STATUS[p.status].label)} tone={LISTING_STATUS[p.status].tone} />}
          onPress={() => router.push({ pathname: "/producto/[id]", params: { id: p.id } })}
        />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  publish: { marginVertical: space.sm },
  money: { flexDirection: "row", gap: space.sm, marginVertical: space.sm },
  moneyCard: { flex: 1, gap: 4 },
  heldCard: { backgroundColor: color["secondary-container"], borderColor: color["secondary-container"] },
  paidCard: { backgroundColor: color.tertiary, borderColor: color.tertiary },
});
