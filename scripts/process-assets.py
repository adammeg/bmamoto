"""Prépare les visuels produits à partir des photographies officielles BMA.

Usage : python scripts/process-assets.py
Dépendances : pillow, numpy, opencv-python (outils de build uniquement).

Génère des détourages transparents et des recadrages de détail dans
public/images/. Les fichiers sources d'origine ne sont jamais modifiés.
"""

from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "public" / "images"


def _alpha_cleanup(alpha: np.ndarray, box: tuple[int, int, int, int] | None = None) -> np.ndarray:
    """Ferme les petits trous et adoucit la bordure."""
    h, w = alpha.shape
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    alpha = cv2.morphologyEx(alpha, cv2.MORPH_CLOSE, kernel, iterations=3)
    alpha = cv2.morphologyEx(alpha, cv2.MORPH_OPEN, kernel, iterations=1)

    # Conserve la plus grande composante connexe (le véhicule).
    num, labels, stats, _ = cv2.connectedComponentsWithStats(alpha, 8)
    if num > 1:
        idx = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        alpha = np.where(labels == idx, 255, 0).astype(np.uint8)

    # Rebouchonne les zones intérieures (reflets clairs sur la carrosserie).
    inv = 255 - alpha
    ff = inv.copy()
    mask = np.zeros((h + 2, w + 2), np.uint8)
    for x in range(w):
        if ff[0, x] == 255:
            cv2.floodFill(ff, mask, (x, 0), 128)
        if ff[h - 1, x] == 255:
            cv2.floodFill(ff, mask, (x, h - 1), 128)
    for y in range(h):
        if ff[y, 0] == 255:
            cv2.floodFill(ff, mask, (0, y), 128)
        if ff[y, w - 1] == 255:
            cv2.floodFill(ff, mask, (w - 1, y), 128)
    alpha[ff == 255] = 255

    blurred = cv2.GaussianBlur(alpha, (0, 0), 1.0)
    return cv2.addWeighted(alpha, 0.65, blurred, 0.35, 0)


def key_light_background(
    src: Path,
    *,
    source_has_alpha: bool = False,
    top_clean: float = 0.0,
    bottom_clean: float = 0.22,
    pad: int = 20,
) -> Image.Image:
    """Détoure un véhicule sombre photographié sur fond studio clair.

    Le fond est retiré par propagation depuis les bords à travers les pixels
    clairs et peu saturés. Les reflets internes du véhicule sont préservés.
    """
    rgba = np.array(Image.open(src).convert("RGBA"))
    rgb = rgba[..., :3].astype(np.int16)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    sat = (mx - mn) / np.maximum(mx, 1)

    cand = ((lum > 105) & (sat < 0.30)).astype(np.uint8) * 255
    if source_has_alpha:
        cand[rgba[..., 3] < 200] = 255

    h, w = cand.shape
    ff = cand.copy()
    mask = np.zeros((h + 2, w + 2), np.uint8)
    for x in range(w):
        if ff[0, x] == 255:
            cv2.floodFill(ff, mask, (x, 0), 128)
        if ff[h - 1, x] == 255:
            cv2.floodFill(ff, mask, (x, h - 1), 128)
    for y in range(h):
        if ff[y, 0] == 255:
            cv2.floodFill(ff, mask, (0, y), 128)
        if ff[y, w - 1] == 255:
            cv2.floodFill(ff, mask, (w - 1, y), 128)

    alpha = np.where(ff == 128, 0, 255).astype(np.uint8)

    # Nettoyage local des reflets de sol / fond résiduels en bas et en haut.
    light_neutral = (lum > 100) & (sat < 0.28) & (rgba[..., 3] > 0)
    if bottom_clean > 0:
        alpha[int(h * (1 - bottom_clean)) :][light_neutral[int(h * (1 - bottom_clean)) :]] = 0
    if top_clean > 0:
        alpha[: int(h * top_clean)][light_neutral[: int(h * top_clean)]] = 0

    alpha = _alpha_cleanup(alpha)
    out = np.dstack([rgba[..., :3], alpha]).astype(np.uint8)
    img = Image.fromarray(out, "RGBA")

    a = np.array(img.getchannel("A"))
    ys, xs = np.where(a > 8)
    box = (
        max(int(xs.min()) - pad, 0),
        max(int(ys.min()) - pad, 0),
        min(int(xs.max()) + pad + 1, img.width),
        min(int(ys.max()) + pad + 1, img.height),
    )
    return img.crop(box)


