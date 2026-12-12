// Labeled text input with an optional error line.
import { useState } from "react";
import { Platform, StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { textStyle } from "../theme/fonts";
import { color, radius, space } from "../theme/tokens";
import { Txt } from "./Txt";

type Props = TextInputProps & { label: string; error?: string | null };

// On the web the browser draws its own square focus outline; inputs draw the kit's ring instead.
export const noWebOutline = Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null;

export function Field({ label, error, style, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrap}>
      <Txt variant="label-lg" color={color["on-surface-variant"]}>{label}</Txt>
      <TextInput
        {...rest}
        accessibilityLabel={label}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        placeholderTextColor={color.outline}
        style={[styles.input, textStyle("body-lg"), error ? styles.inputError : null, focused && styles.inputFocused, noWebOutline, style]}
      />
      {error ? <Txt variant="label-md" color={color.error}>{error}</Txt> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  input: {
    minHeight: 52,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color["outline-variant"],
    backgroundColor: color["surface-container-lowest"],
    color: color["on-surface"],
  },
  inputError: { borderColor: color.error },
  // Keyboard focus: 2 px primary ring on the field's own rounded border (padding shrinks by 1 so text stays put).
  inputFocused: { borderWidth: 2, borderColor: color.primary, paddingHorizontal: space.md - 1 },
});
