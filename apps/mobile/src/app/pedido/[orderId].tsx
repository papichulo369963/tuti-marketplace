// Order status for the buyer (Stitch screen 05.2): where the money is, the
// delivery code, and the "I have the product" button.
import { Image } from "expo-image";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ErrorState } from "../../components/ErrorState";
import { JourneySteps } from "../../components/JourneySteps";
import { ScreenHeader } from "../../components/ScreenHeader";
import { StatusPill } from "../../components/StatusPill";
import { Txt } from "../../components/Txt";
import { api } from "../../data/api";
import { canConfirmReceipt, orderStatus } from "../../data/orderStatus";
import type { Order } from "../../data/types";
import { useLoad } from "../../data/useLoad";
import { useI18n } from "../../i18n/LanguageProvider";
import { formatBsExact } from "../../money/formatBs";
import { illustrations } from "../../theme/illustrations";
import { color, radius, space } from "../../theme/tokens";

export default function OrderScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { t } = useI18n();
  const loaded = useLoad(() => api.order(orderId), [orderId]);
  const { reload } = loaded;

  // Refresh when coming back from the confirm screen.
  useFocusEffect(useCallback(() => reload(), [reload]));

  return (
    <View style={styles.screen}>
      <ScreenHeader title={t("order.title", { id: orderId })} onBack={() => router.replace("/pedidos")} />
      {loaded.loading && !loaded.data && <ActivityIndicator style={styles.loading} color={color.primary} />}
      {loaded.error && <ErrorState error={loaded.error} onRetry={reload} />}
      {loaded.data && <OrderBody order={loaded.data} />}
    </View>
  );
}

function OrderBody({ order }: { order: Order }) {
  const { t } = useI18n();
  const status = orderStatus(order.state);

  return (
    <ScrollView contentContainerStyle={styles.body}>
      <Card style={styles.productRow}>
        <Image source={api.imageUrl(order.product_image)} style={styles.thumb} contentFit="cover" />
        <View style={styles.flex}>
          <Txt variant="title-md" numberOfLines={2}>{order.product_title}</Txt>
          <Txt variant="body-md" color={color["on-surface-variant"]}>{formatBsExact(order.buyer_paid_bob)} · {order.seller_handle}</Txt>
        </View>
      </Card>

      <Card>
        <StatusPill label={t(status.label)} tone={status.tone} />
        <JourneySteps stepsDone={status.stepsDone} />
        {status.tone === "held" && <Txt variant="body-md" color={color["on-surface-variant"]}>{t("order.held.body")}</Txt>}
      </Card>

      {order.state === "Esperando pago" && (
        <Button label={t("order.payNow")} onPress={() => router.push({ pathname: "/pago/[orderId]", params: { orderId: order.id } })} />
      )}

      {order.delivery_code && canConfirmReceipt(order.state) && (
        <Card style={styles.codeCard}>
          <Txt variant="label-md" color={color["on-surface-variant"]}>{t("order.code.title")}</Txt>
          <Txt variant="display-lg-mobile" style={styles.code}>{formatCode(order.delivery_code)}</Txt>
          <Txt variant="body-md" color={color["on-surface-variant"]}>{t("order.code.body")}</Txt>
        </Card>
      )}

      {canConfirmReceipt(order.state) && (
        <Button label={t("order.haveIt")} onPress={() => router.push({ pathname: "/confirmar/[orderId]", params: { orderId: order.id } })} />
      )}

      {order.state === "Liberado" && (
        <Card style={styles.done}>
          <Image source={illustrations.guidePackage} style={styles.illustration} contentFit="contain" />
          <Txt variant="title-md" style={styles.center}>{t("order.released.body")}</Txt>
        </Card>
      )}
    </ScrollView>
  );
}

function formatCode(code: string): string {
  return code.length === 6 ? `${code.slice(0, 3)} ${code.slice(3)}` : code.split("").join(" ");
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  loading: { marginTop: space.section },
  body: { padding: space["page-margin"], gap: space.md, width: "100%", maxWidth: 560, alignSelf: "center" },
  productRow: { flexDirection: "row", alignItems: "center", gap: space.md },
  thumb: { width: 56, height: 56, borderRadius: radius.default },
  flex: { flex: 1 },
  codeCard: { alignItems: "center", borderColor: color.primary },
  code: { letterSpacing: 4 },
  done: { alignItems: "center" },
  illustration: { width: 180, height: 150 },
  center: { textAlign: "center" },
});
