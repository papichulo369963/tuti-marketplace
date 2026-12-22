// My orders (Stitch screen 05.1): every purchase with its status.
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Art } from "../../components/Art";
import { ListRow } from "../../components/ListRow";
import { Ready } from "../../components/Screen";
import { SignInFirst } from "../../components/SignInFirst";
import { StatusPill } from "../../components/StatusPill";
import { TabPage } from "../../components/TabPage";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { orderStatus } from "../../data/orderStatus";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatBsExact } from "../../money/formatBs";
import { useSession } from "../../session/SessionProvider";
import { color, space } from "../../theme/tokens";

export default function OrdersScreen() {
  const { t } = useI18n();
  const { me } = useSession();
  return (
    <TabPage title={t("orders.title")}>
      {me ? <Orders key={me.handle} /> : <SignInFirst why="orders.signIn" next="/pedidos" />}
    </TabPage>
  );
}

function Orders() {
  const { t, fixed } = useI18n();
  const orders = useLoad(() => api.orders("buyer"), [], 10_000);
  return (
    <Ready loaded={orders}>
      {(list) =>
        list.length ? (
          <>
            {list.map((o) => {
              const status = orderStatus(o.state);
              return (
                <ListRow
                  key={o.id}
                  image={o.product_image}
                  title={o.product_title}
                  detail={`${formatBsExact(o.buyer_paid_bob)} · ${fixed(o.created_at)}`}
                  extra={<StatusPill label={t(status.label)} tone={status.tone} />}
                  onPress={() => router.push({ pathname: "/pedido/[orderId]", params: { orderId: o.id } })}
                />
              );
            })}
          </>
        ) : (
          <View style={styles.empty}>
            <Art name="guideWaving" size={180} />
            <Txt variant="body-lg" color={color["on-surface-variant"]}>{t("orders.empty")}</Txt>
          </View>
        )
      }
    </Ready>
  );
}

const styles = StyleSheet.create({ empty: { alignItems: "center", gap: space.md, paddingTop: space.section } });
