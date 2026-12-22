// Heart that saves a product to look at later (screen Guardados).
import { useEffect, useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { api } from "../data/api";
import type { Product } from "../data/types";
import { useI18n } from "../i18n/LanguageProvider";
import { useNeedAccount } from "../session/useNeedAccount";
import { color, radius } from "../theme/tokens";
import { Icon } from "./Icon";

export function SaveButton({ product }: { product: Product }) {
  const { t } = useI18n();
  const needAccount = useNeedAccount();
  const [saved, setSaved] = useState(product.saved);
  useEffect(() => setSaved(product.saved), [product.id, product.saved]);

  const toggle = () =>
    needAccount(() => {
      setSaved(!saved); // shown at once; the server's answer corrects it
      api.toggleSaved(product.id).then(setSaved).catch(() => setSaved(saved));
    });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(saved ? "saved.remove" : "saved.add")}
      accessibilityState={{ selected: saved }}
      onPress={toggle}
      style={styles.button}
    >
      <Icon name="favorite" filled={saved} color={saved ? color.primary : color["on-surface-variant"]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    backgroundColor: color["surface-container-lowest"],
  },
});
