"""Checks the landing page follows the repo rules before it is published."""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build  # noqa: E402

SRC = build.SRC
FORBIDDEN = ["cripto", "crypto", "blockchain", "solana", "usdc", "token", "gas", "transacción",
             "transaction", "escrow", "mvp", "prototipo", "prototype", "demo", "100%"]


def visible_text() -> str:
    html = (SRC / "index.html").read_text(encoding="utf-8")
    html = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", html, flags=re.S)
    english = (SRC / "i18n.js").read_text(encoding="utf-8")
    return (re.sub(r"<[^>]+>", " ", html) + " " + english).lower()


def test_build_copies_every_illustration():
    dist = build.build()
    for rel in build.USED:
        assert (dist / "assets" / rel).exists(), rel
    for name in build.LOGO_USED:
        assert (dist / "assets" / "logo" / name).exists(), name
    for name in build.MOTIFS_USED:
        assert (dist / "assets" / "motifs" / name).exists(), name
    for name in build.ART_USED:
        assert (dist / "assets" / "art" / name).exists(), name
    assert "--color-primary:" in (dist / "tokens.css").read_text(encoding="utf-8")


def test_no_forbidden_words_for_users():
    text = visible_text()
    found = [w for w in FORBIDDEN if re.search(rf"(?<![\w-]){re.escape(w)}(?![\w-])", text)]
    assert not found, f"words users must never see: {found}"


def test_every_text_has_english():
    keys = set(re.findall(r'data-i18n="([^"]+)"', (SRC / "index.html").read_text(encoding="utf-8")))
    english = set(re.findall(r'^\s*"([^"]+)":', (SRC / "i18n.js").read_text(encoding="utf-8"), flags=re.M))
    assert keys - english == set(), f"missing English: {sorted(keys - english)}"


def test_styles_use_tokens_not_hand_written_colors():
    css = (SRC / "styles.css").read_text(encoding="utf-8")
    assert not re.findall(r"#[0-9a-fA-F]{3,6}\b", css)


def test_no_em_dashes():
    assert "—" not in visible_text()
