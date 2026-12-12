// Loads the three Tuti fonts and maps each type style to a font file.
import { useFonts } from "expo-font";
import { InstrumentSans_400Regular, InstrumentSans_600SemiBold } from "@expo-google-fonts/instrument-sans";
import { SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk";
import { SpaceMono_400Regular } from "@expo-google-fonts/space-mono";
import type { TextStyle } from "react-native";
import { typeScale } from "./tokens";

export function useTutiFonts(): boolean {
  const [loaded] = useFonts({
    InstrumentSans_400Regular,
    InstrumentSans_600SemiBold,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    SpaceMono_400Regular,
  });
  return loaded;
}

function fontFamily(font: string, weight: number): string {
  if (font === "display") return weight >= 700 ? "SpaceGrotesk_700Bold" : "SpaceGrotesk_600SemiBold";
  if (font === "mono") return "SpaceMono_400Regular";
  return weight >= 600 ? "InstrumentSans_600SemiBold" : "InstrumentSans_400Regular";
}

export type TypeName = keyof typeof typeScale;

export function textStyle(name: TypeName): TextStyle {
  const t = typeScale[name];
  return {
    fontFamily: fontFamily(t.font, t.weight),
    fontSize: t.size,
    lineHeight: t.lineHeight,
    letterSpacing: t.letterSpacing,
  };
}
