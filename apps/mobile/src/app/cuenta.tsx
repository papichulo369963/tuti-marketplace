// My details: change name, zone or PIN.
import { router } from "expo-router";
import { useState } from "react";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { ChoiceChips } from "../components/ChoiceChips";
import { ErrorLine } from "../components/ErrorLine";
import { Field } from "../components/Field";
import { Ready, Screen } from "../components/Screen";
import { SignInFirst } from "../components/SignInFirst";
import { Txt } from "../components/Txt";
import { rules } from "../config/rules";
import { api } from "../data/api";
import type { Me } from "../data/types";
import { useAction } from "../data/useAction";
import { useLoad } from "../data/useLoad";
import { useI18n } from "../i18n/LanguageProvider";
import { useSession } from "../session/SessionProvider";
import { color } from "../theme/tokens";

export default function AccountScreen() {
  const { t } = useI18n();
  const { me } = useSession();
  return (
    <Screen title={t("account.title")}>
      {me ? (
        <>
          <Details me={me} />
          <ChangePin />
        </>
      ) : (
        <SignInFirst why="you.signIn" next="/cuenta" />
      )}
    </Screen>
  );
}

function Details({ me }: { me: Me }) {
  const { t } = useI18n();
  const { refresh } = useSession();
  const meta = useLoad(() => api.meta(), []);
  const { busy, error, run } = useAction();
  const [name, setName] = useState(me.name);
  const [zone, setZone] = useState(me.zone);
  const save = async () => {
    if (await run(() => api.updateMe({ name, zone }))) {
      refresh();
      router.back();
    }
  };
  return (
    <Card>
      <Field label={t("login.name")} value={name} onChangeText={setName} maxLength={60} />
      <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("login.zone")}</Txt>
      <Ready loaded={meta}>{(m) => <ChoiceChips label={t("login.zone")} options={m.zones} selected={zone} onSelect={setZone} />}</Ready>
      <ErrorLine>{error}</ErrorLine>
      <Button label={t("common.save")} onPress={save} disabled={busy} />
    </Card>
  );
}

function ChangePin() {
  const { t } = useI18n();
  const { busy, error, run } = useAction();
  const { signIn } = useSession();
  const [pin, setPin] = useState("");
  const [next, setNext] = useState("");
  const [done, setDone] = useState(false);
  const save = async () => {
    if (await run(async () => signIn(await api.changePin(pin, next)))) {
      setPin("");
      setNext("");
      setDone(true);
    }
  };
  const common = { keyboardType: "number-pad", secureTextEntry: true, maxLength: rules.pinDigits } as const;
  return (
    <Card>
      <Txt variant="title-md">{t("account.pin")}</Txt>
      <Field {...common} label={t("account.pin.now")} value={pin} onChangeText={setPin} />
      <Field {...common} label={t("account.pin.next")} value={next} onChangeText={setNext} />
      <ErrorLine>{error}</ErrorLine>
      {done && <Txt variant="body-md" color={color.tertiary}>{t("account.pin.done")}</Txt>}
      <Button label={t("account.pin")} variant="outline" onPress={save} disabled={busy || !pin || !next} />
    </Card>
  );
}
