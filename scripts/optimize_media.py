from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "media"
SOURCE = ROOT / "assets-source" / "media"

for source in sorted(PUBLIC.glob("*/*.png")):
    stroke = source.parent.name
    destination = source.with_suffix(".webp")
    with Image.open(source) as image:
        image = image.convert("RGB")
        image.thumbnail((1024, 768), Image.Resampling.LANCZOS)
        canvas = Image.new("RGB", (1024, 768), "#e9e8e3")
        left = (1024 - image.width) // 2
        top = (768 - image.height) // 2
        canvas.paste(image, (left, top))
        canvas.save(destination, "WEBP", quality=64, method=6, optimize=True)

    archive = SOURCE / stroke / source.name
    archive.parent.mkdir(parents=True, exist_ok=True)
    if archive.exists():
        archive.unlink()
    source.replace(archive)

print(f"Optimized {len(list(PUBLIC.glob('*/*.webp')))} training stills.")
