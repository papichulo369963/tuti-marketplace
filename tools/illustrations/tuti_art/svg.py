"""Tiny SVG helpers: every shape goes through here so output stays uniform."""
from xml.sax.saxutils import escape


def attrs(**kw) -> str:
    out = []
    for k, v in kw.items():
        if v is None:
            continue
        out.append(f'{k.rstrip("_").replace("_", "-")}="{v}"')
    return " ".join(out)


def path(d, fill="none", **kw):
    return f'<path {attrs(d=d, fill=fill, **kw)}/>'


def rect(x, y, w, h, fill, rx=0, **kw):
    return f'<rect {attrs(x=x, y=y, width=w, height=h, rx=rx, fill=fill, **kw)}/>'


def ellipse(cx, cy, rx, ry, fill, **kw):
    return f'<ellipse {attrs(cx=cx, cy=cy, rx=rx, ry=ry, fill=fill, **kw)}/>'


def circle(cx, cy, r, fill, **kw):
    return f'<circle {attrs(cx=cx, cy=cy, r=r, fill=fill, **kw)}/>'


def group(*children, **kw):
    a = attrs(**kw)
    return f'<g{" " + a if a else ""}>' + "".join(children) + "</g>"


def document(view_box, width, height, title, desc, body, css=""):
    style = f"<style>{css}</style>" if css else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view_box}" width="{width}" height="{height}" '
        f'role="img" aria-labelledby="t d"><title id="t">{escape(title)}</title>'
        f'<desc id="d">{escape(desc)}</desc>{style}{body}</svg>\n'
    )
