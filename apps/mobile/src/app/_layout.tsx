// Root of the app: loads fonts and language, then shows the screens.
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { useTutiFonts } from "../theme/fonts";
import { color } from "../theme/tokens";

export default function RootLayout() {
  const fontsReady = useTutiFonts();
  if (!fontsReady) return <View style={{ flex: 1, backgroundColor: color.surface }} />;

  return (
    <LanguageProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.surface } }} />
    </LanguageProvider>
  );
}
