# /// script
# dependencies = ["fonttools[woff]>=4.50", "uharfbuzz>=0.39"]
# ///
"""The READMEs' art, as animated SVG (docs/readme/): the title banner with the Darksign burning, the closing
"This is your fate." / "Este é o seu destino.", an area banner, the stack strip, a divider and two pixel icons
(flame, Darksign). English files end in -en (README.md), Portuguese ones don't (README.ptbr.md).
Text is set in the site's own fonts (Cormorant Garamond, Manrope, from node_modules) and turned into paths,
so it looks the same in any Markdown viewer. Colours: the site's ember-ash palette and its fire ramp.
usage: uv run tools/readme_art.py"""
import io
import math
import random
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "readme"
FONTS = ROOT / "node_modules" / "@fontsource-variable"

BG, FG, MUTED, SUBTLE, ACCENT = "#120e0f", "#eee6d4", "#b3a892", "#6f655a", "#e8943a"
FIRE = ["#1a0d08", "#6e1708", "#b8320f", "#f0601a", "#ff9a2e", "#ffd36b", "#fff3c4"]  # char → white-hot
FATE = [(0, "#7d1608"), (0.18, "#c92b10"), (0.36, "#ff4f17"), (0.54, "#ff8a24"), (0.74, "#ffc35a"), (0.94, "#ffe9b8")]


def num(v: float) -> str:
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


class Face:
    """a font at one weight: shapes text with HarfBuzz and returns it as an SVG path"""

    def __init__(self, file: str, wght: int):
        tt = TTFont(FONTS / file)
        tt.flavor = None
        buf = io.BytesIO()
        tt.save(buf)
        self.face = hb.Face(buf.getvalue())
        self.font = hb.Font(self.face)
        self.font.set_variations({"wght": wght})
        self.upem = self.face.upem

    def run(self, text: str, size: float, tracking: float = 0.0):
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.font, buf, {"kern": True, "liga": True})
        k = size / self.upem
        glyphs = list(zip(buf.glyph_infos, buf.glyph_positions))
        width = sum(p.x_advance for _, p in glyphs) * k + tracking * size * max(0, len(glyphs) - 1)
        return glyphs, k, width

    def width(self, text: str, size: float, tracking: float = 0.0) -> float:
        return self.run(text, size, tracking)[2]

    def path(self, text: str, size: float, x: float, y: float, tracking: float = 0.0, anchor: str = "start"):
        glyphs, k, width = self.run(text, size, tracking)
        if anchor == "middle":
            x -= width / 2
        elif anchor == "end":
            x -= width
        pen = SVGPathPen(None, ntos=num)
        cx = x
        for info, pos in glyphs:
            t = TransformPen(pen, (k, 0, 0, -k, cx + pos.x_offset * k, y - pos.y_offset * k))
            self.font.draw_glyph_with_pen(info.codepoint, t)
            cx += pos.x_advance * k + tracking * size
        return pen.getCommands(), width


# the words that change with the README's language (README.md is English, README.ptbr.md Portuguese)
WORDS = {
    "en": {
        "eyebrow": "DARK SOULS · A PIXEL ART CHRONICLE",
        "tagline": "From the Northern Asylum to the Kiln of the First Flame, land by land.",
        "banner": "The Journey of the Chosen Undead: the Darksign ablaze beside the title",
        "fate": "This is your fate.",
        "fate_small": "ESTE É O SEU DESTINO.",
        "area": ("Behind the Scenes", "for whoever works on the code"),
        "static": "100% static",
        "stack": "Astro 7, React, Tailwind 4, GSAP, Lenis, PT and EN, 100% static",
    },
    "pt": {
        "eyebrow": "DARK SOULS · UMA CRÔNICA EM PIXEL ART",
        "tagline": "Do Asilo do Norte à Fornalha da Primeira Chama, terra por terra.",
        "banner": "The Journey of the Chosen Undead: a Marca Sombria em chamas ao lado do título",
        "fate": "Este é o seu destino.",
        "fate_small": "THIS IS YOUR FATE.",
        "area": ("Bastidores", "para quem vai mexer no código"),
        "static": "100% estático",
        "stack": "Astro 7, React, Tailwind 4, GSAP, Lenis, PT e EN, 100% estático",
    },
}

