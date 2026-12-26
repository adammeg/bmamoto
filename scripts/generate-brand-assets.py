"""
Génération des visuels de marque et des images Open Graph (PIL).

Usage :
    python scripts/generate-brand-assets.py

Prérequis : Pillow, polices Windows (Segoe UI, Segoe UI Bold, Consolas).
Les photographies sources proviennent de public/images/{fighter-125,tdm-plus-125}.
Ce script est idempotent : il écrase les fichiers générés.
"""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
FONTS_DIR = Path("C:/Windows/Fonts")

RED = (225, 6, 0)
DEEP = (3, 3, 3)
CARBON = (8, 8, 8)
BONE = (245, 245, 245)
PAPER = (236, 234, 228)
INK = (11, 11, 11)

FIGHTER_QUARTER = PUBLIC / "images/fighter-125/fighter-cutout-quarter.png"
FIGHTER_FRONT = PUBLIC / "images/fighter-125/fighter-cutout-front.png"
TDM_CUTOUT = PUBLIC / "images/tdm-plus-125/tdm-cutout.png"

W, H = 1200, 630


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    candidates = {
        "bold": ["segoeuib.ttf", "arialbd.ttf"],
        "regular": ["segoeui.ttf", "arial.ttf"],
        "mono": ["consola.ttf", "cour.ttf"],
        "monobold": ["consolab.ttf", "courbd.ttf"],
    }[name]
    for filename in candidates:
        path = FONTS_DIR / filename
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def vertical_gradient(size: tuple[int, int], top: tuple[int, int, int], bottom: tuple[int, int, int]) -> Image.Image:
    width, height = size
    base = Image.new("RGB", (1, height))
    for y in range(height):
        t = y / max(1, height - 1)
        base.putpixel(
            (0, y),
            tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3)),
        )
    return base.resize((width, height))


def add_glow(image: Image.Image, center: tuple[int, int], radius: int, color: tuple[int, int, int], strength: float) -> None:
    """Halo radial additif doux derrière le véhicule."""
    glow = Image.new("RGB", image.size, (0, 0, 0))
    draw = ImageDraw.Draw(glow)
    steps = 28
    for i in range(steps, 0, -1):
        t = i / steps
        r = int(radius * t)
        alpha = strength * (1 - t) ** 2.2
        value = tuple(round(c * alpha) for c in color)
        draw.ellipse((center[0] - r, center[1] - r, center[0] + r, center[1] + r), fill=value)
    glow = glow.filter(ImageFilter.GaussianBlur(radius * 0.08))
    blended = Image.blend(image, Image.new("RGB", image.size, (0, 0, 0)), 0)
    pixels = image.load()
    gpixels = glow.load()
    bpixels = blended.load()
    for y in range(image.height):
        for x in range(image.width):
            r, g, b = pixels[x, y]
            gr, gg, gb = gpixels[x, y]
            bpixels[x, y] = (min(255, r + gr), min(255, g + gg), min(255, b + gb))
    image.paste(blended)


