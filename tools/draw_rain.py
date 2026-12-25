"""Draw the rain at the edges of the website: twelve months, twelve pictures.

Every picture has one line for each millimetre of rain in Kigali.
"""
import random
from pathlib import Path

RESULT = Path(__file__).parent / "../public/images"

# The same twelve numbers as in the table on the website.
KIGALI_RAIN = [77, 91, 114, 154, 88, 19, 11, 31, 70, 106, 113, 77]

COLOUR = "#003399"
WIDTH, HEIGHT = 240, 640

random.seed(2026)  # the same rain every time


def far_from(point, others):
    """How far is this point from the nearest line? The picture repeats."""
    distances = []
    for other in others:
        across = abs(point[0] - other[0])
        down = abs(point[1] - other[1])
        across = min(across, WIDTH - across)
        down = min(down, HEIGHT - down)
        distances.append((across ** 2 + down ** 2) ** 0.5)
    return min(distances, default=0)


for month, rain in enumerate(KIGALI_RAIN, start=1):
    points = []
    for _ in range(rain):
        # Try eight places and keep the emptiest one.
        places = [(random.uniform(4, WIDTH - 4), random.uniform(0, HEIGHT))
                  for _ in range(8)]
        points.append(max(places, key=lambda place: far_from(place, points)))

    lines = ""
    for x, y in points:
        length = random.uniform(9, 26)
        lines += f"M{x:.0f} {y:.0f}l{-length * 0.1:.1f} {length:.0f}"
        if y + length > HEIGHT:  # goes on at the top
            lines += f"M{x:.0f} {y - HEIGHT:.0f}l{-length * 0.1:.1f} {length:.0f}"

    picture = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" '
               f'height="{HEIGHT}" viewBox="0 0 {WIDTH} {HEIGHT}">'
               f'<path d="{lines}" fill="none" stroke="{COLOUR}" '
               f'stroke-width="1.3" stroke-linecap="round"/></svg>\n')
    (RESULT / f"rain-{month:02}.svg").write_text(picture)
    print(f"rain-{month:02}.svg", rain, "lines")
