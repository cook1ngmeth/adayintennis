import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def main() -> None:
    parser = argparse.ArgumentParser(description="Compose the source and implementation lesson screenshots for visual QA.")
    parser.add_argument("source", type=Path)
    parser.add_argument("implementation", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()

    size = (390, 844)
    gutter = 24
    label_height = 44
    background = "#F1F0EC"
    canvas = Image.new("RGB", (size[0] * 2 + gutter, size[1] + label_height), background)
    draw = ImageDraw.Draw(canvas)
    font = ImageFont.load_default(size=16)

    for index, (label, path) in enumerate((("SELECTED DESIGN", args.source), ("IMPLEMENTATION", args.implementation))):
        image = Image.open(path).convert("RGB").resize(size, Image.Resampling.LANCZOS)
        x = index * (size[0] + gutter)
        canvas.paste(image, (x, label_height))
        draw.text((x + 12, 14), label, fill="#242424", font=font)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(args.output, optimize=True)


if __name__ == "__main__":
    main()
