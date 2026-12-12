// Design tokens come from packages/ui/tokens.json (single source of truth).
// Never write a color, size or duration inside a screen: use these.
import raw from "../../../../packages/ui/tokens.json";

type FontRole = "display" | "body" | "mono";
type TypeStyle = { font: FontRole; size: number; weight: number; lineHeight: number; letterSpacing: number };

export const color = raw.color;
export const space = raw.space;
export const radius = raw.radius;
export const motion = raw.motion;
export const typeScale = raw.type as Record<keyof typeof raw.type, TypeStyle>;
