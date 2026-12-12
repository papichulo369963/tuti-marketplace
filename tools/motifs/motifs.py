"""Bolivian motifs, drawn as woven grids. Every motif names the real reference it comes from.

References (read 2026-12-12):
- Tarabuco textiles, motif list: https://ceci.org/en/volunteer-blog/motifs-of-tarabucan-textiles-and-what-they-signify
  (ch'aska "diamond with rays" = Venus; mayu k'inku = zigzag river; t'ikita = little flower;
  fauna includes llama and condor; designs in strips, arranged symmetrically).
- Aguayos of Kalamarka: plain monochrome "pampas" alternating with patterned "saltas":
  https://bolivianexpress.org/magazine-sub-item/720
- Candelaria: "an octagon with a stem is called t'itika" (same ceci.org page).
"""
from weave import grid_from

# Ch'aska: diamond with rays (the morning star, Venus). Tarabuco.
CHASKA = grid_from("""
......Y......
......Y......
..Y..RRR..Y..
...YRRRRRY...
....RRYRR....
...RRYYYRR...
YYRRYYWYYRRYY
...RRYYYRR...
....RRYRR....
...YRRRRRY...
..Y..RRR..Y..
......Y......
......Y......
""")

# T'ikita / t'itika: little flower, an octagon with a stem. Tarabuco and Candelaria.
TIKITA = grid_from("""
....RRR....
..RRRRRRR..
.RRRYYYRRR.
.RRYYKYYRR.
RRRYKKKYRRR
.RRYYKYYRR.
.RRRYYYRRR.
..RRRRRRR..
....RRR....
.....G.....
...G.G.....
....GG..G..
.....G.GG..
.....GG....
.....G.....
""")

# Llama, from the fauna woven in Tarabuco textiles, with a tricolor collar.
LLAMA = grid_from("""
.........K.K..
.........K.K..
.........KKK..
........KKKKK.
........KWKKKK
........KKKKKK
.........KKK..
.........KKK..
.........RYG..
.........KKK..
.........KKK..
K........KKK..
KKKKKKKKKKKK..
.KKKKKKKKKKK..
.KKKKKKKKKKK..
..KKKKKKKKK...
..K.K....K.K..
..K.K....K.K..
..K.K....K.K..
.KK.KK..KK.KK.
""")


# Mayu k'inku: the zigzag river. One period; it repeats sideways as a divider.
MAYU_KINKU = grid_from("""
G......G
GG....GG
.GG..GG.
..GGGG..
...GG...
""")

# Aguayo strip: plain pampas (red, yellow, green) around one salta with a small ch'aska.
# One period; it repeats sideways as a band for headers, footers and card tops.
FRANJA = grid_from("""
RRRRRRRR
RRRRRRRR
YYYYYYYY
WWWKWWWW
WWKYKWWW
WKYRYKWW
WWKYKWWW
WWWKWWWW
YYYYYYYY
GGGGGGGG
GGGGGGGG
""")

# name -> (grid, title, repeats sideways)
ALL = {
    "chaska": (CHASKA, "Ch'aska, estrella", False),
    "tikita": (TIKITA, "T'ikita, flor", False),
    "llama": (LLAMA, "Llama", False),
    "mayu-kinku": (MAYU_KINKU, "Mayu k'inku, río", True),
    "franja-aguayo": (FRANJA, "Franja de aguayo", True),
}