SERIF = Face("cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2", 500)
ITALIC = Face("cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2", 500)
SANS = Face("manrope/files/manrope-latin-wght-normal.woff2", 600)
SANS_R = Face("manrope/files/manrope-latin-wght-normal.woff2", 400)


def stops(pairs, opacity=None) -> str:
    out = []
    for i, (o, c) in enumerate(pairs):
        op = "" if opacity is None else f' stop-opacity="{opacity[i]}"'
        out.append(f'<stop offset="{o}" stop-color="{c}"{op}/>')
    return "".join(out)


def embers(rng: random.Random, n: int, box: tuple, rise: tuple, size=(3, 5), dur=(4.5, 9.0), weight=None) -> str:
    """pixel embers that rise, drift and cool (SMIL, so they move in any browser that shows the SVG)"""
    x0, y0, x1, y1 = box
    out = []
    for _ in range(n):
        x = rng.uniform(x0, x1) if weight is None else weight(rng)
        y = rng.uniform(y0, y1)
        s = rng.choice(range(size[0], size[1] + 1))
        d = rng.uniform(*dur)
        b = -rng.uniform(0, d)
        h = rng.uniform(*rise)
        sway = rng.uniform(-18, 18)
        col = rng.choice(FIRE[3:])
        out.append(
            f'<rect x="{num(x)}" y="{num(y)}" width="{s}" height="{s}" fill="{col}">'
            f'<animate attributeName="y" values="{num(y)};{num(y - h)}" dur="{d:.2f}s" begin="{b:.2f}s" repeatCount="indefinite"/>'
            f'<animate attributeName="x" values="{num(x)};{num(x + sway)};{num(x - sway / 2)}" dur="{d:.2f}s" begin="{b:.2f}s" repeatCount="indefinite"/>'
            f'<animate attributeName="opacity" values="0;1;0.85;0" keyTimes="0;0.12;0.6;1" dur="{d:.2f}s" begin="{b:.2f}s" repeatCount="indefinite"/>'
            f'<animate attributeName="fill" values="{FIRE[6]};{FIRE[4]};{col};{FIRE[1]}" dur="{d:.2f}s" begin="{b:.2f}s" repeatCount="indefinite"/>'
            "</rect>"
        )
    return "".join(out)


def burning_defs(gid: str, y_top: float, y_bottom: float, heat: float, fid: str) -> str:
    """the burning-words fill of the site's last sentence: a fire gradient that rises, heat haze and a glow"""
    h = y_bottom - y_top
    return (
        f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="0" y1="{num(y_bottom + h * 0.35)}" x2="0" y2="{num(y_top - h * 0.35)}" spreadMethod="reflect">'
        f"{stops(FATE)}"
        f'<animateTransform attributeName="gradientTransform" type="translate" values="0 0;0 {num(-h * 0.5)};0 0" dur="3.2s" repeatCount="indefinite"/>'
        "</linearGradient>"
        f'<filter id="{fid}" x="-10%" y="-40%" width="120%" height="180%">'
        '<feTurbulence type="fractalNoise" baseFrequency="0.012 0.06" numOctaves="2" seed="3" result="n">'
        '<animate attributeName="baseFrequency" dur="6s" values="0.012 0.06;0.016 0.09;0.012 0.06" repeatCount="indefinite"/>'
        "</feTurbulence>"
        f'<feDisplacementMap in="SourceGraphic" in2="n" scale="{heat}" xChannelSelector="R" yChannelSelector="G" result="d"/>'
        '<feGaussianBlur in="d" stdDeviation="10" result="b"/>'
        '<feFlood flood-color="#ff6e1e" flood-opacity="0.55"/><feComposite in2="b" operator="in" result="g"/>'
        '<feMerge><feMergeNode in="g"/><feMergeNode in="d"/></feMerge>'
        "</filter>"
    )


