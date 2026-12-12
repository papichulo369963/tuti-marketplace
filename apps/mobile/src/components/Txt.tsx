// Text that always uses a Tuti type style (from tokens.json) and a token color.
import { Text, type TextProps } from "react-native";
import { textStyle, type TypeName } from "../theme/fonts";
import { color as palette } from "../theme/tokens";

type Props = TextProps & { variant?: TypeName; color?: string };

export function Txt({ variant = "body-md", color = palette["on-surface"], style, ...rest }: Props) {
  return <Text {...rest} style={[textStyle(variant), { color }, style]} />;
}
