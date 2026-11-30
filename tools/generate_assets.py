# -*- coding: utf-8 -*-
"""Generate the illustrated placeholder artwork used by the invitation.

Run from the project root:
    python tools/generate_assets.py

The files are intentionally SVG so they stay sharp on every screen and are
tiny compared with photographs. Replace them with your own photos later.
"""
from __future__ import annotations

import math
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "img"
GALLERY = IMG / "gallery"
GALLERY.mkdir(parents=True, exist_ok=True)

PALETTES = [
    # bg_a, bg_b, ink, accent, petal, glow
    ("#F4EDE2", "#E4D6C2", "#4D4A3E", "#A98A63", "#D4B99A", "#FBF6EC"),
    ("#F5E9E3", "#E7D1C5", "#59453F", "#B07F6A", "#D8A899", "#FFF6F1"),
    ("#EBEBDF", "#D7DAC8", "#414A3C", "#7F8C73", "#B5BEA6", "#F8F9F0"),
    ("#F1E7D5", "#DFCEB2", "#534A39", "#A38158", "#C9AD84", "#FBF4E4"),
    ("#E7EAE8", "#D1D9D6", "#3F4A4A", "#789090", "#A9C0BD", "#F5F9F7"),
    ("#EFEAE4", "#DCD3CA", "#4A4540", "#988474", "#C1B0A2", "#FBF7F2"),
]


def esc(value: str) -> str:
    return (
        value.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def flower(cx: float, cy: float, r: float, petal: str, center: str,
           petals: int = 6, rotation: float = 0, opacity: float = 0.5) -> str:
    parts = [f'<g transform="translate({cx:.1f} {cy:.1f}) rotate({rotation:.1f})">']
    for k in range(petals):
        angle = 360 / petals * k
        parts.append(
            f'<ellipse cx="0" cy="{-r * 0.52:.2f}" rx="{r * 0.24:.2f}" '
            f'ry="{r * 0.5:.2f}" transform="rotate({angle:.1f})" '
            f'fill="{petal}" opacity="{opacity:.2f}"/>'
        )
    parts.append(f'<circle r="{r * 0.16:.2f}" fill="{center}" opacity="0.85"/>')
    parts.append("</g>")
    return "".join(parts)


def leaf(cx: float, cy: float, rx: float, ry: float, angle: float,
         color: str, opacity: float = 0.5) -> str:
    return (
        f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" '
        f'transform="rotate({angle:.1f} {cx:.1f} {cy:.1f})" '
        f'fill="{color}" opacity="{opacity:.2f}"/>'
    )


def qpoint(p0, p1, p2, t):
    x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0]
    y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1]
    return x, y


def stem(p0, p1, p2, color, width=2.2, opacity=0.55, leaves=4, rng=None):
    path = (
        f'<path d="M{p0[0]:.1f} {p0[1]:.1f} Q{p1[0]:.1f} {p1[1]:.1f} '
        f'{p2[0]:.1f} {p2[1]:.1f}" fill="none" stroke="{color}" '
        f'stroke-width="{width}" stroke-linecap="round" opacity="{opacity}"/>'
    )
    extra = []
    if rng and leaves:
        for k in range(leaves):
            t = 0.2 + 0.65 * (k / max(1, leaves - 1))
            x, y = qpoint(p0, p1, p2, t)
            dx = p2[0] - p0[0]
            angle = math.degrees(math.atan2(p2[1] - p0[1], dx))
            side = -1 if k % 2 else 1
            lx = x + side * (14 + 8 * t)
            ly = y + side * 4
            extra.append(
                leaf(lx, ly, 8 + 4 * (1 - t), 22 + 6 * (1 - t),
                     angle + side * 38, color, 0.32)
            )
    return path + "".join(extra)


def grain_defs() -> str:
    return """
    <filter id="grain" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="38"/>
    </filter>
    """


