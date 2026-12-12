// Sign in (Stitch 01.4-01.6): phone number, 6-digit code, then name and zone.
// Test mode: no SMS is sent and any 6-digit code works.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Field } from "../components/Field";
import { ScreenHeader } from "../components/ScreenHeader";
import { Txt } from "../components/Txt";
import { api } from "../data/api";
import { useLoad } from "../data/useLoad";
import { useI18n } from "../i18n/LanguageProvider";
import { cleanPhone, formatPhone, isValidCode, isValidPhone } from "../session/phone";
import { useSession } from "../session/SessionProvider";
import { color, radius, space } from "../theme/tokens";

type Step = "phone" | "code" | "profile";

export default function SignInScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { t } = useI18n();
  const { signIn } = useSession();
  const zones = useLoad(() => api.zones(), []);
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [zone, setZone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
    } catch {
      setError(t("error.generic"));
    } finally {
      setBusy(false);
    }
  };

  const sendCode = () => {
    if (!isValidPhone(phone)) return setError(t("login.phone.invalid"));
    setError(null);
    run(async () => {
      await api.sendCode(cleanPhone(phone));
      setStep("code");
    });
  };

  const verify = () => {
    if (!isValidCode(code)) return setError(t("login.code.invalid"));
    setError(null);
    run(async () => {
      await api.verifyCode(cleanPhone(phone), code);
      setStep("profile");
    });
  };

  const finish = () => {
    if (name.trim().length < 2) return setError(t("login.profile.nameInvalid"));
    signIn({ phone: cleanPhone(phone), name: name.trim(), zone: zone ?? zones.data?.[0] ?? "" });
    if (next) router.replace(next as never);
    else router.replace("/");
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Tuti" />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {step === "phone" && (
          <>
            <Txt variant="headline-md">{t("login.phone.title")}</Txt>
            <Txt variant="body-lg" color={color["on-surface-variant"]}>{t("login.phone.body")}</Txt>
            <Field
              label={t("login.phone.label")}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="7000 0000"
              maxLength={12}
              error={error}
              onSubmitEditing={sendCode}
            />
            <Button label={t("login.send")} onPress={sendCode} disabled={busy} />
          </>
        )}

        {step === "code" && (
          <>
            <Txt variant="headline-md">{t("login.code.title")}</Txt>
            <Txt variant="body-lg" color={color["on-surface-variant"]}>{t("login.code.body", { phone: formatPhone(phone) })}</Txt>
            <Field
              label={t("login.code.title")}
              value={code}
              onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))}
              keyboardType="number-pad"
              placeholder="000000"
              maxLength={6}
              error={error}
              onSubmitEditing={verify}
              style={styles.code}
            />
            {api.kind === "preview" && (
              <Card style={styles.test}>
                <Txt variant="label-md" color={color["on-surface-variant"]}>{t("login.code.test")}</Txt>
              </Card>
            )}
            <Button label={t("login.verify")} onPress={verify} disabled={busy} />
          </>
        )}

        {step === "profile" && (
          <>
            <Txt variant="headline-md">{t("login.profile.title")}</Txt>
            <Field label={t("login.profile.name")} value={name} onChangeText={setName} autoComplete="name" error={error} />
            <Txt variant="label-lg" color={color["on-surface-variant"]}>{t("login.profile.zone")}</Txt>
            <View style={styles.zones}>
              {(zones.data ?? []).map((z) => {
                const active = (zone ?? zones.data?.[0]) === z;
                return (
                  <Pressable
                    key={z}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    onPress={() => setZone(z)}
                    style={[styles.zone, active && styles.zoneActive]}
                  >
                    <Txt variant="label-lg" color={active ? color["on-primary"] : color["on-surface"]}>{z}</Txt>
                  </Pressable>
                );
              })}
            </View>
            <Button label={t("login.done")} onPress={finish} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  body: { padding: space["page-margin"], gap: space.md, width: "100%", maxWidth: 480, alignSelf: "center" },
  code: { letterSpacing: 8, textAlign: "center" },
  test: { borderStyle: "dashed", borderColor: color.outline },
  zones: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  zone: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    backgroundColor: color["surface-container-lowest"],
  },
  zoneActive: { backgroundColor: color.primary, borderColor: color.primary },
});
