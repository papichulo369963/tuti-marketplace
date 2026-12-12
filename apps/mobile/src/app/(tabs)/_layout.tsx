// Bottom tabs. Descubrir opens first (see docs/producto/revision-pendiente.md, item 4).
import { Tabs } from "expo-router/js-tabs";
import { Icon, type IconName } from "../../components/Icon";
import { useI18n } from "../../i18n/LanguageProvider";
import { useWide } from "../../layout/useWide";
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
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t("tab.discover"), tabBarIcon: tabIcon("discover") }} />
      <Tabs.Screen name="pedidos" options={{ title: t("tab.orders"), tabBarIcon: tabIcon("orders") }} />
      <Tabs.Screen name="ajustes" options={{ title: t("tab.settings"), tabBarIcon: tabIcon("settings") }} />
    </Tabs>
  );
}