def gallery_svg(index: int) -> str:
    i = index - 1
    bg_a, bg_b, ink, accent, petal, glow = PALETTES[i % len(PALETTES)]
    rng = random.Random(7300 + index * 17)
    w, h = 900, 1200
    variant = i % 6
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img">',
        f"<defs>{grain_defs()}"
        f'<linearGradient id="bg{index}" x1="0" y1="0" x2="0.8" y2="1">'
        f'<stop offset="0" stop-color="{bg_a}"/><stop offset="1" stop-color="{bg_b}"/>'
        "</linearGradient>"
        f'<radialGradient id="glow{index}" cx="0.5" cy="0.5" r="0.5">'
        f'<stop offset="0" stop-color="{glow}" stop-opacity="0.9"/>'
        f'<stop offset="1" stop-color="{glow}" stop-opacity="0"/>'
        "</radialGradient></defs>",
        f'<rect width="{w}" height="{h}" fill="url(#bg{index})"/>',
        f'<circle cx="{rng.randint(300, 700)}" cy="{rng.randint(240, 500)}" r="{rng.randint(200, 310)}" fill="url(#glow{index})" opacity="0.55"/>',
        f'<circle cx="{rng.randint(240, 700)}" cy="{rng.randint(180, 420)}" r="{rng.randint(80, 130)}" fill="{glow}" opacity="0.25" filter="url(#soft)"/>',
    ]

    # A quiet architectural line in the background.
    if variant in (0, 4):
        parts.append(
            f'<path d="M225 930 L225 530 A225 225 0 0 1 675 530 L675 930" '
            f'fill="none" stroke="{ink}" stroke-width="1.6" opacity="0.16"/>'
        )
    elif variant == 1:
        parts.append(
            f'<rect x="170" y="210" width="560" height="780" rx="280" '
            f'fill="none" stroke="{ink}" stroke-width="1.4" opacity="0.13"/>'
        )
    elif variant == 2:
        parts.append(
            f'<path d="M0 760 C220 680 300 830 470 750 S730 620 900 720" '
            f'fill="none" stroke="{ink}" stroke-width="1.3" opacity="0.15"/>'
        )
    elif variant == 3:
        parts.append(
            f'<path d="M640 1080 C620 780 760 620 650 300" fill="none" '
            f'stroke="{ink}" stroke-width="1.4" opacity="0.14"/>'
        )
    else:
        parts.append(
            f'<circle cx="450" cy="520" r="300" fill="none" stroke="{ink}" '
            f'stroke-width="1.2" opacity="0.1"/>'
        )

    # Stems enter from a side so the 3:4 crop stays interesting.
    stems = []
    if variant in (0, 4):
        stems = [
            ((150, 1120), (260, 790), (330, 480)),
            ((210, 1120), (330, 860), (450, 600)),
            ((790, 1110), (690, 820), (680, 540)),
        ]
    elif variant == 1:
        stems = [
            ((90, 1130), (170, 760), (290, 440)),
            ((160, 1140), (300, 900), (430, 700)),
            ((820, 980), (660, 750), (610, 470)),
        ]
    elif variant == 2:
        stems = [
            ((100, 780), (250, 650), (310, 370)),
            ((810, 1090), (700, 780), (700, 500)),
            ((780, 1090), (650, 850), (560, 610)),
        ]
    elif variant == 3:
        stems = [
            ((120, 1120), (210, 820), (190, 480)),
            ((790, 1120), (670, 820), (640, 500)),
            ((760, 1120), (600, 900), (510, 720)),
        ]
    else:
        stems = [
            ((140, 1130), (220, 860), (300, 620)),
            ((760, 1130), (690, 850), (620, 600)),
            ((450, 1140), (470, 890), (520, 690)),
        ]

    for j, (p0, p1, p2) in enumerate(stems):
        parts.append(stem(p0, p1, p2, ink, 1.9 + rng.random() * 0.8, 0.42, 4, rng))
        fx, fy = p2
        parts.append(
            flower(fx, fy, 38 + rng.randint(0, 16), petal, accent,
                   petals=6, rotation=rng.randint(0, 60), opacity=0.5)
        )
        if j == 0:
            parts.append(
                flower(fx + 54, fy + 38, 20 + rng.randint(0, 8), petal, accent,
                       petals=5, rotation=rng.randint(0, 60), opacity=0.38)
            )
    # Scattered pressed leaves / buds.
    for _ in range(7):
        x = rng.randint(140, 760)
        y = rng.randint(280, 900)
        parts.append(
            leaf(x, y, rng.randint(4, 8), rng.randint(14, 26),
                 rng.randint(0, 180), ink, 0.16)
        )
    for _ in range(3):
        parts.append(
            f'<circle cx="{rng.randint(180, 720)}" cy="{rng.randint(300, 880)}" '
            f'r="{rng.randint(2, 4)}" fill="{accent}" opacity="0.35"/>'
        )

    parts.append(
        f'<rect x="30" y="30" width="{w - 60}" height="{h - 60}" fill="none" '
        f'stroke="{ink}" stroke-width="1" opacity="0.18"/>'
    )
    parts.append(
        f'<line x1="405" y1="1098" x2="495" y2="1098" stroke="{ink}" '
        f'stroke-width="1" opacity="0.3"/>'
    )
    parts.append(
        f'<text x="450" y="1138" text-anchor="middle" fill="{ink}" opacity="0.52" '
        f'font-family="Georgia, Times New Roman, serif" font-size="20" '
        f'letter-spacing="6">PHOTO {index:02d}</text>'
    )
    parts.append(
        f'<rect width="{w}" height="{h}" filter="url(#grain)" opacity="0.055" '
        f'style="mix-blend-mode:multiply"/>'
    )
    parts.append("</svg>")
    return "".join(parts)