def darksign(cx: float, cy: float, r: float, uid: str) -> tuple[str, str]:
    """the Darksign: a black hole ringed by fire that never settles. Returns (defs, body)."""
    rd = r * 1.62  # the fire disk
    hole = r * 0.72

    def f(v):
        return f"{max(0.0, min(1.0, v / rd)):.3f}"

    ring = [
        (f(hole - 6), "#000000", 0),
        (f(hole), "#2a0603", 1),
        (f(r - 16), FIRE[2], 1),
        (f(r - 7), FIRE[4], 1),
        (f(r), FIRE[6], 1),
        (f(r + 7), FIRE[5], 1),
        (f(r + 16), FIRE[3], 1),
        (f(r + 30), FIRE[2], 0.7),
        (f(r + 46), FIRE[1], 0.25),
        ("1", FIRE[0], 0),
    ]
    # tongues of fire all around, each licking out at its own pace
    rng = random.Random(11)
    reach = r * 0.62
    tongues = []
    for i in range(60):
        th = 360 * i / 60 + rng.uniform(-2.5, 2.5)
        ln = rng.uniform(r * 0.26, reach)
        w = rng.uniform(10, 18) * r / 112
        bend = rng.uniform(-0.28, 0.28) * ln
        d = (
            f"M{num(-w / 2)} 6C{num(-w / 2)} {num(-ln * 0.35)} {num(bend * 0.5)} {num(-ln * 0.72)} {num(bend)} {num(-ln)}"
            f"C{num(bend * 0.4)} {num(-ln * 0.66)} {num(w / 2)} {num(-ln * 0.35)} {num(w / 2)} 6Z"
        )
        dur = rng.uniform(0.7, 1.7)
        a, b, c = rng.uniform(0.7, 0.95), rng.uniform(1.05, 1.4), rng.uniform(0.55, 0.85)
        tongues.append(
            f'<g transform="translate({cx} {cy}) rotate({th:.1f}) translate(0 {num(-(r + 2))})"><path d="{d}" fill="url(#tongue{uid})">'
            f'<animateTransform attributeName="transform" type="scale" values="1 {a:.2f};1 {b:.2f};1 {c:.2f};1 {a:.2f}" dur="{dur:.2f}s" begin="{-rng.uniform(0, dur):.2f}s" repeatCount="indefinite"/>'
            "</path></g>"
        )
    defs = (
        f'<radialGradient id="ring{uid}" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{num(rd)}">'
        + "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in ring)
        + "</radialGradient>"
        f'<linearGradient id="tongue{uid}" gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2="{num(-reach)}">'
        f'{stops([(0, FIRE[6]), (0.14, FIRE[5]), (0.38, FIRE[4]), (0.66, FIRE[3]), (0.88, FIRE[2]), (1, FIRE[1])], [1, 1, 1, 0.95, 0.7, 0])}</linearGradient>'
        f'<radialGradient id="halo{uid}" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{num(r * 2.6)}">'
        f'{stops([(0, "#8a1d08"), (0.38, "#5a1206"), (1, "#120e0f")], [0.75, 0.35, 0])}</radialGradient>'
        f'<radialGradient id="pit{uid}" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{num(hole)}">'
        f'{stops([(0, "#000000"), (0.82, "#050202"), (1, "#3a0a04")])}</radialGradient>'
        # the flames: the ring torn by moving noise, twice, with different grain
        f'<filter id="flame{uid}" x="{num(cx - rd * 1.3)}" y="{num(cy - rd * 1.3)}" width="{num(rd * 2.6)}" height="{num(rd * 2.6)}" filterUnits="userSpaceOnUse">'
        '<feTurbulence type="fractalNoise" baseFrequency="0.016 0.022" numOctaves="3" seed="4" result="n">'
        '<animate attributeName="baseFrequency" dur="5s" values="0.016 0.022;0.021 0.03;0.017 0.019;0.016 0.022" repeatCount="indefinite"/>'
        "</feTurbulence>"
        f'<feDisplacementMap in="SourceGraphic" in2="n" scale="{num(r * 0.42)}" xChannelSelector="R" yChannelSelector="G"/>'
        "</filter>"
        f'<filter id="flicker{uid}" x="{num(cx - rd * 1.3)}" y="{num(cy - rd * 1.3)}" width="{num(rd * 2.6)}" height="{num(rd * 2.6)}" filterUnits="userSpaceOnUse">'
        '<feTurbulence type="turbulence" baseFrequency="0.035 0.05" numOctaves="2" seed="11" result="n">'
        '<animate attributeName="seed" dur="0.9s" values="11;12;13;14;15;16" calcMode="discrete" repeatCount="indefinite"/>'
        "</feTurbulence>"
        f'<feDisplacementMap in="SourceGraphic" in2="n" scale="{num(r * 0.3)}" xChannelSelector="G" yChannelSelector="R"/>'
        "</filter>"
        f'<filter id="soft{uid}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="{num(r * 0.16)}"/></filter>'
        f'<filter id="lip{uid}" x="-20%" y="-20%" width="140%" height="140%">'
        '<feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="8" result="n"/>'
        f'<feDisplacementMap in="SourceGraphic" in2="n" scale="{num(r * 0.12)}" xChannelSelector="R" yChannelSelector="G"/>'
        "</filter>"
    )
    body = (
        f'<circle cx="{cx}" cy="{cy}" r="{num(r * 2.6)}" fill="url(#halo{uid})"/>'
        f'<circle cx="{cx}" cy="{cy}" r="{num(r + 6)}" fill="none" stroke="#ff5a14" stroke-width="{num(r * 0.5)}" opacity="0.5" filter="url(#soft{uid})">'
        '<animate attributeName="opacity" dur="2.3s" values="0.42;0.62;0.38;0.55;0.42" repeatCount="indefinite"/></circle>'
        f'<g filter="url(#flame{uid})">{"".join(tongues)}</g>'
        f'<circle cx="{cx}" cy="{cy}" r="{num(rd)}" fill="url(#ring{uid})" filter="url(#flame{uid})"/>'
        f'<circle cx="{cx}" cy="{cy}" r="{num(rd)}" fill="url(#ring{uid})" filter="url(#flicker{uid})" opacity="0.55" style="mix-blend-mode:screen"/>'
        f'<circle cx="{cx}" cy="{cy}" r="{num(hole + 2)}" fill="url(#pit{uid})" filter="url(#lip{uid})"/>'
    )
    return defs, body


