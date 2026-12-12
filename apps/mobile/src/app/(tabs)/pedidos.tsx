// My orders (Stitch screen 05.1): every purchase with its status.
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ErrorState } from "../../components/ErrorState";
import { StatusPill } from "../../components/StatusPill";
import { TricolorStripe } from "../../components/TricolorStripe";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { orderStatus } from "../../data/orderStatus";
import type { Order } from "../../data/types";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { useWide } from "../../layout/useWide";
import { formatBsExact } from "../../money/formatBs";
import { Art } from "../../components/Art";
import { color, radius, space } from "../../theme/tokens";

export default function OrdersScreen() {
  const { t } = useI18n();
  const orders = useLoad(() => api.myOrders(), []);
  const { reload } = orders;
  const wide = useWide();
  useFocusEffect(useCallback(() => reload(), [reload]));

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {!wide && <TricolorStripe />}
      <Txt variant="headline-md" style={[styles.title, wide && styles.column]}>{t("orders.title")}</Txt>
      {orders.loading && !orders.data && <ActivityIndicator color={color.primary} />}
      {orders.error && <ErrorState error={orders.error} onRetry={reload} />}
      {orders.data && (
        <FlatList
          data={orders.data}
          keyExtractor={(o) => o.id}
          contentContainerStyle={[styles.list, wide && styles.column]}
          renderItem={({ item }) => <OrderRow order={item} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Art name="guideWaving" size={180} />
              <Txt variant="body-lg" color={color["on-surface-variant"]}>{t("orders.empty")}</Txt>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

function OrderRow({ order }: { order: Order }) {
  const { t } = useI18n();
  const status = orderStatus(order.state);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/pedido/[orderId]", params: { orderId: order.id } })}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Image source={api.imageUrl(order.product_image)} style={styles.thumb} contentFit="cover" />
      <View style={styles.flex}>
        <Txt variant="title-md" numberOfLines={1}>{order.product_title}</Txt>
        <Txt variant="body-md" color={color["on-surface-variant"]}>{formatBsExact(order.buyer_paid_bob)} · {order.id}</Txt>
        <StatusPill label={t(status.label)} tone={status.tone} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color["background-aguayo"] },
  title: { paddingHorizontal: space["page-margin"], paddingTop: space.md },
  list: { padding: space["page-margin"], gap: space.sm, width: "100%", maxWidth: 560, alignSelf: "center" },
  // Computer layout: one centered column of 768 px (docs/diseno/pantalla-ancha.md).
  column: { width: "100%", maxWidth: 768, alignSelf: "center", paddingHorizontal: space["page-margin"] },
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
  empty: { alignItems: "center", gap: space.md, paddingTop: space.section },
});