def hero_art(w: int, h: int, wide: bool) -> str:
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img">',
        f"<defs>{grain_defs()}"
        '<linearGradient id="sky" x1="0" y1="0" x2="0.4" y2="1">'
        '<stop offset="0" stop-color="#F6F0E5"/>'
        '<stop offset="0.52" stop-color="#E8E0D1"/>'
        '<stop offset="1" stop-color="#C6C8B7"/>'
        "</linearGradient>"
        '<radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">'
        '<stop offset="0" stop-color="#F8EBD0" stop-opacity="0.95"/>'
        '<stop offset="0.6" stop-color="#F1DDBC" stop-opacity="0.4"/>'
        '<stop offset="1" stop-color="#F1DDBC" stop-opacity="0"/>'
        "</radialGradient>"
        '<linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">'
        '<stop offset="0" stop-color="#AEB3A0" stop-opacity="0.35"/>'
        '<stop offset="1" stop-color="#7D8573" stop-opacity="0.55"/>'
        "</linearGradient>"
        "</defs>",
        f'<rect width="{w}" height="{h}" fill="url(#sky)"/>',
        f'<circle cx="{w * 0.72:.0f}" cy="{h * 0.22:.0f}" r="{min(w, h) * 0.25:.0f}" fill="url(#sun)"/>',
    ]

    # Distant soft hills.
    parts.append(
        f'<path d="M0 {h * 0.82:.0f} C{w * 0.18:.0f} {h * 0.73:.0f} '
        f'{w * 0.34:.0f} {h * 0.9:.0f} {w * 0.54:.0f} {h * 0.83:.0f} '
        f'S{w * 0.82:.0f} {h * 0.7:.0f} {w} {h * 0.8:.0f} L{w} {h} L0 {h} Z" '
        f'fill="url(#hill)"/>'
    )

    # The central arch, a recurring motif in the invitation.
    if wide:
        ax1, ax2 = w * 0.36, w * 0.64
        top = h * 0.17
        bottom = h * 0.92
        radius = (ax2 - ax1) / 2
        arch = (
            f"M{ax1:.0f} {bottom:.0f} L{ax1:.0f} {top + radius:.0f} "
            f"A{radius:.0f} {radius:.0f} 0 0 1 {ax2:.0f} {top + radius:.0f} "
            f"L{ax2:.0f} {bottom:.0f}"
        )
    else:
        ax1, ax2 = w * 0.27, w * 0.73
        top = h * 0.23
        bottom = h * 0.93
        radius = (ax2 - ax1) / 2
        arch = (
            f"M{ax1:.0f} {bottom:.0f} L{ax1:.0f} {top + radius:.0f} "
            f"A{radius:.0f} {radius:.0f} 0 0 1 {ax2:.0f} {top + radius:.0f} "
            f"L{ax2:.0f} {bottom:.0f}"
        )
    parts.append(
        f'<path d="{arch}" fill="none" stroke="#F7F1E5" stroke-width="{max(2, w // 900)}" opacity="0.75"/>'
    )
    parts.append(
        f'<path d="{arch}" fill="none" stroke="#565B4C" stroke-width="1.2" opacity="0.18"/>'
    )

    # Loose botanical border. Kept away from the centre where type sits.
    rng = random.Random(20270509)
    if wide:
        stems = [
            ((w * 0.04, h * 1.03), (w * 0.1, h * 0.7), (w * 0.16, h * 0.42)),
            ((w * 0.1, h * 1.04), (w * 0.2, h * 0.78), (w * 0.27, h * 0.58)),
            ((w * 0.95, h * 1.02), (w * 0.88, h * 0.72), (w * 0.8, h * 0.45)),
            ((w * 0.9, h * 1.04), (w * 0.8, h * 0.78), (w * 0.73, h * 0.6)),
        ]
    else:
        stems = [
            ((w * 0.04, h * 0.98), (w * 0.13, h * 0.72), (w * 0.17, h * 0.47)),
            ((w * 0.1, h * 1.01), (w * 0.24, h * 0.82), (w * 0.29, h * 0.64)),
            ((w * 0.96, h * 0.98), (w * 0.86, h * 0.72), (w * 0.82, h * 0.46)),
            ((w * 0.9, h * 1.01), (w * 0.76, h * 0.83), (w * 0.7, h * 0.65)),
        ]
    for j, (p0, p1, p2) in enumerate(stems):
        parts.append(stem(p0, p1, p2, "#4B5043", 2.0, 0.3, 5, rng))
        fx, fy = p2
        parts.append(flower(fx, fy, 44 if wide else 36, "#D6C1A4", "#9B7F5B",
                            6, rng.randint(0, 60), 0.38))
        if j % 2 == 0:
            parts.append(flower(fx + 52, fy + 30, 24, "#D6C1A4", "#9B7F5B",
                                5, rng.randint(0, 60), 0.28))

    # A hanging branch from the top corner.
    branch_end = (w * 0.13, h * 0.28) if wide else (w * 0.18, h * 0.3)
    parts.append(
        f'<path d="M0 0 C{w * 0.05:.0f} {h * 0.08:.0f} '
        f'{w * 0.09:.0f} {h * 0.18:.0f} {branch_end[0]:.0f} {branch_end[1]:.0f}" '
        f'fill="none" stroke="#4B5043" stroke-width="1.7" opacity="0.24"/>'
    )
    for k in range(7):
        t = 0.15 + k * 0.11
        bx = w * 0.14 * t
        by = h * 0.31 * t
        parts.append(leaf(bx, by, 7, 19, 15 + k * 23, "#4B5043", 0.18))

    # A few falling petals.
    for _ in range(10):
        x = rng.randint(int(w * 0.08), int(w * 0.92))
        y = rng.randint(int(h * 0.2), int(h * 0.8))
        parts.append(
            f'<ellipse cx="{x}" cy="{y}" rx="{rng.randint(2, 5)}" ry="{rng.randint(5, 10)}" '
            f'transform="rotate({rng.randint(0, 180)} {x} {y})" fill="#C9B08D" opacity="0.28"/>'
        )

    parts.append(
        f'<rect width="{w}" height="{h}" filter="url(#grain)" opacity="0.065" '
        f'style="mix-blend-mode:multiply"/>'
    )
    parts.append("</svg>")
    return "".join(parts)


