// Welcome (Stitch 01.1-01.3): three short slides about how Tuti protects the buyer.
// Shown before signing in (for example when someone taps Comprar for the first time).
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Art } from "../components/Art";
import { Logo } from "../components/Logo";
import { Button } from "../components/Button";
import { Pill } from "../components/Pill";
import { TricolorStripe } from "../components/TricolorStripe";
import { Txt } from "../components/Txt";
import type { MessageKey } from "../i18n/es";
import { useI18n } from "../i18n/LanguageProvider";
import { useWide } from "../layout/useWide";
import { useSession } from "../session/SessionProvider";
import type { IllustrationName } from "../theme/illustrations";
import { color, radius, space } from "../theme/tokens";

const SLIDES: { image: IllustrationName; label: MessageKey; title: MessageKey; body: MessageKey }[] = [
  { image: "guideWaving", label: "welcome.1.label", title: "welcome.1.title", body: "welcome.1.body" },
  { image: "llamaCamera", label: "welcome.2.label", title: "welcome.2.title", body: "welcome.2.body" },
  { image: "armadilloStore", label: "welcome.3.label", title: "welcome.3.title", body: "welcome.3.body" },
];

export default function WelcomeScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { t } = useI18n();
  const { markWelcomeSeen } = useSession();
  // On wide screens the top bar already shows the logo and the stripe.
  const wide = useWide();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  const goLogin = (mode: "new" | "login") => {
    markWelcomeSeen();
    router.replace({ pathname: "/ingresar", params: next ? { mode, next } : { mode } });
  };
  const browse = () => {
    markWelcomeSeen();
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <SafeAreaView style={styles.safe}>
      {!wide && <TricolorStripe />}
      <View style={styles.body}>
        {!wide && <Logo />}
        <Art key={slide.image} name={slide.image} size={260} />
        <View style={styles.text}>
          <View style={styles.pillRow}>
            <Pill label={t(slide.label)} background={color["surface-container"]} foreground={color["on-surface-variant"]} />
          </View>
          <Txt variant="headline-lg" style={styles.center}>{t(slide.title)}</Txt>
          <Txt variant="body-lg" color={color["on-surface-variant"]} style={styles.center}>{t(slide.body)}</Txt>
        </View>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => (
            <Pressable key={s.label} accessibilityRole="button" accessibilityLabel={`${i + 1}`} onPress={() => setIndex(i)} hitSlop={8}>
              <View style={[styles.dot, i === index && styles.dotActive]} />
            </Pressable>
          ))}
        </View>
      </View>
      <View style={styles.actions}>
        {last ? (
          <Button label={t("welcome.create")} onPress={() => goLogin("new")} />
        ) : (
          <Button label={t("welcome.next")} onPress={() => setIndex(index + 1)} />
        )}
        <Button label={t("welcome.haveAccount")} variant="outline" onPress={() => goLogin("login")} />
        <Pressable accessibilityRole="link" onPress={browse} style={styles.browse}>
          <Txt variant="label-lg" color={color.primary}>{t("welcome.browse")}</Txt>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color["background-aguayo"] },
  body: { flex: 1, alignItems: "center", justifyContent: "center", padding: space["page-margin"], gap: space.lg },
  text: { alignItems: "center", gap: space.sm, maxWidth: 420, minHeight: 196 },
  center: { textAlign: "center" },
  pillRow: { flexDirection: "row", justifyContent: "center" },
  dots: { flexDirection: "row", gap: space.sm },
  dot: { width: 10, height: 10, borderRadius: radius.full, backgroundColor: color["outline-variant"] },
  dotActive: { width: 28, backgroundColor: color.primary },
  actions: { padding: space["page-margin"], gap: space.sm, width: "100%", maxWidth: 480, alignSelf: "center" },
  browse: { alignItems: "center", paddingVertical: space.sm },
});
