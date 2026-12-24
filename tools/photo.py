"""Prepare a photo for the website: cut, black and white, right size."""
from pathlib import Path

from PIL import Image, ImageOps

HERE = Path(__file__).parent
PHOTO = HERE / "../photos/portrait.jpg"
RESULT = HERE / "../public/images/portrait.jpg"

# The part to keep: left, top, right, bottom, in pixels.
# Width to height should be 4 to 5.
KEEP = (700, 262, 1800, 1637)

photo = ImageOps.exif_transpose(Image.open(PHOTO)).convert("RGB")
photo = photo.crop(KEEP)

# Black and white. The three numbers say how much of the red, green
# and blue light to use. More red keeps faces bright and natural.
grey = photo.convert("L", matrix=(0.66, 0.26, 0.08, 0))

grey = grey.resize((960, 1200), Image.Resampling.LANCZOS)
grey.save(RESULT, quality=82, optimize=True)
print("Saved", RESULT.name, grey.size, RESULT.stat().st_size // 1000, "kB")
