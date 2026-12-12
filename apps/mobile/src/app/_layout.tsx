// Root of the app: loads fonts and language, then shows the screens.
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform, StyleSheet, View } from "react-native";
import { TopBar } from "../components/TopBar";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { useWide } from "../layout/useWide";
import { SessionProvider } from "../session/SessionProvider";
import { useTutiFonts } from "../theme/fonts";
import { color } from "../theme/tokens";

export default function RootLayout() {
  const fontsReady = useTutiFonts();
  const wide = useWide();
  if (!fontsReady) return <View style={{ flex: 1, backgroundColor: color.surface }} />;

  return (
    <LanguageProvider>
      <SessionProvider>
        <StatusBar style="dark" />
        <View style={wide ? styles.widePage : styles.page}>
          {wide && <TopBar />}
          <View style={wide ? styles.wide : styles.phone}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.surface } }} />
          </View>
        </View>
      </SessionProvider>
    </LanguageProvider>
  );
}

// Narrow windows keep a phone width, centered. From 900 px the computer layout takes over:
// top bar instead of bottom tabs, full width (docs/diseno/pantalla-ancha.md).
const styles = StyleSheet.create({
  widePage: { flex: 1, backgroundColor: color.surface },
  wide: { flex: 1, width: "100%" },
  page: { flex: 1, backgroundColor: color["inverse-surface"] },
  phone: {
    flex: 1,
    width: "100%",
    maxWidth: Platform.OS === "web" ? 480 : undefined,
    alignSelf: "center",
    overflow: "hidden",
  },
});
