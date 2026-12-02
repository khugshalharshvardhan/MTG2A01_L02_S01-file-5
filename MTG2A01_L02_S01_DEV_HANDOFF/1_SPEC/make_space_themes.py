"""The space game's backgrounds (user, 2026-12-02): the menu keeps the playful violet sky; each counting game gets
its own sky and ground colours. The planet in the top-left corner is taken out of the picture and drawn by the
engine as its own animated element (a different planet per game: Mars, Jupiter, Saturn).
    python make_space_themes.py  ->  art_keyed/sc_space_{menu,l2,l5,l10}.svg"""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(HERE, "art_keyed")
src = open(os.path.join(K, "sc_space_playful.svg"), encoding="utf-8").read()
src = re.sub(r'<g transform="translate\(103 108\) rotate\(-24\)">.*?</g>\s*</g>', "", src, count=1, flags=re.S)   # the corner planet
assert "translate(103 108)" not in src
#          sky top / mid / low,     haze,     land hi / lo,       back hill, rim,      ridge,    craters, crater rim, shade,   dots,     specks,   moon hi / lo / spots
KEYS = ["#34357d", "#6262b4", "#a58ad2", "#c2bbff", "#d7c7f4", "#b3a0dd", "#a999d9", "#e3d9fa", "#c1afe7", "#a895d5", "#e6d9fa", "#8978bb", "#8e7bbd", "#ecddff", "#c2f3db", "#83bdca", "#7eb7b8"]
THEMES = {
    "menu": KEYS,
    # 2s · Mars: a deep blue night over a rusty red plain
    "l2":  ["#0f2c57", "#2b5a95", "#7fa9d8", "#a9c9ff", "#f2c2a6", "#d98f6b", "#c9805f", "#f7d9c6", "#e6a989", "#c47552", "#f5cdb5", "#9e5a3e", "#a4613f", "#dcecff", "#e8e3ff", "#a8a0dc", "#8f86c9"],
    # 5s · Jupiter: a plum-and-rose sky over cream-and-sand dunes
    "l5":  ["#3e1550", "#7d3577", "#d98aa8", "#ffc2dd", "#f9e3c4", "#e8bf91", "#dcae80", "#fff1dc", "#efcfa7", "#cf9f70", "#fbe5c9", "#a87a50", "#b48558", "#ffe3f2", "#c9f0ff", "#86c0d9", "#6ea9c4"],
    # 10s · Saturn: a deep teal sky over pale gold rings of hills
    "l10": ["#0d3a3c", "#1f6f6a", "#7fc6ad", "#b8f5dd", "#f3e9b8", "#d8c47c", "#cbb66e", "#fbf4d3", "#e6d79a", "#bea95f", "#f7efc4", "#93823f", "#9c8b47", "#e6fff4", "#ffd9c2", "#e3a07e", "#c98463"],
}
for name, cols in THEMES.items():
    s = src
    for a, b in zip(KEYS, cols):
        s = s.replace(a, b)
    open(os.path.join(K, f"sc_space_{name}.svg"), "w", encoding="utf-8", newline="\n").write(s)
    print("sc_space_%s.svg" % name)
