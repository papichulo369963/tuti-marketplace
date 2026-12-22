// Frame of a main section (bottom tab): title and one centered column that scrolls.
import type { ReactNode } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useWide } from "../layout/useWide";
import { color, space } from "../theme/tokens";
import { COLUMN_MAX } from "./BottomBar";
import { TricolorStripe } from "./TricolorStripe";
import { Txt } from "./Txt";

export function TabPage({ title, children, grid }: { title: string; children: ReactNode; grid?: boolean }) {
  const wide = useWide();
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {!wide && <TricolorStripe />}
      <ScrollView contentContainerStyle={[styles.body, wide && { maxWidth: grid ? 1024 : 768 }]} keyboardShouldPersistTaps="handled">
        <Txt variant="headline-md">{title}</Txt>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color["background-aguayo"] },
  body: { padding: space["page-margin"], gap: space.sm, width: "100%", maxWidth: COLUMN_MAX, alignSelf: "center", paddingBottom: space.section },
});
