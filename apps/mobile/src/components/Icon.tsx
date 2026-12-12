// Tuti icons: Google Material Symbols (outlined), the same family Julio's Stitch screens use.
// Outline is the default; `filled` marks the active state (for example the current tab).
// Color comes from the caller, so one icon serves every state.
import Svg, { Path } from "react-native-svg";
import { materialIcons, type MaterialIconName } from "../theme/materialIcons";

// Short names used across the app, mapped to Material Symbols names.
const ALIASES = {
  discover: "style",
  orders: "receipt_long",
  settings: "settings",
  back: "arrow_back",
  shield: "verified_user",
  pin: "location_on",
  star: "star",
  check: "check",
} as const satisfies Record<string, MaterialIconName>;

export type IconName = keyof typeof ALIASES | MaterialIconName;

type Props = { name: IconName; size?: number; color: string; filled?: boolean };

export function Icon({ name, size = 24, color, filled = false }: Props) {
  const material = (name in ALIASES ? ALIASES[name as keyof typeof ALIASES] : name) as MaterialIconName;
  const icon = materialIcons[material];
  return (
    <Svg width={size} height={size} viewBox="0 -960 960 960" accessible={false}>
      <Path d={filled ? icon.fill : icon.outline} fill={color} />
    </Svg>
  );
}
