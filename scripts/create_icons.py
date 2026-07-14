from pathlib import Path
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets-source" / "icon-master.png"
OUTPUT = ROOT / "public" / "icons"

ORANGE = (204, 78, 14)
CREAM = (251, 250, 247)


def smoothstep(low: float, high: float, value: float) -> float:
    x = max(0.0, min(1.0, (value - low) / (high - low)))
    return x * x * (3.0 - 2.0 * x)


def flatten(source: Image.Image) -> Image.Image:
    source = source.convert("RGB")
    output = Image.new("RGB", source.size, ORANGE)
    pixels = []
    for red, green, blue in source.getdata():
        # The generated master is orange and off-white. The blue channel gives
        # a clean shape mask while retaining only edge anti-aliasing.
        mask = smoothstep(60, 205, blue)
        pixels.append(
            tuple(
                round(orange + (cream - orange) * mask)
                for orange, cream in zip(ORANGE, CREAM)
            )
        )
    output.putdata(pixels)
    return output


def save_size(image: Image.Image, name: str, size: int) -> None:
    resized = image.resize((size, size), Image.Resampling.LANCZOS)
    resized.save(OUTPUT / name, optimize=True)


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    original = Image.open(SOURCE)
    flattened = flatten(original)
    save_size(flattened, "icon-192.png", 192)
    save_size(flattened, "icon-512.png", 512)
    save_size(flattened, "icon-maskable-512.png", 512)
    save_size(flattened, "apple-touch-icon.png", 180)


if __name__ == "__main__":
    main()
