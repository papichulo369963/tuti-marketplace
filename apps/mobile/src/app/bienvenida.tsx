// Welcome (Stitch 01.1-01.3): three short slides about how Tuti protects the buyer.
// Shown before signing in (for example when someone taps Comprar for the first time).
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BrandMark } from "../components/BrandMark";
import { Button } from "../components/Button";
import { Pill } from "../components/Pill";
import { TricolorStripe } from "../components/TricolorStripe";
import { Txt } from "../components/Txt";
import type { MessageKey } from "../i18n/es";
import { useI18n } from "../i18n/LanguageProvider";
import { useSession } from "../session/SessionProvider";
import { illustrations } from "../theme/illustrations";
import { color, radius, space } from "../theme/tokens";

const SLIDES: { image: number; label: MessageKey; title: MessageKey; body: MessageKey }[] = [
  { image: illustrations.protectedPayment, label: "welcome.1.label", title: "welcome.1.title", body: "welcome.1.body" },
  { image: illustrations.payWithQr, label: "welcome.2.label", title: "welcome.2.title", body: "welcome.2.body" },
  { image: illustrations.guidePackage, label: "welcome.3.label", title: "welcome.3.title", body: "welcome.3.body" },
];

export default function WelcomeScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { t } = useI18n();
  const { markWelcomeSeen } = useSession();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  const goLogin = () => {
    markWelcomeSeen();
    router.replace(next ? { pathname: "/ingresar", params: { next } } : "/ingresar");
  };
  const browse = () => {
    markWelcomeSeen();
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TricolorStripe />
      <View style={styles.body}>
        <BrandMark />
        <Image source={slide.image} style={styles.art} contentFit="contain" />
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
          <Button label={t("welcome.create")} onPress={goLogin} />
        ) : (
          <Button label={t("welcome.next")} onPress={() => setIndex(index + 1)} />
        )}
        <Button label={t("welcome.haveAccount")} variant="outline" onPress={goLogin} />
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
  art: { width: "100%", maxWidth: 320, height: 240 },
  text: { alignItems: "center", gap: space.sm, maxWidth: 420 },
  center: { textAlign: "center" },
  pillRow: { flexDirection: "row", justifyContent: "center" },
  dots: { flexDirection: "row", gap: space.sm },
  dot: { width: 10, height: 10, borderRadius: radius.full, backgroundColor: color["outline-variant"] },
  dotActive: { width: 28, backgroundColor: color.primary },
  actions: { padding: space["page-margin"], gap: space.sm, width: "100%", maxWidth: 480, alignSelf: "center" },
  browse: { alignItems: "center", paddingVertical: space.sm },
});
