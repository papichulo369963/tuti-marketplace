// Small line icons drawn in SVG so they match the Tuti style and weigh almost nothing.
import Svg, { Circle, Path, Rect } from "react-native-svg";

export type IconName = "discover" | "orders" | "settings" | "back" | "shield" | "pin" | "star" | "check";

type Props = { name: IconName; size?: number; color: string; strokeWidth?: number };

export function Icon({ name, size = 24, color, strokeWidth = 2 }: Props) {
  const common = { stroke: color, strokeWidth, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "discover" && (
        <>
          <Rect x={6} y={3} width={12} height={18} rx={3} {...common} />
          <Path d="M10 9.5v5l4-2.5z" {...common} />
        </>
      )}
      {name === "orders" && (
        <>
          <Path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" {...common} />
          <Path d="M9 8h6M9 12h6M9 16h3" {...common} />
        </>
      )}
      {name === "settings" && (
        <>
          <Path d="M4 7h16M4 17h16" {...common} />
          <Circle cx={9} cy={7} r={2.2} {...common} fill={color} />
          <Circle cx={15} cy={17} r={2.2} {...common} fill={color} />
        </>
      )}
      {name === "back" && <Path d="M15 5l-7 7 7 7" {...common} />}
      {name === "shield" && (
        <>
          <Path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" {...common} />
          <Path d="M9 12l2 2 4-4" {...common} />
        </>
      )}
      {name === "pin" && (
        <>
          <Path d="M12 21s-6-5.5-6-11a6 6 0 0112 0c0 5.5-6 11-6 11z" {...common} />
          <Circle cx={12} cy={10} r={2} {...common} />
        </>
      )}
      {name === "star" && <Path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" {...common} fill={color} />}
      {name === "check" && <Path d="M5 12.5l4.5 4.5L19 7.5" {...common} />}
    </Svg>
  );
}