def svg(w: int, h: int, defs: str, body: str, label: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{label}">'
        f"<title>{label}</title><defs>{defs}</defs>{body}</svg>\n"
    )


def banner(lang: str) -> str:
    t = WORDS[lang]
    W, H = 1280, 500
    rng = random.Random(7)
    dk_defs, dk = darksign(300, 250, 112, "b")
    x0 = 540
    eyebrow, _ = SANS.path(t["eyebrow"], 14, x0, 168, tracking=0.24)
    l1, _ = SERIF.path("The Journey of the", 72, x0, 252)
    chosen, wc = ITALIC.path("Chosen", 72, x0, 334)
    space = SERIF.width(" ", 72)
    undead, _ = SERIF.path("Undead", 72, x0 + wc + space, 334)
    tag, _ = SANS_R.path(t["tagline"], 17, x0, 414)
    defs = (
        dk_defs
        + burning_defs("chosen", 280, 352, 5, "heat")
        + f'<linearGradient id="rule" x1="0" x2="1">{stops([(0, ACCENT), (0.55, "#6e1708"), (1, BG)], [0.9, 0.5, 0])}</linearGradient>'
        + f'<radialGradient id="floor" cx="0.5" cy="1.08" r="0.62">{stops([(0, "#e8943a"), (1, BG)], [0.16, 0])}</radialGradient>'
        + f'<clipPath id="card"><rect width="{W}" height="{H}" rx="22"/></clipPath>'
    )
    body = (
        f'<g clip-path="url(#card)"><rect width="{W}" height="{H}" fill="#0c090a"/>'
        f'<rect width="{W}" height="{H}" fill="url(#floor)"/>'
        f"{dk}"
        f'<path d="{eyebrow}" fill="{MUTED}"/>'
        f'<path d="{l1}" fill="{FG}"/>'
        f'<path d="{chosen}" fill="url(#chosen)" filter="url(#heat)"/>'
        f'<path d="{undead}" fill="{FG}"/>'
        f'<rect x="{x0}" y="372" width="600" height="1.5" fill="url(#rule)"/>'
        f'<path d="{tag}" fill="{MUTED}"/>'
        + embers(rng, 26, (190, 330, 410, 420), (150, 300))
        + embers(rng, 22, (20, 430, W - 20, H + 10), (180, 420), size=(2, 4), dur=(6, 12))
        + f'<rect x="0.75" y="0.75" width="{W - 1.5}" height="{H - 1.5}" rx="21.5" fill="none" stroke="{FG}" stroke-opacity="0.08" stroke-width="1.5"/></g>'
    )
    return svg(W, H, defs, body, t["banner"])


