// First page of the panel: money held, what waits for the team and how the payment is working.
import { StyleSheet, View } from "react-native";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Ready } from "../components/Screen";
import { Txt } from "../components/Txt";
import { useLoad } from "../data/useLoad";
import { formatBsExact } from "../money/formatBs";
import { color, space } from "../theme/tokens";
import { openExplorer } from "./ChainLinks";
import { teamApi, type Payment } from "./teamApi";

export function OverviewTab() {
  const loaded = useLoad(() => teamApi.overview(), [], 15_000);
  return (
    <Ready loaded={loaded}>
      {(o) => (
        <>
          <View style={styles.grid}>
            <Tile label="Dinero guardado ahora" value={formatBsExact(o.money_held_bob)} />
            <Tile label="Pedidos con dinero guardado" value={o.orders_held} />
            <Tile label="Ventas terminadas" value={o.sales_done} />
            <Tile label="Comisiones de Tuti" value={formatBsExact(o.fees_bob)} />
            <Tile label="Reclamos por decidir" value={o.claims_to_decide} />
            <Tile label="Apelaciones por decidir" value={o.appeals_to_decide} />
            <Tile label="Reportes de anuncios" value={o.reports_open} />
            <Tile label="Personas" value={o.people} />
          </View>
          <PaymentCard payment={o.payment} />
          <Card>
            <Txt variant="title-md">Datos</Txt>
            <Txt variant="body-md">
              {o.data_survives_restart
                ? "Las cuentas, anuncios y pedidos se guardan en una base de datos y no se pierden al reiniciar."
                : "Las cuentas, anuncios y pedidos se borran cuando el servidor se reinicia: falta conectar la base de datos."}
            </Txt>
          </Card>
        </>
      )}
    </Ready>
  );
}

function PaymentCard({ payment: p }: { payment: Payment }) {
  if (p.mode === "simulated") {
    return (
      <Card style={styles.warn}>
        <Txt variant="title-md">Pago protegido: simulado</Txt>
        <Txt variant="body-md">Los pasos funcionan, pero nada pasa por Solana. Se cambia con TUTI_SETTLEMENT=solana en el servidor.</Txt>
      </Card>
    );
  }
  const { program, operator } = p;
  return (
    <Card style={p.ready ? styles.good : styles.warn}>
      <Txt variant="title-md">Pago protegido: Solana, red de prueba ({p.network})</Txt>
      <Txt variant="body-md">
        {p.ready ? "Conectado. Cada pago, entrega, devolución y decisión queda anotado en Solana con dinero de prueba." : `Todavía no está listo. ${p.problem ?? ""}`}
      </Txt>
      <Txt variant="body-md">Saldo del servidor para el costo de cada movimiento: {p.operator_sol == null ? "sin dato" : `${p.operator_sol.toFixed(3)} SOL de prueba`}</Txt>
      <View style={styles.row}>
        {program && <Button label="Ver el programa" variant="outline" onPress={() => openExplorer("address", program, p.network)} />}
        {operator && <Button label="Ver la cuenta del servidor" variant="outline" onPress={() => openExplorer("address", operator, p.network)} />}
      </View>
      {operator && <Txt variant="mono-md" selectable>{operator}</Txt>}
    </Card>
  );
}

function Tile({ label, value }: { label: string; value: string | number }) {
  return (
    <Card style={styles.tile}>
      <Txt variant="label-md" color={color["on-surface-variant"]}>{label}</Txt>
      <Txt variant="title-lg">{value}</Txt>
    </Card>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  tile: { flexGrow: 1, flexBasis: 200 },
  row: { flexDirection: "row", gap: space.sm, flexWrap: "wrap" },
  good: { borderColor: color.tertiary },
  warn: { borderColor: color.error },
});
