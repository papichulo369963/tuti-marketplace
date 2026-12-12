// Order status label with the color that matches it.
import type { Tone } from "../data/orderStatus";
import { color } from "../theme/tokens";
import { Pill } from "./Pill";

const TONES: Record<Tone, { bg: string; fg: string }> = {
  neutral: { bg: color["surface-container-high"], fg: color["on-surface"] },
  held: { bg: color["secondary-container"], fg: color["on-secondary-container"] },
  done: { bg: color.tertiary, fg: color["on-tertiary"] },
  alert: { bg: color["error-container"], fg: color["on-error-container"] },
};

export function StatusPill({ label, tone }: { label: string; tone: Tone }) {
  const { bg, fg } = TONES[tone];
  return <Pill label={label} background={bg} foreground={fg} icon={tone === "held" ? "shield" : undefined} />;
}
