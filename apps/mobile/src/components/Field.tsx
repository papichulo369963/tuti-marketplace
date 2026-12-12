// Labeled text input with an optional error line.
import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { textStyle } from "../theme/fonts";
import { color, radius, space } from "../theme/tokens";
import { Txt } from "./Txt";

type Props = TextInputProps & { label: string; error?: string | null };

export function Field({ label, error, style, ...rest }: Props) {
  return (
    <View style={styles.wrap}>
      <Txt variant="label-lg" color={color["on-surface-variant"]}>{label}</Txt>
      <TextInput
        {...rest}
        accessibilityLabel={label}
        placeholderTextColor={color.outline}
        style={[styles.input, textStyle("body-lg"), error ? styles.inputError : null, style]}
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
});