def tdm_cutout(src: Path, pad: int = 16) -> Image.Image:
    """Détoure le TDM+ 125 de son visuel officiel et retire les ornements jaunes."""
    bgr = cv2.imread(str(src), cv2.IMREAD_COLOR)
    h, w = bgr.shape[:2]
    mask = np.zeros((h, w), np.uint8)
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(bgr, mask, (95, 195, 1060, 1050), bgd, fgd, 10, cv2.GC_INIT_WITH_RECT)
    alpha = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.int16)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    yellow = ((r > 175) & (g > 120) & (b < 130) & ((r - b) > 60) & ((g - b) > 30)) | (
        (lum > 170) & ((r - b) < 45)
    )
    alpha[yellow] = 0

    light_neutral = (lum > 100) & (np.abs(r - b) < 45)
    alpha[: int(h * 0.075)][light_neutral[: int(h * 0.075)]] = 0
    alpha[int(h * 0.80) :][light_neutral[int(h * 0.80) :]] = 0

    alpha = _alpha_cleanup(alpha)
    out = np.dstack([rgb.astype(np.uint8), alpha]).astype(np.uint8)
    img = Image.fromarray(out, "RGBA")

    a = np.array(img.getchannel("A"))
    ys, xs = np.where(a > 8)
    box = (
        max(int(xs.min()) - pad, 0),
        max(int(ys.min()) - pad, 0),
        min(int(xs.max()) + pad + 1, img.width),
        min(int(ys.max()) + pad + 1, img.height),
    )
    img = img.crop(box)

    # Finitions manuelles : retire les derniers fragments de fond clair
    # autour du pare-brise et du rétroviseur du visuel officiel TDM+.
    arr = np.array(img).astype(np.int16)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    lum2 = 0.299 * r + 0.587 * g + 0.114 * b
    sat2 = (np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)) / np.maximum(np.maximum(np.maximum(r, g), b), 1)
    yy, xx = np.mgrid[0 : img.height, 0 : img.width]
    top_bg = (
        (yy < 48)
        | ((yy < 72) & ((xx < 452) | ((xx > 558) & (xx < 632))))
        | ((yy < 94) & ((xx < 418) | ((xx > 558) & (xx < 620)) | (xx > 712)))
    )
    inner_bg = (xx > 430) & (xx < 624) & (yy >= 70) & (yy < 265) & (lum2 > 150) & (sat2 < 0.2)
    stand_bg = (xx > 540) & (xx < 790) & (yy > 820) & (yy < 960) & (lum2 > 92) & (sat2 < 0.25)
    alpha2 = arr[..., 3].copy()
    alpha2[top_bg | inner_bg | stand_bg] = 0
    arr[..., 3] = alpha2
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def trim(img: Image.Image, pad: int = 24) -> Image.Image:
    alpha = np.array(img.getchannel("A"))
    ys, xs = np.where(alpha > 8)
    if len(xs) == 0:
        return img
    box = (
        max(int(xs.min()) - pad, 0),
        max(int(ys.min()) - pad, 0),
        min(int(xs.max()) + pad + 1, img.width),
        min(int(ys.max()) + pad + 1, img.height),
    )
    return img.crop(box)


def save_png(img: Image.Image, out: Path, max_width: int) -> None:
    if img.width > max_width:
        ratio = max_width / img.width
        img = img.resize((max_width, round(img.height * ratio)), Image.LANCZOS)
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, "PNG", optimize=True)
    print(f"ecrit {out.relative_to(ROOT)} - {img.size}")


def save_jpg(img: Image.Image, out: Path, max_width: int, quality: int = 86) -> None:
    if img.width > max_width:
        ratio = max_width / img.width
        img = img.resize((max_width, round(img.height * ratio)), Image.LANCZOS)
    out.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(out, "JPEG", quality=quality, optimize=True, progressive=True)
    print(f"ecrit {out.relative_to(ROOT)} - {img.size}")


def main() -> None:
    fighter = IMAGES / "fighter-125"
    tdm = IMAGES / "tdm-plus-125"

    # --- BMA Fighter 125 -------------------------------------------------
    save_png(
        key_light_background(fighter / "fighter-clean-01.jpeg", bottom_clean=0.20),
        fighter / "fighter-cutout-front.png",
        1100,
    )
    save_png(
        key_light_background(fighter / "fighter-clean-02.jpeg", bottom_clean=0.24),
        fighter / "fighter-cutout-quarter.png",
        1300,
    )
    save_png(
        key_light_background(fighter / "fighter-transparent-side.png", source_has_alpha=True, bottom_clean=0.22),
        fighter / "fighter-cutout-side.png",
        1200,
    )

    # Recadrages éditoriaux dans les photographies studio (haute résolution).
    clean_front = Image.open(fighter / "fighter-clean-01.jpeg")
    clean_quarter = Image.open(fighter / "fighter-clean-02.jpeg")
    side_full = Image.open(fighter / "fighter-transparent-side.png")

    save_jpg(clean_front.crop((250, 290, 960, 830)), fighter / "detail-signature.jpg", 1200, 88)
    save_jpg(clean_front.crop((280, 850, 920, 1580)), fighter / "detail-front-wheel.jpg", 1200, 86)
    save_jpg(side_full.crop((160, 0, 830, 420)), fighter / "detail-cockpit.jpg", 1200, 86)
    save_jpg(side_full.crop((400, 300, 940, 600)), fighter / "detail-seat.jpg", 1200, 86)
    save_jpg(clean_quarter.crop((360, 0, 900, 480)), fighter / "detail-windscreen.jpg", 1100, 86)

    # Gros plans issus de la planche officielle (tableau de bord, éclairage).
    poster = Image.open(fighter / "fighter-01.jpg")
    save_jpg(poster.crop((58, 948, 286, 1118)), fighter / "detail-dashboard.jpg", 520, 90)
    save_jpg(poster.crop((308, 950, 540, 1118)), fighter / "detail-rear-light.jpg", 520, 90)
    save_jpg(poster.crop((562, 950, 796, 1118)), fighter / "detail-x-light.jpg", 520, 90)

    # --- BMA TDM+ 125 ----------------------------------------------------
    save_png(tdm_cutout(tdm / "tdm-plus-125.jpg"), tdm / "tdm-cutout.png", 1100)

    cbs = Image.open(tdm / "tdm-plus-125-cbs.jpg")
    save_jpg(cbs.crop((0, 300, 740, 1130)), tdm / "detail-cbs.jpg", 1100, 86)


if __name__ == "__main__":
    main()
