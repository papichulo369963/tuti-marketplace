"""Turns a woven grid (rows of color codes) into a small, crisp SVG.

Andean warp-faced weaving builds every figure from small rectangles, so stepped
edges are the authentic look, not a pixel effect. Each row is scanned for runs of the
same color, and each color becomes one <path>.
"""
from colors import palette


def grid_from(text: str) -> list:
    rows = [line.strip() for line in text.strip("\n").splitlines() if line.strip()]
    width = len(rows[0])
    for row in rows:
        if len(row) != width:
            raise ValueError(f"row width {len(row)} != {width}: {row}")
    return rows


def mirror(rows: list) -> list:
    """Completes a left half (with its centre column) into a symmetric figure."""
    return [row + row[-2::-1] for row in rows]


def tile(rows: list, times: int) -> list:
    return [row * times for row in rows]


def stack(*parts: list) -> list:
    out = []
    for part in parts:
        out.extend(part)
    return out


def to_svg(rows: list, title: str, cell: int = 4) -> str:
    colors = palette()
    height, width = len(rows), len(rows[0])
    paths = {}
    for y, row in enumerate(rows):
        x = 0
        while x < width:
            code = row[x]
            run = 1
            while x + run < width and row[x + run] == code:
                run += 1
            if code != ".":
                if code not in colors:
                    raise ValueError(f"unknown color code {code!r}")
                paths.setdefault(code, []).append(f"M{x} {y}h{run}v1h-{run}z")
            x += run
    body = "".join(
        f'<path fill="{colors[code]}" d="{"".join(parts)}"/>' for code, parts in sorted(paths.items())
    )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'width="{width * cell}" height="{height * cell}" shape-rendering="crispEdges" '
        f'role="img" aria-label="{title}">{body}</svg>\n'
    )
