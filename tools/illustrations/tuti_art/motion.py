"""Animation presets. Rules (docs/diseno): only transform and opacity, never scale(0),
ease-out curves from tokens, and a gentler version under reduced motion."""
import json
from .palette import TOKENS

_m = json.loads(TOKENS.read_text(encoding="utf-8"))["motion"]
EASE_OUT = _m["surface-enter"]["easing"]

# Each preset: keyframes, duration, easing, transform-origin is set per use.
PRESETS = {
    "wave": ("0%,44%,100%{transform:rotate(0deg)}11%,33%{transform:rotate(-9deg)}22%{transform:rotate(5deg)}", "2.4s", EASE_OUT),
    "blink": ("0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(0.1)}", "4.8s", "ease-out"),
    "lock-close": ("0%,25%{transform:translateY(-12px)}40%,90%{transform:translateY(0)}100%{transform:translateY(-12px)}", "3.2s", EASE_OUT),
    "pop-in": ("0%,42%{transform:scale(0.9);opacity:0}52%,88%{transform:scale(1);opacity:1}100%{transform:scale(0.9);opacity:0}", "3.2s", EASE_OUT),
    "float": ("0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}", "3.6s", "ease-in-out"),
}
# Under reduced motion: movement stops; pop-in keeps only its fade.
REDUCED = {"pop-in": "0%,42%{opacity:0}52%,88%{opacity:1}100%{opacity:0}"}


def css(uses):
    """uses: list of (class_name, preset, origin). Returns the CSS for one drawing."""
    rules, keyframes, reduced = [], {}, []
    for cls, preset, origin in uses:
        frames, dur, ease = PRESETS[preset]
        keyframes[preset] = frames
        rules.append(f".{cls}{{transform-origin:{origin};animation:{preset} {dur} {ease} infinite}}")
        if preset in REDUCED:
            keyframes[preset + "-reduced"] = REDUCED[preset]
            reduced.append(f".{cls}{{animation:{preset}-reduced {dur} ease-out infinite}}")
        else:
            reduced.append(f".{cls}{{animation:none}}")
    kf = "".join(f"@keyframes {k}{{{v}}}" for k, v in keyframes.items())
    return "".join(rules) + kf + "@media (prefers-reduced-motion: reduce){" + "".join(reduced) + "}"
