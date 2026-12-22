// Top bar for wide screens (docs/diseno/pantalla-ancha.md): replaces the bottom tabs.
// Logo on the left, sections as pills in the middle, account on the right.
import { router, usePathname } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import type { MessageKey } from "../i18n/es";
import { useI18n } from "../i18n/LanguageProvider";
import { useSession } from "../session/SessionProvider";
import { color, radius, space } from "../theme/tokens";
import { Badge } from "./Badge";
import { Icon, type IconName } from "./Icon";
import { Logo } from "./Logo";
import { TricolorStripe } from "./TricolorStripe";
import { Txt } from "./Txt";

const SECTIONS = [
  { href: "/", label: "tab.discover" },
  { href: "/buscar", label: "tab.search" },
  { href: "/vender", label: "tab.sell" },
  { href: "/pedidos", label: "tab.orders" },
] as const;

export function TopBar() {
  const { t } = useI18n();
  const path = usePathname();
  const { me, unread } = useSession();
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
        <View style={styles.nav}>
          {me && <BarIcon icon="chat_bubble" href="/chats" label="chats.title" count={unread.chats} active={isActive("/chat")} />}
          {me && <BarIcon icon="notifications" href="/avisos" label="notices.title" count={unread.notices} active={isActive("/avisos")} />}
          <BarIcon icon="person" href="/perfil" label="tab.you" count={0} active={isActive("/perfil")} />
        </View>
      </View>
    </View>
  );
}

type BarIconProps = { icon: IconName; href: "/chats" | "/avisos" | "/perfil"; label: MessageKey; count: number; active: boolean };

function BarIcon({ icon, href, label, count, active }: BarIconProps) {
  const { t } = useI18n();
  return (
    <Pressable onPress={() => router.navigate(href)} accessibilityRole="link" accessibilityLabel={t(label)} style={styles.iconButton}>
      <Icon name={icon} color={active ? color.primary : color["on-surface-variant"]} filled={active} />
      <Badge count={count} />
    </Pressable>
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
