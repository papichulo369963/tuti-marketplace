// Adds photos from the camera or the gallery. Each one is sent to the server right away, so
// publishing at the end is quick. `photos` holds the addresses the server gave.
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from "react-native";
import { api } from "../data/api";
import { useAction } from "../data/useAction";
import type { MessageKey } from "../i18n/es";
import { useI18n } from "../i18n/LanguageProvider";
import { color, radius, space } from "../theme/tokens";
import { ErrorLine } from "./ErrorLine";
import { Icon, type IconName } from "./Icon";
import { Txt } from "./Txt";

type Props = { photos: string[]; onChange: (photos: string[]) => void; max: number };

const OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 0.6, base64: true };

export function PhotoPicker({ photos, onChange, max }: Props) {
  const { t } = useI18n();
  const { busy, error, setError, run } = useAction();
  const [sending, setSending] = useState(0);
  const room = max - photos.length;

  const add = (from: "camera" | "gallery") =>
    run(async () => {
      if (from === "camera" && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
        setError(t("photos.denied"));
        return;
      }
      const picked = from === "camera"
        ? await ImagePicker.launchCameraAsync(OPTIONS)
        : await ImagePicker.launchImageLibraryAsync({ ...OPTIONS, allowsMultipleSelection: true, selectionLimit: room });
      if (picked.canceled) return;
      const chosen = picked.assets.slice(0, room);
      let all = photos;
      setSending(chosen.length);
      try {
        for (const asset of chosen) {
          // In the browser the address of the photo already holds its content.
          all = [...all, await api.uploadPhoto(asset.base64 ?? asset.uri)];
          onChange(all);
          setSending((n) => n - 1);
        }
      } finally {
        setSending(0);
      }
    });

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {photos.map((src) => (
          <View key={src} style={styles.photo}>
            <Image source={api.imageUrl(src)} style={styles.fill} contentFit="cover" />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("photos.remove")}
              onPress={() => onChange(photos.filter((p) => p !== src))}
              disabled={busy}
              style={styles.remove}
              hitSlop={8}
            >
              <Icon name="close" size={16} color={color["on-primary"]} />
            </Pressable>
          </View>
        ))}
        {Array.from({ length: sending }, (_, i) => (
          <View key={i} style={[styles.photo, styles.add]}><ActivityIndicator color={color.primary} /></View>
        ))}
        {room > 0 && !busy && (
          <>
            {/* On a computer, or a phone's browser, the gallery button also offers the camera. */}
            {Platform.OS !== "web" && <Add icon="photo_camera" label="photos.take" onPress={() => add("camera")} />}
            <Add icon="add_photo_alternate" label="photos.choose" onPress={() => add("gallery")} />
          </>
        )}
      </View>
      <ErrorLine>{error}</ErrorLine>
    </View>
  );
}

function Add({ icon, label, onPress }: { icon: IconName; label: MessageKey; onPress: () => void }) {
  const { t } = useI18n();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.photo, styles.add, pressed && styles.pressed]}>
      <Icon name={icon} size={28} color={color.primary} />
      <Txt variant="label-md" color={color.primary}>{t(label)}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  row: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  photo: { width: 96, height: 96, borderRadius: radius.md, overflow: "hidden" },
  fill: { width: "100%", height: "100%" },
  add: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: color.primary,
    backgroundColor: color["surface-container-lowest"],
  },
  pressed: { opacity: 0.85 },
  remove: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: radius.full,
    backgroundColor: color.scrim,
    alignItems: "center",
    justifyContent: "center",
  },
});
