from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from pathlib import Path

font = TTFont("tools/GreatVibes.ttf")
gs = font.getGlyphSet()
cmap = font.getBestCmap()
upem = font["head"].unitsPerEm
asc = font["hhea"].ascender
desc = font["hhea"].descender

text_lines = ["Our", "Wedding Day!"]
line_gap = 120

# Timing
letter_dur = 0.2
pause = 0.2
groups = ["Our", "Wedding", "Day!"]
# Map each character to its group pause schedule:
# We'll assign delay sequentially across all characters, adding pause after 'r' and 'g'.
chars_flat = []
for line in text_lines:
    chars_flat.extend(list(line))

# Determine pause after certain characters
pause_after = set()
# 'r' in Our (index 2), 'g' in Wedding (index 2+1+6? let's compute)
idx = 0
for line in text_lines:
    for i, ch in enumerate(line):
        if ch == "r" and line == "Our":
            pause_after.add(idx)
        if ch == "g" and line == "Wedding":
            pause_after.add(idx)
        idx += 1

paths = []
max_x = 0
current_delay = 0.0
char_index = 0

for line_idx, line in enumerate(text_lines):
    x = 0
    y = asc + line_idx * (asc - desc + line_gap)
    for ch in line:
        glyph_name = cmap.get(ord(ch), ".notdef")
        glyph = gs[glyph_name]
        pen = SVGPathPen(gs)
        glyph.draw(pen)
        d = pen.getCommands()
        if d.strip() and ch.strip():
            transform = f"translate({x},{y}) scale(1,-1)"
            paths.append((d, transform, current_delay))
        # advance x
        x += glyph.width
        # update delay
        current_delay += letter_dur
        if char_index in pause_after:
            current_delay += pause
        char_index += 1
    if x > max_x:
        max_x = x

# Build SVG
total_width = max_x + 401
total_height = asc - desc + (len(text_lines) - 1) * (asc - desc + line_gap) + 40
viewbox = f"0 {desc - 20} {total_width} {total_height}"

svg_parts = [
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewbox}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Our Wedding Day!">',
    '  <g fill="none" stroke="currentColor" stroke-width="28" stroke-linecap="round" stroke-linejoin="round">',
]
for d, transform, delay in paths:
    svg_parts.append(
        f'    <path d="{d}" transform="{transform}" style="animation-delay:{delay:.2f}s" pathLength="1" />'
    )
svg_parts.append('  </g>')
svg_parts.append('</svg>')

Path("assets/img/handwriting.svg").write_text("\n".join(svg_parts), encoding="utf-8")
print("paths:", len(paths))
print("viewBox:", viewbox)
PY