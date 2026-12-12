// Top bar for wide screens (docs/diseno/pantalla-ancha.md): replaces the bottom tabs.
// Logo on the left, sections as pills in the middle, account on the right.
// Only sections that exist today are shown; more are added as their screens arrive.
import { router, usePathname } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useI18n } from "../i18n/LanguageProvider";
import { color, radius, space } from "../theme/tokens";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { TricolorStripe } from "./TricolorStripe";
import { Txt } from "./Txt";

const SECTIONS = [
  { href: "/", label: "tab.discover" },
  { href: "/catalogo", label: "tab.catalog" },
  { href: "/vender", label: "tab.sell" },
  { href: "/pedidos", label: "tab.orders" },
] as const;

export function TopBar() {
  const { t } = useI18n();
  const path = usePathname();
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <View style={styles.bar}>
      <TricolorStripe />
      <View style={styles.inner}>
        <Pressable onPress={() => router.navigate("/")} accessibilityRole="link" accessibilityLabel="Tuti">
          <Logo />
        </Pressable>
        <View style={styles.nav} accessibilityRole="tablist">
          {SECTIONS.map((s) => {
            const active = isActive(s.href);
            return (
              <Pressable
                key={s.href}
                onPress={() => router.navigate(s.href)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[styles.pill, active && styles.pillActive]}
              >
                <Txt variant="label-md" color={active ? color["on-primary"] : color["on-surface-variant"]}>
                  {t(s.label)}
                </Txt>
              </Pressable>
            );
          })}
        </View>
        <Pressable
          onPress={() => router.navigate("/ajustes")}
          accessibilityRole="link"
          accessibilityLabel={t("tab.settings")}
          style={styles.iconButton}
        >
          <Icon name="person" color={isActive("/ajustes") ? color.primary : color["on-surface-variant"]} filled={isActive("/ajustes")} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: color["surface-container-lowest"],
    borderBottomWidth: 1,
    borderBottomColor: color["outline-variant"],
  },
  inner: {
    width: "100%",
    maxWidth: 1280,
    alignSelf: "center",
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  nav: { flexDirection: "row", gap: space.xs },
  pill: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.full },
  pillActive: { backgroundColor: color.primary },
  iconButton: { padding: space.sm, borderRadius: radius.full },
});
