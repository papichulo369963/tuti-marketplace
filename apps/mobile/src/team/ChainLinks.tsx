// Proof of each step of the money, for the team: opens the public record on Solana Explorer.
import { Linking, StyleSheet, View } from "react-native";
import { Button } from "../components/Button";
import { Txt } from "../components/Txt";
import { color, space } from "../theme/tokens";
import type { Settlement } from "./teamApi";

export function openExplorer(kind: "tx" | "address", id: string, network: string): void {
  // "local" is a test node on a developer's computer; Explorer can read it only from there.
  const cluster = network === "devnet" ? "cluster=devnet" : "cluster=custom&customUrl=http%3A%2F%2F127.0.0.1%3A8899";
  Linking.openURL(`https://explorer.solana.com/${kind}/${id}?${cluster}`);
}

const STEP: Record<string, string> = {
  Funded: "Dinero guardado",
  Released: "Pagado al vendedor",
  Refunded: "Devuelto al comprador",
  Disputed: "Congelado por reclamo",
  Decided: "Decisión anotada",
  Appealed: "Apelación anotada",
  Settled: "Pagado según la decisión",
};

export function ChainLinks({ settlement }: { settlement?: Settlement }) {
  if (!settlement) return <Txt variant="body-md" color={color["on-surface-variant"]}>Todavía no entró dinero.</Txt>;
  const real = settlement.network !== "simulado";
  return (
    <View style={styles.wrap}>
      <Txt variant="label-md" color={color["on-surface-variant"]}>
        {real ? `Movimientos en Solana (${settlement.network}, dinero de prueba)` : "Movimientos simulados: no pasaron por Solana"}
      </Txt>
      {settlement.steps.map((s, i) => (
        <View key={i} style={styles.row}>
          <Txt variant="body-md" style={styles.flex}>{STEP[s.status] ?? s.status} · {s.at}</Txt>
          {real && s.tx_id !== "" && (
            <Button label="Ver en Solana" variant="outline" onPress={() => openExplorer("tx", s.tx_id, settlement.network)} />
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm, flexWrap: "wrap" },
  flex: { flex: 1, minWidth: 200 },
});
