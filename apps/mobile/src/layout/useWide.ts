// True when the window is wide enough for the computer layout (docs/diseno/pantalla-ancha.md).
import { useWindowDimensions } from "react-native";

export const WIDE_MIN = 900;

export function useWide(): boolean {
  return useWindowDimensions().width >= WIDE_MIN;
}
