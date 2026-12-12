// Root of the app: loads fonts and language, then shows the screens.
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform, StyleSheet, View } from "react-native";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { SessionProvider } from "../session/SessionProvider";
import { useTutiFonts } from "../theme/fonts";
import { color } from "../theme/tokens";

export default function RootLayout() {
  const fontsReady = useTutiFonts();
  if (!fontsReady) return <View style={{ flex: 1, backgroundColor: color.surface }} />;

  return (
    <LanguageProvider>
      <SessionProvider>
      <StatusBar style="dark" />
      <View style={styles.page}>
        <View style={styles.phone}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.surface } }} />
        </View>
      </View>
      </SessionProvider>
    </LanguageProvider>
  );
}

// In a wide browser window the app keeps a phone width, centered.
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color["inverse-surface"] },
  phone: {
    flex: 1,
    width: "100%",
    maxWidth: Platform.OS === "web" ? 480 : undefined,
    alignSelf: "center",
    overflow: "hidden",
  },
});
