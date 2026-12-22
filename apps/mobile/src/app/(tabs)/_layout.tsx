// Bottom tabs. The app opens on Descubrir (docs/producto/revision-pendiente.md).
import { Tabs } from "expo-router/js-tabs";
import { Platform } from "react-native";
import { Icon, type IconName } from "../../components/Icon";
import { useI18n } from "../../i18n/LanguageProvider";
import { useWide } from "../../layout/useWide";
import { useSession } from "../../session/SessionProvider";
import { textStyle } from "../../theme/fonts";
import { color } from "../../theme/tokens";

function tabIcon(name: IconName) {
  return ({ color: tint, focused }: { color: unknown; focused: boolean }) => (
    <Icon name={name} color={String(tint)} filled={focused} />
  );
}

export default function TabsLayout() {
  const { t } = useI18n();
  const wide = useWide();
  const { unread } = useSession();
  const news = unread.chats + unread.notices;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: color.primary,
        tabBarInactiveTintColor: color["on-surface-variant"],
        tabBarLabelStyle: textStyle("label-md"),
        // On wide screens the top bar (components/TopBar) replaces these tabs.
        tabBarStyle: wide ? { display: "none" } : {
          backgroundColor: color["surface-container-lowest"],
          borderTopColor: color["outline-variant"],
          // Web has no safe-area inset, so give the label room or it is cut at the bottom edge.
          ...(Platform.OS === "web" ? { height: 72, paddingTop: 6, paddingBottom: 10 } : null),
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t("tab.discover"), tabBarIcon: tabIcon("discover") }} />
      <Tabs.Screen name="buscar" options={{ title: t("tab.search"), tabBarIcon: tabIcon("search") }} />
      <Tabs.Screen name="vender" options={{ title: t("tab.sell"), tabBarIcon: tabIcon("storefront") }} />
      <Tabs.Screen name="pedidos" options={{ title: t("tab.orders"), tabBarIcon: tabIcon("orders") }} />
      <Tabs.Screen
        name="perfil"
        options={{ title: t("tab.you"), tabBarIcon: tabIcon("person"), tabBarBadge: news > 0 ? news : undefined }}
      />
    </Tabs>
  );
}