def map_svg() -> str:
    w, h = 1000, 760
    paper, ink, line, water = "#ECE6D9", "#3F453C", "#D5CBBA", "#B7CECA"
    park, park_dark = "#C9D2BB", "#AEB99C"
    road = "#FAF6EE"
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="로얄파크컨벤션 약도">',
        f"<defs>{grain_defs()}"
        '<linearGradient id="water" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0" stop-color="{water}"/><stop offset="1" stop-color="#A7C2BE"/>'
        "</linearGradient></defs>",
        f'<rect width="{w}" height="{h}" fill="{paper}"/>',
        # city blocks
        '<g fill="#E2D9C9" opacity="0.9">',
        '<rect x="34" y="46" width="190" height="116" rx="8"/>',
        '<rect x="34" y="190" width="150" height="160" rx="8"/>',
        '<rect x="34" y="382" width="130" height="120" rx="8"/>',
        '<rect x="790" y="48" width="176" height="150" rx="8"/>',
        '<rect x="812" y="236" width="154" height="124" rx="8"/>',
        '<rect x="246" y="478" width="150" height="106" rx="8"/>',
        '<rect x="438" y="540" width="160" height="86" rx="8"/>',
        '<rect x="728" y="472" width="120" height="132" rx="8"/>',
        "</g>",
        # river
        f'<path d="M0 650 C170 600 250 690 380 664 C500 640 560 700 700 690 C830 680 900 730 1000 704 L1000 760 L0 760 Z" fill="url(#water)"/>',
        '<g stroke="#FFFFFF" stroke-width="2" fill="none" opacity="0.42">',
        '<path d="M50 704 C150 676 200 724 300 700"/>',
        '<path d="M390 706 C470 682 540 724 620 704"/>',
        '<path d="M720 718 C790 698 860 728 940 710"/>',
        "</g>",
        '<text x="70" y="742" fill="#54706D" font-family="Malgun Gothic, Apple SD Gothic Neo, sans-serif" font-size="16" letter-spacing="4" opacity="0.8">한강</text>',
        # main roads
        f'<path d="M220 0 L250 640" stroke="{line}" stroke-width="58" fill="none"/>',
        f'<path d="M220 0 L250 640" stroke="{road}" stroke-width="42" fill="none"/>',
        f'<path d="M70 520 C280 500 460 470 980 470" stroke="{line}" stroke-width="50" fill="none"/>',
        f'<path d="M70 520 C280 500 460 470 980 470" stroke="{road}" stroke-width="34" fill="none"/>',
        f'<path d="M470 0 L500 460" stroke="{line}" stroke-width="34" fill="none" opacity="0.9"/>',
        f'<path d="M470 0 L500 460" stroke="{road}" stroke-width="22" fill="none"/>',
        # park / war memorial
        f'<rect x="300" y="110" width="430" height="300" rx="24" fill="{park}"/>',
        f'<rect x="300" y="110" width="430" height="300" rx="24" fill="none" stroke="{park_dark}" stroke-width="1.4" stroke-dasharray="5 7" opacity="0.85"/>',
        # trees
        '<g fill="#93A47C" opacity="0.6">',
        '<circle cx="340" cy="160" r="13"/><circle cx="372" cy="148" r="10"/><circle cx="625" cy="160" r="14"/><circle cx="660" cy="170" r="10"/>',
        '<circle cx="345" cy="370" r="11"/><circle cx="690" cy="330" r="13"/><circle cx="658" cy="372" r="9"/>',
        '<circle cx="410" cy="360" r="9"/><circle cx="720" cy="270" r="8"/>',
        "</g>",
        '<text x="515" y="226" text-anchor="middle" fill="#4E5A40" font-family="Malgun Gothic, Apple SD Gothic Neo, sans-serif" font-size="18" letter-spacing="4" opacity="0.8">전쟁기념관</text>',
        # subway lines
        '<path d="M70 530 C280 512 480 488 980 492" stroke="#8B6A4F" stroke-width="8" fill="none" opacity="0.85"/>',
        '<path d="M125 640 C190 555 240 500 330 470 C430 438 500 380 560 300 C610 234 650 100 700 0" stroke="#6E9BB8" stroke-width="8" fill="none" opacity="0.75"/>',
        # walking path
        '<path d="M305 550 C340 524 385 500 435 475 C470 458 505 440 540 418" fill="none" stroke="#8C6E4C" stroke-width="4" stroke-dasharray="8 9" stroke-linecap="round" opacity="0.9"/>',
        # station
        '<g transform="translate(305 548)">',
        '<circle r="21" fill="#FAF7EF" stroke="#6E9BB8" stroke-width="4"/>',
        '<text x="0" y="6" text-anchor="middle" fill="#3F4A4A" font-family="Malgun Gothic, Apple SD Gothic Neo, sans-serif" font-size="16" font-weight="bold">4</text>',
        '<text x="0" y="0" text-anchor="middle" fill="#3F4A4A" font-family="Malgun Gothic, Apple SD Gothic Neo, sans-serif" font-size="14" font-weight="bold">6</text>',
        "</g>",
        '<text x="270" y="606" text-anchor="middle" fill="#3F453C" font-family="Malgun Gothic, Apple SD Gothic Neo, sans-serif" font-size="19" font-weight="bold">삼각지역</text>',
        '<text x="240" y="628" text-anchor="middle" fill="#6B6B60" font-family="Malgun Gothic, Apple SD Gothic Neo, sans-serif" font-size="13">12번 출구 · 도보 3분</text>',
        # venue pin
        '<g transform="translate(548 370)">',
        '<circle r="34" fill="#3F453C" opacity="0.08"/>',
        '<path d="M0 -26 C-13 -26 -22 -17 -22 -4 C-22 13 0 34 0 34 C0 34 22 13 22 -4 C22 -17 13 -26 0 -26 Z" fill="#3F453C"/>',
        '<circle cx="0" cy="-4" r="8" fill="#E7D8BC"/>',
        "</g>",
        '<text x="548" y="438" text-anchor="middle" fill="#3F453C" font-family="Malgun Gothic, Apple SD Gothic Neo, sans-serif" font-size="21" font-weight="bold">로얄파크컨벤션</text>',
        '<text x="548" y="460" text-anchor="middle" fill="#6B6B60" font-family="Malgun Gothic, Apple SD Gothic Neo, sans-serif" font-size="13">이태원로 29 · 전쟁기념관 내</text>',
        # bus stop
        '<g transform="translate(180 448)">',
        '<rect x="-12" y="-12" width="24" height="24" rx="6" fill="#7C8A6E"/>',
        '<text x="0" y="5" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="14" font-weight="bold">B</text>',
        "</g>",
        '<text x="180" y="428" text-anchor="middle" fill="#6B6B60" font-family="Malgun Gothic, Apple SD Gothic Neo, sans-serif" font-size="13">전쟁기념관 정류장</text>',
        # road labels
        '<text x="700" y="454" fill="#7B7466" font-family="Malgun Gothic, Apple SD Gothic Neo, sans-serif" font-size="15" letter-spacing="4">이태원로</text>',
        '<text x="228" y="312" fill="#7B7466" font-family="Malgun Gothic, Apple SD Gothic Neo, sans-serif" font-size="14" letter-spacing="3" transform="rotate(86 228 312)">한강대로</text>',
        # north / scale
        '<g transform="translate(936 58)">',
        '<circle r="25" fill="#FAF7EF" stroke="#D5CBBA"/>',
        '<path d="M0 -14 L8 8 L0 3 L-8 8 Z" fill="#3F453C"/>',
        '<text x="0" y="-32" text-anchor="middle" fill="#3F453C" font-family="Georgia, serif" font-size="14">N</text>',
        "</g>",
        '<g transform="translate(760 712)">',
        '<line x1="0" y1="0" x2="110" y2="0" stroke="#3F453C" stroke-width="3"/>',
        '<line x1="0" y1="-5" x2="0" y2="5" stroke="#3F453C" stroke-width="2"/>',
        '<line x1="110" y1="-5" x2="110" y2="5" stroke="#3F453C" stroke-width="2"/>',
        '<text x="55" y="-12" text-anchor="middle" fill="#6B6B60" font-family="Arial, sans-serif" font-size="12">100m</text>',
        "</g>",
        '<text x="970" y="742" text-anchor="end" fill="#7B7466" font-family="Malgun Gothic, Apple SD Gothic Neo, sans-serif" font-size="11" opacity="0.8">약도 · 실제 지도와 다를 수 있습니다</text>',
        f'<rect width="{w}" height="{h}" filter="url(#grain)" opacity="0.04" style="mix-blend-mode:multiply"/>',
        "</svg>",
    ]
    return "".join(parts)


