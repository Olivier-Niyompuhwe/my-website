"""Draw the pen marks of the website: rings, lines and arrows.

A hand is never exact. So every shape gets small random errors.
"""
import math
import random
from pathlib import Path

IMAGES = Path(__file__).parent / "../public/images"
INK = "#003399"
STRETCH = ' preserveAspectRatio="none"'


def smooth(points):
    """Join points with a soft curve, in the language of SVG."""
    path = f"M{points[0][0]:.1f} {points[0][1]:.1f}"
    last = len(points) - 1
    for i in range(last):
        a, b = points[max(i - 1, 0)], points[i]
        c, d = points[i + 1], points[min(i + 2, last)]
        path += (f"C{b[0] + (c[0] - a[0]) / 6:.1f} "
                 f"{b[1] + (c[1] - a[1]) / 6:.1f} "
                 f"{c[0] - (d[0] - b[0]) / 6:.1f} "
                 f"{c[1] - (d[1] - b[1]) / 6:.1f} "
                 f"{c[0]:.1f} {c[1]:.1f}")
    return path


def ring(name, seed):
    """A little more than one turn around a word."""
    hand = random.Random(seed)
    start = -2.5 + hand.uniform(-0.25, 0.25)
    drift = hand.uniform(0.03, 0.07)
    points = []
    for i in range(15):
        share = i / 14
        angle = start + share * 2 * math.pi * 1.09
        size = 1 - drift * (1 - share) * 1.6 + hand.uniform(-0.022, 0.022)
        x = 46 * size * math.cos(angle) * (1 + 0.02 * math.sin(3 * angle))
        y = 43 * size * math.sin(angle) + 4 * (share - 0.5)
        points.append((50 + x, 50 + y))
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" '
           f'viewBox="0 0 100 100"{STRETCH}>'
           f'<path vector-effect="non-scaling-stroke" d="{smooth(points)}" '
           f'fill="none" stroke="{INK}" stroke-width="2.2" '
           f'stroke-linecap="round"/></svg>\n')
    (IMAGES / name).write_text(svg, encoding="utf-8")


def stroke(points, width):
    """A line that is thin at its ends and thick in the middle."""
    last = len(points) - 1
    dots = []
    for i in range(last):
        a, b = points[max(i - 1, 0)], points[i]
        c, d = points[i + 1], points[min(i + 2, last)]
        for k in range(8):
            t = k / 8
            dots.append(tuple(
                0.5 * (2 * b[n] + (c[n] - a[n]) * t
                       + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t**2
                       + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t**3)
                for n in (0, 1)))
    dots.append(points[-1])
    left, right = [], []
    for i, (x, y) in enumerate(dots):
        before = dots[max(i - 1, 0)]
        after = dots[min(i + 1, len(dots) - 1)]
        dx, dy = after[0] - before[0], after[1] - before[1]
        length = math.hypot(dx, dy) or 1
        share = i / (len(dots) - 1)
        press = 0.55 + 0.45 * math.sin(math.pi * min(1, share * 1.15 + 0.12))
        half = width * press * (1 + 0.1 * math.sin(i * 0.9)) / 2
        left.append((x - dy / length * half, y + dx / length * half))
        right.append((x + dy / length * half, y - dx / length * half))
    return "M" + "L".join(f"{x:.1f} {y:.1f}"
                          for x, y in left + right[::-1]) + "z"


def save(name, size, strokes, stretch=""):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" '
           f'viewBox="0 0 {size}"{stretch}>'
           f'<path d="{"".join(strokes)}" fill="{INK}" stroke="{INK}" '
           f'stroke-width=".6" stroke-linejoin="round"/></svg>\n')
    (IMAGES / name).write_text(svg, encoding="utf-8")


for number, seed in enumerate((4, 11, 23), start=1):
    ring(f"ring{number}.svg", seed)

save("arrow.svg", "200 90", [
    stroke([(6, 62), (40, 30), (86, 18), (134, 28), (186, 58)], 4.2),
    stroke([(158, 64), (173, 62), (189, 59)], 4),
    stroke([(180, 33), (185, 45), (189, 59)], 4)])
save("arrow-small.svg", "200 90", [
    stroke([(8, 66), (40, 34), (86, 20), (134, 30), (184, 60)], 9),
    stroke([(150, 68), (170, 66), (189, 61)], 8),
    stroke([(176, 30), (184, 45), (189, 61)], 8)])
save("line.svg", "400 22", [
    stroke([(4, 12), (60, 8), (130, 11), (210, 7), (300, 10), (395, 6)], 4.4),
    stroke([(392, 8), (330, 13), (250, 15), (180, 14), (120, 17)], 3.2)],
    STRETCH)
save("cross.svg", "200 20", [
    stroke([(2, 13), (45, 9), (100, 11), (150, 7), (198, 6)], 3.6)], STRETCH)
print("Saved 3 rings, 2 arrows and 2 lines")