def fate(lang: str) -> str:
    t = WORDS[lang]
    W, H = 1280, 280
    rng = random.Random(3)
    words, _ = SERIF.path(t["fate"], 86, W / 2, 158, anchor="middle")
    small, _ = SANS.path(t["fate_small"], 12, W / 2, 218, tracking=0.32, anchor="middle")
    defs = (
        burning_defs("fate", 92, 176, 7, "fateheat")
        + f'<radialGradient id="ash" cx="0.5" cy="0.55" r="0.6">{stops([(0, "#2a0a05"), (1, "#050304")], [0.9, 1])}</radialGradient>'
        + f'<clipPath id="card"><rect width="{W}" height="{H}" rx="22"/></clipPath>'
    )
    body = (
        f'<g clip-path="url(#card)"><rect width="{W}" height="{H}" fill="#050304"/><rect width="{W}" height="{H}" fill="url(#ash)"/>'
        f'<path d="{words}" fill="url(#fate)" filter="url(#fateheat)"/>'
        f'<path d="{small}" fill="{SUBTLE}"/>'
        + embers(rng, 30, (360, 110, 920, 190), (120, 200), size=(2, 4), dur=(3.5, 7))
        + f'<rect x="0.75" y="0.75" width="{W - 1.5}" height="{H - 1.5}" rx="21.5" fill="none" stroke="{FG}" stroke-opacity="0.06" stroke-width="1.5"/></g>'
    )
    return svg(W, H, defs, body, t["fate"])


def area(name: str, sub: str) -> str:
    """the in-game area banner: a name between hairlines, as the site shows each area"""
    W, H = 1280, 150
    title, w = SERIF.path(name.upper(), 40, W / 2, 84, tracking=0.16, anchor="middle")
    caption, _ = SANS.path(sub.upper(), 11, W / 2, 122, tracking=0.3, anchor="middle")
    gap = w / 2 + 40
    defs = (
        f'<linearGradient id="l" x1="1" x2="0">{stops([(0, MUTED), (1, MUTED)], [0.7, 0])}</linearGradient>'
        f'<linearGradient id="r" x1="0" x2="1">{stops([(0, MUTED), (1, MUTED)], [0.7, 0])}</linearGradient>'
    )
    body = (
        f'<rect x="{num(W / 2 - gap - 420)}" y="70" width="420" height="1.2" fill="url(#l)"/>'
        f'<rect x="{num(W / 2 + gap)}" y="70" width="420" height="1.2" fill="url(#r)"/>'
        f'<path d="{title}" fill="{FG}"/><path d="{caption}" fill="{ACCENT}" fill-opacity="0.9"/>'
    )
    # a light ink that reads on GitHub's light and dark pages alike
    return svg(W, H, defs, body.replace(FG, "#8a7f6c"), name)


def stack(lang: str) -> str:
    items = ["Astro 7", "React", "Tailwind 4", "GSAP", "Lenis", "PT · EN", WORDS[lang]["static"]]
    size, pad, gap, h = 13, 18, 10, 36
    widths = [SANS.width(t.upper(), size, 0.14) + pad * 2 for t in items]
    W = int(sum(widths) + gap * (len(items) - 1)) + 4
    x = 2
    body = []
    for t, w in zip(items, widths):
        p, _ = SANS.path(t.upper(), size, x + w / 2, 23, tracking=0.14, anchor="middle")
        body.append(
            f'<rect x="{num(x)}" y="2" width="{num(w)}" height="{h - 4}" rx="{(h - 4) / 2}" fill="{BG}" stroke="{ACCENT}" stroke-opacity="0.55"/>'
            f'<path d="{p}" fill="{FG}"/>'
        )
        x += w + gap
    return svg(W, h, "", "".join(body), WORDS[lang]["stack"])


# ---------- pixel icons (same fire ramp as the site's burn) ----------
FLAME_FRAMES = [
    # 10×14 · "." empty · 1 char-red · 2 ember · 3 flame · 4 orange · 5 gold · 6 white-hot
    ["....2.....", "....32....", "...233....", "...3432...", "..234432..", "..2345432.", ".23455432.", ".234565432", "2345665432", "2345665432", "2345665432", ".23455432.", "..234432..", "...1221..."],
    [".....2....", "....23....", "....332...", "...2343...", "..234432..", ".2345432..", ".23455432.", "234565432.", "2345665432", "2345665432", "2345665432", ".23455432.", "..234432..", "...1221..."],
    ["....2.....", "...232..2.", "...343..3.", "..23432.2.", "..234432..", ".2345432..", ".23455432.", ".234565432", "2345665432", "2345665432", "2345665432", ".23455432.", "..234432..", "...1221..."],
]
assert all(len(r) == 10 for f in FLAME_FRAMES for r in f) and all(len(f) == 14 for f in FLAME_FRAMES)


