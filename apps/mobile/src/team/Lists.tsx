// The other pages of the panel: orders, listings, people and the log.
import { StyleSheet, View } from "react-native";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { ErrorLine } from "../components/ErrorLine";
import { ListRow } from "../components/ListRow";
import { Ready } from "../components/Screen";
import { Txt } from "../components/Txt";
import { useAction } from "../data/useAction";
import { useLoad } from "../data/useLoad";
import { formatBsExact } from "../money/formatBs";
import { formatPhone } from "../session/phone";
import { color, space } from "../theme/tokens";
import { ChainLinks } from "./ChainLinks";
import { teamApi } from "./teamApi";

export function OrdersTab() {
  const loaded = useLoad(() => teamApi.orders(), [], 15_000);
  return (
    <Ready loaded={loaded}>
      {(orders) => (
        <>
          {orders.length === 0 && <Txt variant="body-lg">Todavía no hay pedidos.</Txt>}
          {orders.map((o) => (
            <Card key={o.id}>
              <Txt variant="title-md">{o.product_title} · {formatBsExact(o.buyer_paid_bob)}</Txt>
              <Txt variant="body-md" color={color["on-surface-variant"]}>
                {o.id} · {o.created_at} · {o.state} · compra {o.buyer_handle}, vende {o.seller_handle}
              </Txt>
              <ChainLinks settlement={o.settlement} />
            </Card>
          ))}
        </>
      )}
    </Ready>
  );
}

export function ListingsTab() {
  const loaded = useLoad(() => teamApi.listings(), []);
  const { busy, error, run } = useAction();
  const act = async (id: string, action: "take-down" | "restore" | "dismiss") => {
    if (await run(() => teamApi.reviewListing(id, action))) loaded.reload();
  };
  return (
    <Ready loaded={loaded}>
      {(products) => (
        <>
          <ErrorLine>{error}</ErrorLine>
          {products.map((p) => (
            <Card key={p.id}>
              <ListRow image={p.images[0]} title={p.title} detail={`${p.status} · ${p.seller.name} · ${formatBsExact(p.price_bob)}`} />
              {p.reports.map((r, i) => <Txt key={i} variant="body-md" color={color.error}>Reporte: {r}</Txt>)}
              <View style={styles.row}>
                {(p.status === "Activo" || p.status === "Pausado") && <Button label="Retirar anuncio" variant="outline" onPress={() => act(p.id, "take-down")} disabled={busy} />}
                {p.status === "Retirado" && <Button label="Volver a mostrar" variant="outline" onPress={() => act(p.id, "restore")} disabled={busy} />}
                {p.reports.length > 0 && <Button label="Está bien: cerrar reportes" variant="outline" onPress={() => act(p.id, "dismiss")} disabled={busy} />}
              </View>
            </Card>
          ))}
        </>
      )}
    </Ready>
  );
}

export function PeopleTab() {
  const loaded = useLoad(() => teamApi.people(), []);
  const { busy, error, run } = useAction();
  const block = async (handle: string, blocked: boolean) => {
    if (await run(() => teamApi.block(handle, blocked))) loaded.reload();
  };
  return (
    <Ready loaded={loaded}>
      {(people) => (
        <>
          <ErrorLine>{error}</ErrorLine>
          {people.map((p) => (
            <Card key={p.id}>
              <Txt variant="title-md">{p.name}{p.sample ? " (cuenta de prueba)" : ""}</Txt>
              <Txt variant="body-md" color={color["on-surface-variant"]}>
                {p.handle} · {formatPhone(p.phone)} · {p.zone} · {p.sales_count} ventas · {p.purchases_count} compras
              </Txt>
              <Button label={p.blocked ? "Reactivar cuenta" : "Suspender cuenta"} variant="outline" onPress={() => block(p.handle, !p.blocked)} disabled={busy} />
            </Card>
          ))}
        </>
      )}
    </Ready>
  );
}

export function LogTab() {
  const loaded = useLoad(() => teamApi.log(), [], 15_000);
  return (
    <Ready loaded={loaded}>
      {(rows) => (
        <Card>
          {rows.length === 0 && <Txt variant="body-lg">Todavía no pasó nada.</Txt>}
          {rows.map((r, i) => (
            <View key={i} style={styles.logRow}>
              <Txt variant="label-lg">{r.action}{r.target ? ` · ${r.target}` : ""}</Txt>
              <Txt variant="body-md" color={color["on-surface-variant"]}>{r.at} · {r.actor}{r.detail ? ` · ${r.detail}` : ""}</Txt>
            </View>
          ))}
        </Card>
      )}
    </Ready>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: space.sm, flexWrap: "wrap" },
  logRow: { paddingVertical: space.xs, borderBottomWidth: 1, borderBottomColor: color["outline-variant"] },
});
