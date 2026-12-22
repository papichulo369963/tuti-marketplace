// Sign in with phone and PIN, or create an account. No SMS is sent yet, so the PIN each
// person chooses is what protects the account.
import { router, useLocalSearchParams, type Href } from "expo-router";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { ChoiceChips } from "../components/ChoiceChips";
import { ErrorLine } from "../components/ErrorLine";
import { Field } from "../components/Field";
import { ListRow } from "../components/ListRow";
import { Screen } from "../components/Screen";
import { Txt } from "../components/Txt";
import { rules } from "../config/rules";
import { api } from "../data/api";
import type { Meta, SampleAccount } from "../data/types";
import { useAction } from "../data/useAction";
import { useLoad } from "../data/useLoad";
import { useI18n } from "../i18n/LanguageProvider";
import { safeNext } from "../session/safeNext";
import { cleanPhone, formatPhone, isValidPhone, isValidPin } from "../session/phone";
import { useSession } from "../session/SessionProvider";
import { color } from "../theme/tokens";

export default function SignInScreen() {
  const params = useLocalSearchParams<{ next?: string; mode?: string }>();
  const { t } = useI18n();
  const meta = useLoad(() => api.meta(), []);
  const [mode, setMode] = useState(params.mode === "new" ? "new" : "login");
  const names = { login: t("login.have"), new: t("login.new") };
  const goOn = () => router.replace(safeNext(params.next) as Href);

  return (
    <Screen title="Tuti">
      <ChoiceChips
        label={t("login.title")}
        options={[names.login, names.new]}
        selected={mode === "new" ? names.new : names.login}
        onSelect={(name) => setMode(name === names.new ? "new" : "login")}
      />
      {mode === "new" ? <NewAccount meta={meta.data} onDone={goOn} /> : <Login meta={meta.data} onDone={goOn} />}
    </Screen>
  );
}

const onlyDigits = (text: string) => text.replace(/\D/g, "").slice(0, rules.pinDigits);

function PinField({ label, value, onChange, isNew, onSubmit }: { label: string; value: string; onChange: (v: string) => void; isNew?: boolean; onSubmit?: () => void }) {
  return (
    <Field
      label={label}
      value={value}
      onChangeText={(v) => onChange(onlyDigits(v))}
      keyboardType="number-pad"
      secureTextEntry
      autoComplete={isNew ? "new-password" : "current-password"}
      maxLength={rules.pinDigits}
      onSubmitEditing={onSubmit}
      style={styles.pin}
    />
  );
}

function Login({ meta, onDone }: { meta: Meta | null; onDone: () => void }) {
  const { t } = useI18n();
  const { signIn } = useSession();
  const { busy, error, setError, run } = useAction();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");

  const enter = (p: string, code: string) =>
    run(async () => {
      signIn(await api.login(cleanPhone(p), code));
      onDone();
    });
  const submit = () => {
    if (!isValidPhone(phone)) return setError(t("login.phone.invalid"));
    if (!isValidPin(pin)) return setError(t("login.pin.invalid"));
    enter(phone, pin);
  };

  return (
    <>
      <Txt variant="headline-md">{t("login.title")}</Txt>
      <Field label={t("login.phone.label")} value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" placeholder="7000 0000" maxLength={16} />
      <PinField label={t("login.pin")} value={pin} onChange={setPin} onSubmit={submit} />
      <ErrorLine>{error}</ErrorLine>
      <Button label={t("login.enter")} onPress={submit} disabled={busy} />
      {meta && meta.sample_accounts.length > 0 && <Samples accounts={meta.sample_accounts} onPick={(a) => enter(a.phone, a.pin)} />}
    </>
  );
}

// Sample people, to try both sides of a sale without creating accounts.
function Samples({ accounts, onPick }: { accounts: SampleAccount[]; onPick: (a: SampleAccount) => void }) {
  const { t } = useI18n();
  return (
    <Card style={styles.samples}>
      <Txt variant="title-md">{t("login.samples")}</Txt>
      <Txt variant="body-md" color={color["on-surface-variant"]}>{t("login.samples.body")}</Txt>
      {accounts.map((a) => (
        <ListRow key={a.phone} icon="person" title={a.name} detail={`${formatPhone(a.phone)} · PIN ${a.pin}`} onPress={() => onPick(a)} />
      ))}
    </Card>
  );
}

function NewAccount({ meta, onDone }: { meta: Meta | null; onDone: () => void }) {
  const { t } = useI18n();
  const { signIn } = useSession();
  const { busy, error, setError, run } = useAction();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [zone, setZone] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [again, setAgain] = useState("");

  const submit = () => {
    if (name.trim().length < 2) return setError(t("login.name.invalid"));
    if (!isValidPhone(phone)) return setError(t("login.phone.invalid"));
    if (!zone) return setError(t("publish.problem.zone"));
    if (!isValidPin(pin)) return setError(t("login.pin.invalid"));
    if (pin !== again) return setError(t("login.pin.different"));
    run(async () => {
      signIn(await api.register({ phone: cleanPhone(phone), pin, name: name.trim(), zone }));
      onDone();
    });
  };

  return (
    <>
      <Txt variant="headline-md">{t("login.new.title")}</Txt>
      <Field label={t("login.name")} value={name} onChangeText={setName} autoComplete="name" maxLength={60} />
      <Field label={t("login.phone.label")} value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" placeholder="7000 0000" maxLength={16} />
      <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("login.zone")}</Txt>
      <ChoiceChips label={t("login.zone")} options={meta?.zones ?? []} selected={zone} onSelect={setZone} />
      <PinField label={t("login.pin.choose")} value={pin} onChange={setPin} isNew />
      <PinField label={t("login.pin.again")} value={again} onChange={setAgain} isNew onSubmit={submit} />
      <Txt variant="body-md" color={color["on-surface-variant"]}>{t("login.pin.note")}</Txt>
      <ErrorLine>{error}</ErrorLine>
      <Button label={t("login.create")} onPress={submit} disabled={busy} />
    </>
  );
}

const styles = StyleSheet.create({
  pin: { letterSpacing: 8, textAlign: "center" },
  samples: { borderStyle: "dashed", borderColor: color.outline },
});