def add_grid(image: Image.Image, color: tuple[int, int, int], step: int = 60, alpha: float = 0.07) -> None:
    overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    a = round(255 * alpha)
    for x in range(0, image.width, step):
        draw.line((x, 0, x, image.height), fill=(*color, a), width=1)
    for y in range(0, image.height, step):
        draw.line((0, y, image.width, y), fill=(*color, a), width=1)
    # Fondu radial : la grille s'efface sur les bords.
    mask = Image.new("L", image.size, 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.ellipse((-180, -200, image.width + 120, image.height + 200), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(110))
    alpha_channel = overlay.getchannel("A")
    from PIL import ImageChops

    overlay.putalpha(ImageChops.multiply(alpha_channel, mask))
    image.paste(overlay, (0, 0), overlay)


def draw_mark(draw: ImageDraw.ImageDraw, x: float, y: float, size: float, color: tuple[int, int, int]) -> None:
    """Reproduit le chevron BMA (viewBox 44×44) à l'échelle demandée."""
    scale = size / 44.0

    def p(px: float, py: float) -> tuple[float, float]:
        return (x + px * scale, y + py * scale)

    # Chevron principal (tracé épais à joints vifs).
    outer = [p(5, 39), p(22, 6), p(39, 39)]
    width = max(1, round(4.6 * scale))
    draw.line([outer[0], outer[1], outer[2]], fill=color, width=width, joint="curve")
    # Apex intérieur rouge.
    draw.polygon([p(22, 22.5), p(31.6, 39), p(12.4, 39)], fill=RED)
    # Encoche sombre.
    draw.line([p(19.1, 39), p(22, 33.1), p(24.9, 39)], fill=(8, 8, 8), width=max(1, round(1.6 * scale)))


def draw_wordmark(image: Image.Image, x: int, y: int, ink: tuple[int, int, int], mark_size: int = 64, text_size: int = 36) -> int:
    draw = ImageDraw.Draw(image)
    draw_mark(draw, x, y, mark_size, ink)
    tx = x + mark_size + 16
    bold = font("bold", text_size)
    bbox = draw.textbbox((0, 0), "BMA", font=bold)
    bma_height = bbox[3] - bbox[1]
    bma_width = draw.textlength("BMA", font=bold)
    mono = font("mono", max(11, round(text_size * 0.32)))
    mono_bbox = draw.textbbox((0, 0), "MOTOS", font=mono)
    mono_height = mono_bbox[3] - mono_bbox[1]
    group_height = bma_height + 7 + mono_height
    top = y + (mark_size - group_height) / 2
    draw.text((tx, top - bbox[1]), "BMA", font=bold, fill=ink)
    dot_r = max(4, round(text_size * 0.15))
    dot_cx = tx + bma_width + dot_r + 5
    dot_cy = top + bma_height - dot_r - 1
    draw.ellipse((dot_cx - dot_r, dot_cy - dot_r, dot_cx + dot_r, dot_cy + dot_r), fill=RED)
    # « MOTOS » lettré à la main pour un interlettrage régulier.
    label = "MOTOS"
    spacing = max(3, round(text_size * 0.22))
    cursor = tx + 1
    mono_top = top + bma_height + 7 - mono_bbox[1]
    for character in label:
        draw.text((cursor, mono_top), character, font=mono, fill=ink)
        cursor += draw.textlength(character, font=mono) + spacing
    return int(cursor)


def paste_contain(canvas: Image.Image, source: Path, box: tuple[int, int, int, int]) -> None:
    image = Image.open(source).convert("RGBA")
    x0, y0, x1, y1 = box
    max_w, max_h = x1 - x0, y1 - y0
    ratio = min(max_w / image.width, max_h / image.height)
    new_size = (round(image.width * ratio), round(image.height * ratio))
    image = image.resize(new_size, Image.LANCZOS)
    px = x0 + (max_w - new_size[0]) // 2
    py = y0 + (max_h - new_size[1]) // 2
    # Ombre douce sous le véhicule.
    shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    cy = py + new_size[1] * 0.94
    shadow_draw.ellipse(
        (px + new_size[0] * 0.14, cy - 18, px + new_size[0] * 0.86, cy + 22),
        fill=(0, 0, 0, 170),
    )
    shadow = shadow.filter(ImageFilter.GaussianBlur(22))
    canvas.paste(shadow, (0, 0), shadow)
    canvas.paste(image, (px, py), image)


def kicker(draw: ImageDraw.ImageDraw, x: int, y: int, text: str, color: tuple[int, int, int], line_color: tuple[int, int, int] = RED) -> None:
    draw.rectangle((x, y + 6, x + 30, y + 8), fill=line_color)
    draw.text((x + 42, y), text.upper(), font=font("monobold", 17), fill=color)


def chips(draw: ImageDraw.ImageDraw, x: int, y: int, items: list[str], fg: tuple[int, int, int], border: tuple[int, int, int], max_width: int) -> None:
    mono = font("monobold", 16)
    cursor_x, cursor_y = x, y
    for item in items:
        label = item.upper()
        width = round(draw.textlength(label, font=mono)) + 30
        if cursor_x + width > x + max_width:
            cursor_x = x
            cursor_y += 44
        draw.rectangle((cursor_x, cursor_y, cursor_x + width, cursor_y + 34), outline=border, width=1)
        draw.text((cursor_x + 15, cursor_y + 8), label, font=mono, fill=fg)
        cursor_x += width + 10


def finish_opengraph(image: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.convert("RGB").save(path, "JPEG", quality=90, optimize=True, progressive=True)
    print(f"écrit {path.relative_to(ROOT)} ({image.size[0]}×{image.size[1]})")


def make_home_og() -> None:
    image = vertical_gradient((W, H), (11, 12, 14), (3, 3, 3))
    add_grid(image, BONE, 60, 0.06)
    add_glow(image, (870, 310), 360, (225, 6, 0), 0.30)
    add_glow(image, (860, 300), 300, (130, 140, 155), 0.18)

    paste_contain(image, FIGHTER_QUARTER, (610, 60, 1180, 600))

    draw = ImageDraw.Draw(image)
    draw_wordmark(image, 72, 54, BONE)
    draw.text((W - 72 - draw.textlength("BEST MOTO ADVANCED", font=font("monobold", 16)), 74), "BEST MOTO ADVANCED", font=font("monobold", 16), fill=(245, 245, 245, 160))

    kicker(draw, 72, 196, "BMA Fighter 125", (245, 245, 245))
    display = font("bold", 94)
    draw.text((68, 232), "UN DESIGN", font=display, fill=BONE)
    draw.text((68, 328), "QUI IMPOSE.", font=display, fill=BONE)
    draw.text((72, 452), "Une nouvelle vision de la mobilité.", font=font("regular", 25), fill=(200, 202, 206))

    chips(draw, 72, 520, ["125 cc", "Scooter", "Signature LED en X"], (222, 224, 228), (92, 96, 102), 520)

    draw.rectangle((0, H - 8, W, H), fill=RED)
    finish_opengraph(image, PUBLIC / "og/bma-og.jpg")


def make_fighter_og() -> None:
    image = vertical_gradient((W, H), (12, 13, 16), (4, 4, 5))
    add_grid(image, BONE, 60, 0.05)
    add_glow(image, (880, 320), 370, (225, 6, 0), 0.28)
    add_glow(image, (870, 310), 300, (140, 150, 165), 0.16)

    paste_contain(image, FIGHTER_QUARTER, (600, 55, 1180, 600))

    draw = ImageDraw.Draw(image)
    draw_wordmark(image, 72, 54, BONE)
    kicker(draw, 72, 190, "Best Moto Advanced", (245, 245, 245))
    display = font("bold", 92)
    draw.text((68, 226), "BMA", font=display, fill=BONE)
    draw.text((68, 320), "FIGHTER 125", font=display, fill=BONE)
    draw.text((72, 446), "Un design qui impose.", font=font("regular", 27), fill=(202, 205, 210))
    chips(draw, 72, 512, ["125 cc", "Scooter", "Signature LED en X"], (222, 224, 228), (92, 96, 102), 540)
    draw.rectangle((0, H - 8, W, H), fill=RED)
    finish_opengraph(image, PUBLIC / "og/fighter-125.jpg")


def make_tdm_og() -> None:
    image = vertical_gradient((W, H), (243, 241, 236), (224, 220, 211))
    add_grid(image, INK, 60, 0.045)
    add_glow(image, (880, 310), 380, (120, 116, 108), 0.14)

    paste_contain(image, TDM_CUTOUT, (590, 70, 1180, 600))

    draw = ImageDraw.Draw(image)
    draw_wordmark(image, 72, 54, INK)
    kicker(draw, 72, 190, "Le quotidien, en mieux", INK)
    display = font("bold", 92)
    draw.text((68, 226), "BMA", font=display, fill=INK)
    draw.text((68, 320), "TDM+ 125", font=display, fill=INK)
    draw.text(
        (72, 446),
        "Freinage double disque CBS, LED, port USB.",
        font=font("regular", 25),
        fill=(70, 68, 64),
    )
    chips(draw, 72, 506, ["125 cc", "Double disque CBS", "LED", "Compteur digital", "USB charge rapide"], INK, (150, 145, 136), 540)
    draw.rectangle((0, H - 8, W, H), fill=RED)
    finish_opengraph(image, PUBLIC / "og/tdm-plus-125.jpg")


def make_logo_png() -> None:
    size = 512
    image = Image.new("RGB", (size, size), CARBON)
    draw = ImageDraw.Draw(image)
    # Halo rouge discret.
    add_glow(image, (256, 400), 240, (225, 6, 0), 0.16)
    draw = ImageDraw.Draw(image)
    draw_mark(draw, 170, 78, 172, BONE)

    bold = font("bold", 112)
    text = "BMA"
    text_width = draw.textlength(text, font=bold)
    dot_radius = 10
    total_width = text_width + 28 + dot_radius * 2 + 8
    start_x = (size - total_width) / 2
    draw.text((start_x, 272), text, font=bold, fill=BONE)
    draw.ellipse(
        (start_x + text_width + 16, 356, start_x + text_width + 16 + dot_radius * 2, 356 + dot_radius * 2),
        fill=RED,
    )
    mono = font("mono", 34)
    label = "M O T O S"
    draw.text(((size - draw.textlength(label, font=mono)) / 2, 414), label, font=mono, fill=(176, 180, 186))
    out = PUBLIC / "brand/bma-logo.png"
    out.parent.mkdir(parents=True, exist_ok=True)
    image.save(out, "PNG", optimize=True)
    print(f"écrit {out.relative_to(ROOT)} ({size}×{size})")


def make_apple_icon() -> None:
    size = 180
    scale = 2
    work = size * scale
    image = Image.new("RGBA", (work, work), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((0, 0, work - 1, work - 1), radius=round(38 * scale), fill=(*CARBON, 255))
    draw_mark(draw, work * 0.2, work * 0.2, work * 0.6, BONE)
    image = image.resize((size, size), Image.LANCZOS)
    out = ROOT / "src/app/apple-icon.png"
    image.save(out, "PNG", optimize=True)
    print(f"écrit {out.relative_to(ROOT)} ({size}×{size})")


def main() -> None:
    for path in (FIGHTER_QUARTER, TDM_CUTOUT):
        if not path.exists():
            raise SystemExit(f"Image source manquante : {path}")
    make_home_og()
    make_fighter_og()
    make_tdm_og()
    make_logo_png()
    make_apple_icon()


if __name__ == "__main__":
    main()
