"""Animation presets for illustrations.

Tuti feels fast: every animation is a short, punchy hit that plays ONCE when the
drawing appears and then holds its final frame (no slow endless loops).
Rules (docs/diseno/revision-animaciones.md): only transform and opacity, never
scale(0), no ease-in, each step at most 300 ms, a whole sequence at most 700 ms,
and under reduced motion nothing moves: the drawing just fades in."""
import json
from .palette import TOKENS

_m = json.loads(TOKENS.read_text(encoding="utf-8"))["motion"]
SNAP = _m["snap"]["easing"]

# name: (keyframes, duration in ms). All use the SNAP curve and play once.
PRESETS = {
    # Pops up from slightly small and low, overshoots a little, settles.
    "snap-in": ("0%{transform:translateY(14px) scale(0.92);opacity:0}60%{transform:translateY(-2px) scale(1.03);opacity:1}100%{transform:none;opacity:1}", 280),
    # Padlock shackle slams shut with a tiny rebound.
    "lock-snap": ("0%{transform:translateY(-14px)}70%{transform:translateY(2px)}100%{transform:none}", 180),
    # Seal stamped on: comes in big, hits, settles.
    "stamp": ("0%{transform:scale(1.35);opacity:0}55%{transform:scale(0.94);opacity:1}100%{transform:none;opacity:1}", 220),
    # Two quick waves, then the arm stays up.
    "wave": ("0%{transform:rotate(0)}25%{transform:rotate(-16deg)}50%{transform:rotate(6deg)}75%{transform:rotate(-10deg)}100%{transform:rotate(0)}", 480),
    # Object jumps into the hands and lands.
    "hop": ("0%{transform:translateY(-18px);opacity:0}50%{transform:translateY(3px);opacity:1}100%{transform:none;opacity:1}", 260),
    # Shadows and other quiet pieces just appear with the object they belong to.
    "fade-in": ("0%{opacity:0}100%{opacity:1}", 200),
    # Small spark or dot bursts in.
    "burst": ("0%{transform:scale(0.4) rotate(-45deg);opacity:0}70%{transform:scale(1.2) rotate(0);opacity:1}100%{transform:none;opacity:1}", 200),
}


def css(uses):
    """uses: list of (class_name, preset, transform_origin, delay_ms).
    Returns the CSS for one drawing, including the reduced-motion version."""
    rules, frames, reduced = [], {}, []
    for cls, preset, origin, delay in uses:
        kf, dur = PRESETS[preset]
        frames[preset] = kf
        rules.append(f".{cls}{{transform-origin:{origin};animation:{preset} {dur}ms {SNAP} {delay}ms 1 both}}")
        reduced.append(f".{cls}{{animation:tuti-fade 150ms ease-out 1 both}}")
    kf = "".join(f"@keyframes {k}{{{v}}}" for k, v in frames.items())
    kf += "@keyframes tuti-fade{from{opacity:0}to{opacity:1}}"
    return "".join(rules) + kf + "@media (prefers-reduced-motion: reduce){" + "".join(reduced) + "}"


def total_ms(uses):
    return max(delay + PRESETS[p][1] for _, p, _, delay in uses)