def favicon_svg() -> str:
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="16" fill="#F4EDE2"/>
  <g fill="none" stroke="#4B5043" stroke-width="1.8" stroke-linecap="round">
    <path d="M32 49 C32 39 32 31 32 23"/>
    <path d="M32 34 C25 31 22 26 22 20 C28 20 32 25 32 31"/>
    <path d="M32 39 C39 36 42 31 42 25 C36 25 32 30 32 36"/>
  </g>
  <g fill="#C9B08D" opacity="0.85">
    <ellipse cx="32" cy="16" rx="4" ry="7"/>
    <ellipse cx="39" cy="20" rx="3.4" ry="6" transform="rotate(55 39 20)"/>
    <ellipse cx="25" cy="20" rx="3.4" ry="6" transform="rotate(-55 25 20)"/>
    <circle cx="32" cy="23" r="2.5" fill="#9B7F5B"/>
  </g>
</svg>"""


def main() -> None:
    for i in range(1, 25):
        (GALLERY / f"{i:02d}.svg").write_text(gallery_svg(i), encoding="utf-8")

    (IMG / "hero.svg").write_text(hero_art(1600, 2400, wide=False), encoding="utf-8")
    (IMG / "hero-wide.svg").write_text(hero_art(2400, 1600, wide=True), encoding="utf-8")
    # map.svg는 실제 지도를 참고해 직접 그린 파일이라 자동 생성에서 제외합니다.
    (IMG / "favicon.svg").write_text(favicon_svg(), encoding="utf-8")
    print("Generated gallery, hero and favicon SVGs. (map.svg kept as-is)")


if __name__ == "__main__":
    main()
