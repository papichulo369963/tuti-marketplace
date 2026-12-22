// "I have the product" (Stitch screen 05.3). Three checks first; then the buyer sees the
// delivery code for the seller to type. If the code got locked, the buyer pays by hand here.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { ErrorLine } from "../../components/ErrorLine";
import { Icon } from "../../components/Icon";
import { Ready, Screen } from "../../components/Screen";
import { Txt } from "../../components/Txt";
import { formatDeliveryCode } from "../../config/deliveryCode";
import { api } from "../../data/api";
import type { Order } from "../../data/types";
import { useAction } from "../../data/useAction";
import { useLoad } from "../../data/useLoad";
import type { MessageKey } from "../../i18n/es";
import { useI18n } from "../../i18n/LanguageProvider";
import { color, radius, space } from "../../theme/tokens";

const CHECKS: MessageKey[] = ["confirm.check1", "confirm.check2", "confirm.check3"];

export default function ConfirmScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { t } = useI18n();
  // While the code is on screen, this notices when the seller types it.
  const loaded = useLoad(() => api.order(orderId), [orderId], 3000);
  const { state, role } = loaded.data ?? {};
  useEffect(() => {
    const notHere = role === "seller" || (state && state !== "Pagado (retenido)");
    if (notHere) router.replace({ pathname: "/pedido/[orderId]", params: { orderId } });
  }, [state, role, orderId]);

  return (
    <Screen title={t("confirm.title")}>
      <Ready loaded={loaded}>{(order) => order.role === "buyer" && <ConfirmBody order={order} onChange={loaded.reload} />}</Ready>
    </Screen>
  );
}

function ConfirmBody({ order, onChange }: { order: Order; onChange: () => void }) {
  const { t } = useI18n();
  const { busy, error, run } = useAction();
  const [checked, setChecked] = useState<boolean[]>(CHECKS.map(() => false));
  const [showCode, setShowCode] = useState(false);
  const allChecked = checked.every(Boolean);
  const toggle = (i: number) => setChecked((c) => c.map((v, j) => (j === i ? !v : v)));

  if (showCode && order.delivery_code && !order.code_locked) {
    return (
      <Card style={styles.codeCard}>
        <Txt variant="label-md" color={color["on-surface-variant"]}>{t("order.code.title")}</Txt>
        <Txt variant="display-lg-mobile" style={styles.code}>{formatDeliveryCode(order.delivery_code)}</Txt>
        <Txt variant="body-md" color={color["on-surface-variant"]} style={styles.center}>{t("code.give")}</Txt>
        <View style={styles.waiting}>
          <ActivityIndicator size="small" color={color.primary} />
          <Txt variant="body-md" color={color["on-surface-variant"]}>{t("code.waiting")}</Txt>
        </View>
      </Card>
    );
  }

  return (
    <>
      <Txt variant="body-lg">{t(order.code_locked ? "confirm.intro" : "confirm.introCode")}</Txt>
      <Card>
        {CHECKS.map((key, i) => (
          <Pressable
            key={key}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: checked[i] }}
            onPress={() => toggle(i)}
            style={styles.check}
          >
            <View style={[styles.box, checked[i] && styles.boxOn]}>
              {checked[i] && <Icon name="check" size={16} color={color["on-tertiary"]} />}
            </View>
            <Txt variant="body-lg" style={styles.flex}>{t(key)}</Txt>
          </Pressable>
        ))}
      </Card>
      {order.code_locked ? (
        <Button
          label={t("confirm.release")}
          onPress={async () => { if (await run(() => api.confirmByHand(order.id))) onChange(); }}
          disabled={!allChecked || busy}
        />
      ) : (
        <Button label={t("confirm.showCode")} onPress={() => setShowCode(true)} disabled={!allChecked} />
      )}
      <ErrorLine>{error}</ErrorLine>
      <Txt variant="body-md" color={color["on-surface-variant"]}>{t("confirm.problem")}</Txt>
      <Button
        label={t("claim.open")}
        variant="outline"
        onPress={() => router.replace({ pathname: "/reclamar/[orderId]", params: { orderId: order.id } })}
      />
    </>
  );
}

const styles = StyleSheet.create({
  check: { flexDirection: "row", alignItems: "center", gap: space.md, minHeight: 48 },
  box: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: color.outline,
    alignItems: "center",
    justifyContent: "center",
  },
  boxOn: { backgroundColor: color.tertiary, borderColor: color.tertiary },
  flex: { flex: 1 },
  codeCard: { alignItems: "center", borderColor: color.tertiary, gap: space.sm },
  waiting: { flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: space.sm },
  code: { letterSpacing: 6 },
  center: { textAlign: "center" },
});
