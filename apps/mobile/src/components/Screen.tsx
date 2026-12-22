// Frame of an inner screen: header, one centered column that scrolls and, if given, a bar at the bottom.
import type { ReactNode, Ref } from "react";
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from "react-native";
import type { Loaded } from "../data/useLoad";
import { color, space } from "../theme/tokens";
import { BottomBar, COLUMN_MAX } from "./BottomBar";
import { ErrorState } from "./ErrorState";
import { Loading } from "./Loading";
import { ScreenHeader } from "./ScreenHeader";

type Props = {
  title: string;
  children: ReactNode;
  bottom?: ReactNode;
  onBack?: () => void;
  /** Wider column, for screens with a grid. */
  wide?: boolean;
  scrollRef?: Ref<ScrollViewInstance>;
  onContentSizeChange?: () => void;
};

export function Screen({ title, children, bottom, onBack, wide, scrollRef, onContentSizeChange }: Props) {
  return (
    <View style={styles.screen}>
      <ScreenHeader title={title} onBack={onBack} />
      <ScrollView
        ref={scrollRef}
        onContentSizeChange={onContentSizeChange}
        contentContainerStyle={[styles.body, wide && styles.wide]}
        keyboardShouldPersistTaps="handled"
        style={styles.scroll}
      >
        {children}
      </ScrollView>
      {bottom && <BottomBar>{bottom}</BottomBar>}
    </View>
  );
}

/** Shows the spinner or the error until the data is there, then the screen itself. */
export function Ready<T>({ loaded, children }: { loaded: Loaded<T>; children: (data: T) => ReactNode }) {
  if (loaded.data !== null) return <>{children(loaded.data)}</>;
  if (loaded.error) return <ErrorState error={loaded.error} onRetry={loaded.reload} />;
  return <Loading />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color["background-aguayo"] },
  scroll: { flex: 1 },
  body: { padding: space["page-margin"], gap: space.md, width: "100%", maxWidth: COLUMN_MAX, alignSelf: "center", paddingBottom: space.section },
  wide: { maxWidth: 1024 },
});
