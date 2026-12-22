// Row of small photos already on the server (claims, for example). Tap one to see it whole.
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { api } from "../data/api";
import { color, radius, space } from "../theme/tokens";

export function Photos({ images }: { images: string[] }) {
  const [open, setOpen] = useState<string | null>(null);
  if (images.length === 0) return null;
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {images.map((src) => (
          <Pressable key={src} accessibilityRole="imagebutton" onPress={() => setOpen(open === src ? null : src)}>
            <Image source={api.imageUrl(src)} style={[styles.thumb, open === src && styles.active]} contentFit="cover" />
          </Pressable>
        ))}
      </View>
      {open && <Image source={api.imageUrl(open)} style={styles.big} contentFit="contain" />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  row: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  thumb: { width: 72, height: 72, borderRadius: radius.default, borderWidth: 2, borderColor: color["outline-variant"] },
  active: { borderColor: color.primary },
  big: { width: "100%", aspectRatio: 1, borderRadius: radius.md, backgroundColor: color["surface-container"] },
});
