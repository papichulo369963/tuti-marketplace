// The team's panel (only on the website, in Spanish). Each member enters with their own
// name and password. Here, and only here, the team sees what happens on Solana.
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { Button } from "../components/Button";
import { ChoiceChips } from "../components/ChoiceChips";
import { ErrorLine } from "../components/ErrorLine";
import { Field } from "../components/Field";
import { Loading } from "../components/Loading";
import { Screen } from "../components/Screen";
import { Txt } from "../components/Txt";
import { useAction } from "../data/useAction";
import { ClaimsTab } from "../team/Claims";
import { ListingsTab, LogTab, OrdersTab, PeopleTab } from "../team/Lists";
import { OverviewTab } from "../team/Overview";
import { teamApi } from "../team/teamApi";

const TABS = {
  Resumen: OverviewTab,
  Reclamos: ClaimsTab,
  Pedidos: OrdersTab,
  Anuncios: ListingsTab,
  Personas: PeopleTab,
  Registro: LogTab,
} as const;
type TabName = keyof typeof TABS;

export default function TeamScreen() {
  const [inside, setInside] = useState<boolean | null>(null);
  const [tab, setTab] = useState<TabName>("Resumen");
  useEffect(() => {
    // A session lasts 12 hours: check it still works before showing the panel.
    teamApi.restore()
      .then((has) => has && teamApi.overview().then(() => true))
      .catch(() => false)
      .then(setInside);
  }, []);

  if (Platform.OS !== "web") return <Redirect href="/" />;
  const Tab = TABS[tab];
  return (
    <Screen title="Equipo Tuti" wide>
      {inside === null && <Loading />}
      {inside === false && <TeamLogin onDone={() => setInside(true)} />}
      {inside && (
        <>
          <ChoiceChips label="Secciones" options={Object.keys(TABS)} selected={tab} onSelect={(name) => setTab(name as TabName)} />
          <Tab />
          <Button label="Salir del panel" variant="outline" onPress={() => { teamApi.leave(); setInside(false); }} />
        </>
      )}
    </Screen>
  );
}

function TeamLogin({ onDone }: { onDone: () => void }) {
  const { busy, error, run } = useAction();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const enter = async () => { if (await run(() => teamApi.login(name, password))) onDone(); };
  return (
    <>
      <Txt variant="headline-md">Panel del equipo</Txt>
      <Field label="Nombre" value={name} onChangeText={setName} autoCapitalize="none" autoComplete="username" />
      <Field label="Contraseña" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" onSubmitEditing={enter} />
      <ErrorLine>{error}</ErrorLine>
      <Button label="Entrar" onPress={enter} disabled={busy || !name || !password} />
    </>
  );
}