def pixels(rows: list[str], x0=0, y0=0, s=1) -> str:
    out = []
    for y, row in enumerate(rows):
        for x, ch in enumerate(row[:10]):
            if ch.isdigit() and ch != "0":
                out.append(f'<rect x="{x0 + x * s}" y="{y0 + y * s}" width="{s}" height="{s}" fill="{FIRE[int(ch)]}"/>')
    return "".join(out)


def flame_frames(x0=0, y0=0, s=1, dur=0.42) -> str:
    n = len(FLAME_FRAMES)
    out = []
    for i, rows in enumerate(FLAME_FRAMES):
        vals = ";".join("1" if j == i else "0" for j in range(n))
        out.append(f'<g opacity="{1 if i == 0 else 0}">{pixels(rows, x0, y0, s)}<animate attributeName="opacity" values="{vals}" dur="{dur}s" calcMode="discrete" repeatCount="indefinite"/></g>')
    return "".join(out)


def flame_icon() -> str:
    return svg(10, 14, "", f'<g shape-rendering="crispEdges">{flame_frames()}</g>', "chama").replace('width="10" height="14"', 'width="20" height="28"')


def darksign_icon() -> str:
    """a 17×17 pixel Darksign: a dark eye ringed by fire, its outer flames flickering"""
    n, c = 17, 8.0
    rng = random.Random(5)
    base, tips = [], [[], []]
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - c, y - c)
            if d < 3.2:
                base.append((x, y, "#0b0505"))
            elif d < 4.2:
                base.append((x, y, FIRE[2]))
            elif d < 5.2:
                base.append((x, y, FIRE[5] if (x + y) % 3 else FIRE[6]))
            elif d < 6.2:
                base.append((x, y, FIRE[4]))
            elif d < 7.1:
                base.append((x, y, FIRE[3] if rng.random() < 0.75 else FIRE[2]))
            elif d < 8.4:
                for k in range(2):
                    if rng.random() < 0.38:
                        tips[k].append((x, y, rng.choice([FIRE[2], FIRE[3], FIRE[1]])))
    rect = lambda p: "".join(f'<rect x="{x}" y="{y}" width="1" height="1" fill="{col}"/>' for x, y, col in p)
    body = (
        f'<g shape-rendering="crispEdges">{rect(base)}'
        f'<g>{rect(tips[0])}<animate attributeName="opacity" values="1;0" dur="0.5s" calcMode="discrete" repeatCount="indefinite"/></g>'
        f'<g opacity="0">{rect(tips[1])}<animate attributeName="opacity" values="0;1" dur="0.5s" calcMode="discrete" repeatCount="indefinite"/></g></g>'
    )
    return svg(n, n, "", body, "Marca Sombria").replace(f'width="{n}" height="{n}"', 'width="28" height="28"')


def divider() -> str:
    W, H = 640, 30
    defs = (
        f'<linearGradient id="l" x1="1" x2="0">{stops([(0, ACCENT), (1, ACCENT)], [0.85, 0])}</linearGradient>'
        f'<linearGradient id="r" x1="0" x2="1">{stops([(0, ACCENT), (1, ACCENT)], [0.85, 0])}</linearGradient>'
    )
    body = (
        f'<rect x="0" y="21" width="{W / 2 - 22}" height="1.2" fill="url(#l)"/><rect x="{W / 2 + 22}" y="21" width="{W / 2 - 22}" height="1.2" fill="url(#r)"/>'
        f'<g shape-rendering="crispEdges">{flame_frames(W / 2 - 10, 1, 2)}</g>'
    )
    return svg(W, H, defs, body, "")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    files = {"flame.svg": flame_icon(), "darksign.svg": darksign_icon(), "divider.svg": divider()}
    for lang, end in (("pt", ""), ("en", "-en")):  # Portuguese keeps the plain names, English gets -en
        files[f"banner{end}.svg"] = banner(lang)
        files[f"destino{end}.svg"] = fate(lang)
        files[f"bastidores{end}.svg"] = area(*WORDS[lang]["area"])
        files[f"stack{end}.svg"] = stack(lang)
    for name, text in files.items():
        (OUT / name).write_text(text, encoding="utf-8")
        print(f"{name:16s} {len(text.encode()) / 1024:6.1f} KB")
