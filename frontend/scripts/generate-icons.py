"""Regenerate PWA icons. Usage: pip install pillow && python scripts/generate-icons.py"""
from PIL import Image, ImageDraw

INDIGO = (79, 70, 229, 255)
WHITE = (255, 255, 255, 255)
OUT = "public/icons"


def glyph(size: int, scale: float) -> Image.Image:
    """Three sorted bars (a triage queue) centred within `scale` of the canvas."""
    ss = 4  # supersample for smooth edges
    s = size * ss
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    box = s * scale
    left = (s - box) / 2
    bar_h = box * 0.17
    gap = box * 0.15
    top = (s - (3 * bar_h + 2 * gap)) / 2
    for i, frac in enumerate((1.0, 0.72, 0.44)):
        y = top + i * (bar_h + gap)
        d.rounded_rectangle([left, y, left + box * frac, y + bar_h], radius=bar_h / 2, fill=WHITE)
    return img.resize((size, size), Image.LANCZOS)


def tile(size: int, radius_frac: float, scale: float) -> Image.Image:
    ss = 4
    s = size * ss
    bg = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    ImageDraw.Draw(bg).rounded_rectangle([0, 0, s, s], radius=int(s * radius_frac), fill=INDIGO)
    bg = bg.resize((size, size), Image.LANCZOS)
    bg.alpha_composite(glyph(size, scale))
    return bg


tile(192, 0.22, 0.5).save(f"{OUT}/icon-192.png")
tile(512, 0.22, 0.5).save(f"{OUT}/icon-512.png")
tile(512, 0.0, 0.38).save(f"{OUT}/icon-maskable-512.png")  # full bleed, glyph inside safe zone
tile(180, 0.0, 0.46).convert("RGB").save(f"{OUT}/apple-touch-icon.png")
tile(48, 0.22, 0.54).save("app/icon.png")
print("icons written")
