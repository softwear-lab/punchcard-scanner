#!/usr/bin/env python3
"""
End-to-end Playwright regression suite for Punchcard Scanner.

Covers:
  1. Multi-strategy Auto-Detect (card contour, grid frame, hi-res border snap)
     and automatic grid dimension estimation (Columns x Rows) across 10
     synthetically generated fixtures:
       - Tall off-center punchcard on textured dark wood (10x20)
       - Perspective-tilted punchcard with strong lighting gradient (12x16)
       - White-page cross-stitch chart with printed header bar (20x20)
       - Shadowed crochet filet chart (15x15)
       - Brother 24x60 Fair Isle repeating 8-row diamond punchcard (24x60)
       - Blank unpunched card (must preserve existing Cols/Rows)
       - Irregular non-repeating punchcard (18x30)
       - Cross-stitch chart with thick 10-cell major gridlines (32x24)
       - Rectangular knit-gauge punchcard (24x40)
       - Dense fine-grid chart (~5px/cell, 2px frame, slight tilt, footer, 89x149)
  2. Post-detection manual editing of Columns & Rows
  3. Edit Mode pixel toggle, Undo / Redo, and Reset to Scan
  4. View switcher (Split / Source / Preview) & theme toggle
  5. Embedded hub mode (?embed=1) & postMessage theme sync

Requirements:
  pip install pillow playwright
  playwright install chromium

Usage:
  python3 tests/test_scanner.py
  python3 tests/test_scanner.py --image /path/to/chart.jpg --mode cross_stitch --expect 89x149
"""

import argparse
import http.server
import math
import os
import random
import socketserver
import sys
import tempfile
import threading
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parent.parent


# ---------------------------------------------------------------------------
# Synthetic Test Fixture Generators
# ---------------------------------------------------------------------------

def make_tall_punchcard(out_dir: str):
    W, H = 600, 800
    img = Image.new("RGB", (W, H), (52, 42, 36))
    px = img.load()
    for y in range(H):
        for x in range(W):
            grain = int(8 * math.sin(y * 0.12 + math.sin(x * 0.03) * 3))
            px[x, y] = (max(0, 52 + grain), max(0, 42 + grain), max(0, 36 + grain))
    draw = ImageDraw.Draw(img)
    x0, y0, x1, y1 = 210, 60, 440, 730
    draw.rectangle([x0, y0, x1, y1], fill=(238, 228, 200))
    for r in range(20):
        for c in range(10):
            if (r + c) % 3 == 0:
                cx = x0 + (c + 0.5) * (x1 - x0) / 10
                cy = y0 + (r + 0.5) * (y1 - y0) / 20
                draw.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=(45, 38, 32))
    path = os.path.join(out_dir, "case1_tall_punchcard.png")
    img.save(path)
    return ("Tall Off-Center Punchcard (10x20)", "punchcard", path, (10, 20))


def make_tilted_shadow_card(out_dir: str):
    W, H = 700, 700
    img = Image.new("RGB", (W, H), (40, 48, 56))
    draw = ImageDraw.Draw(img)
    tl, tr, br, bl = (190, 95), (495, 130), (540, 610), (140, 575)
    draw.polygon([tl, tr, br, bl], fill=(242, 236, 224))
    for r in range(16):
        for c in range(12):
            if (r * 3 + c) % 4 == 0:
                u = (c + 0.5) / 12
                v = (r + 0.5) / 16
                tx = tl[0] * (1 - u) + tr[0] * u
                ty = tl[1] * (1 - u) + tr[1] * u
                bx = bl[0] * (1 - u) + br[0] * u
                by = bl[1] * (1 - u) + br[1] * u
                cx = tx * (1 - v) + bx * v
                cy = ty * (1 - v) + by * v
                draw.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=(35, 42, 48))
    px = img.load()
    for y in range(H):
        for x in range(W):
            shade = 0.72 + 0.28 * (x / W)
            r, g, b = px[x, y]
            px[x, y] = (int(r * shade), int(g * shade), int(b * shade))
    path = os.path.join(out_dir, "case2_tilted_shadow.png")
    img.save(path)
    return ("Tilted Shadowed Card (12x16)", "punchcard", path, (12, 16))


def make_cross_stitch_grid(out_dir: str):
    W, H = 640, 640
    img = Image.new("RGB", (W, H), (248, 248, 246))
    draw = ImageDraw.Draw(img)
    draw.rectangle([80, 24, 340, 42], fill=(40, 40, 40))  # header bar outside grid
    x0, y0, x1, y1 = 90, 110, 550, 570
    cols, rows = 20, 20
    for c in range(cols + 1):
        x = x0 + round(c * (x1 - x0) / cols)
        draw.line([(x, y0), (x, y1)], fill=(30, 30, 30), width=2 if c % 5 == 0 else 1)
    for r in range(rows + 1):
        y = y0 + round(r * (y1 - y0) / rows)
        draw.line([(x0, y), (x1, y)], fill=(30, 30, 30), width=2 if r % 5 == 0 else 1)
    for r in range(rows):
        for c in range(cols):
            if (r - 10) ** 2 + (c - 10) ** 2 < 45:
                cx0 = x0 + c * (x1 - x0) / cols + 4
                cy0 = y0 + r * (y1 - y0) / rows + 4
                cx1 = x0 + (c + 1) * (x1 - x0) / cols - 4
                cy1 = y0 + (r + 1) * (y1 - y0) / rows - 4
                draw.line([(cx0, cy0), (cx1, cy1)], fill=(20, 20, 20), width=2)
                draw.line([(cx1, cy0), (cx0, cy1)], fill=(20, 20, 20), width=2)
    path = os.path.join(out_dir, "case3_cross_stitch.png")
    img.save(path)
    return ("Cross Stitch Grid (20x20)", "cross_stitch", path, (20, 20))


def make_filet_shadow_grid(out_dir: str):
    W, H = 600, 600
    img = Image.new("RGB", (W, H), (242, 240, 232))
    draw = ImageDraw.Draw(img)
    x0, y0, x1, y1 = 75, 85, 525, 535
    cols, rows = 15, 15
    for r in range(rows):
        for c in range(cols):
            if (r + c) % 2 == 0 and 2 <= r <= 12 and 2 <= c <= 12:
                cx0 = x0 + round(c * (x1 - x0) / cols)
                cy0 = y0 + round(r * (y1 - y0) / rows)
                cx1 = x0 + round((c + 1) * (x1 - x0) / cols)
                cy1 = y0 + round((r + 1) * (y1 - y0) / rows)
                draw.rectangle([cx0, cy0, cx1, cy1], fill=(25, 25, 25))
    for c in range(cols + 1):
        x = x0 + round(c * (x1 - x0) / cols)
        draw.line([(x, y0), (x, y1)], fill=(60, 60, 60), width=1)
    for r in range(rows + 1):
        y = y0 + round(r * (y1 - y0) / rows)
        draw.line([(x0, y), (x1, y)], fill=(60, 60, 60), width=1)
    px = img.load()
    for y in range(H):
        for x in range(W):
            shade = 0.78 + 0.22 * (1 - (x + y) / (W + H))
            r, g, b = px[x, y]
            px[x, y] = (int(r * shade), int(g * shade), int(b * shade))
    path = os.path.join(out_dir, "case4_filet_shadow.png")
    img.save(path)
    return ("Crochet Filet Grid (15x15)", "filet", path, (15, 15))


def make_brother_24x60(out_dir: str):
    W, H = 600, 1000
    img = Image.new("RGB", (W, H), (32, 36, 44))
    draw = ImageDraw.Draw(img)
    x0, y0, x1, y1 = 156, 80, 444, 800
    draw.rectangle([x0, y0, x1, y1], fill=(240, 232, 210))
    cols, rows = 24, 60
    for r in range(rows):
        for c in range(cols):
            if (abs((c % 8) - 4) + abs((r % 8) - 4)) in (2, 3):
                cx = x0 + (c + 0.5) * (x1 - x0) / cols
                cy = y0 + (r + 0.5) * (y1 - y0) / rows
                draw.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], fill=(30, 34, 42))
    path = os.path.join(out_dir, "case5_brother_24x60.png")
    img.save(path)
    return ("Brother 24x60 Fair Isle", "punchcard", path, (24, 60))


def make_blank_card(out_dir: str):
    W, H = 500, 600
    img = Image.new("RGB", (W, H), (35, 38, 46))
    draw = ImageDraw.Draw(img)
    draw.rectangle([100, 80, 400, 520], fill=(238, 232, 218))
    path = os.path.join(out_dir, "case6_blank_card.png")
    img.save(path)
    return ("Blank Unpunched Card (keep 99x99)", "punchcard", path, (99, 99))


def make_irregular_punchcard(out_dir: str):
    random.seed(42)
    W, H = 600, 820
    img = Image.new("RGB", (W, H), (45, 42, 38))
    draw = ImageDraw.Draw(img)
    x0, y0, x1, y1 = 120, 80, 480, 740
    draw.rectangle([x0, y0, x1, y1], fill=(242, 236, 224))
    cols, rows = 18, 30
    for r in range(rows):
        for c in range(cols):
            if ((r * 7 + c * 13 + (r ^ c) * 3) % 11) in (0, 2, 5):
                cx = x0 + (c + 0.5) * (x1 - x0) / cols
                cy = y0 + (r + 0.5) * (y1 - y0) / rows
                draw.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=(34, 32, 30))
    path = os.path.join(out_dir, "case7_sparse_18x30.png")
    img.save(path)
    return ("Irregular Punchcard (18x30)", "punchcard", path, (18, 30))


def make_major10_cross_stitch(out_dir: str):
    W, H = 760, 620
    img = Image.new("RGB", (W, H), (248, 248, 248))
    draw = ImageDraw.Draw(img)
    x0, y0, x1, y1 = 60, 70, 700, 550
    cols, rows = 32, 24
    cw = (x1 - x0) / cols
    ch = (y1 - y0) / rows
    for r in range(rows):
        for c in range(cols):
            if (c - 16) ** 2 / 64 + (r - 12) ** 2 / 36 < 1.0 and ((r + c) % 2 == 0):
                draw.rectangle(
                    [x0 + c * cw, y0 + r * ch, x0 + (c + 1) * cw, y0 + (r + 1) * ch],
                    fill=(180, 60, 70),
                )
    for c in range(cols + 1):
        x = round(x0 + c * cw)
        w = 3 if (c % 10 == 0 or c == cols) else 1
        draw.line([(x, y0), (x, y1)], fill=(20, 20, 20) if w > 1 else (120, 120, 120), width=w)
    for r in range(rows + 1):
        y = round(y0 + r * ch)
        w = 3 if (r % 10 == 0 or r == rows) else 1
        draw.line([(x0, y), (x1, y)], fill=(20, 20, 20) if w > 1 else (120, 120, 120), width=w)
    path = os.path.join(out_dir, "case8_cross_32x24_major10.png")
    img.save(path)
    return ("Cross Stitch w/ 10x Major (32x24)", "cross_stitch", path, (32, 24))


def make_rect_gauge_card(out_dir: str):
    W, H = 640, 720
    img = Image.new("RGB", (W, H), (30, 34, 40))
    draw = ImageDraw.Draw(img)
    x0, y0 = 104, 100
    x1, y1 = x0 + 24 * 18, y0 + 40 * 13
    draw.rectangle([x0, y0, x1, y1], fill=(238, 228, 205))
    cols, rows = 24, 40
    for r in range(rows):
        for c in range(cols):
            if ((c + r) % 4 == 0) or ((c - r) % 6 == 0):
                cx = x0 + (c + 0.5) * (x1 - x0) / cols
                cy = y0 + (r + 0.5) * (y1 - y0) / rows
                draw.ellipse([cx - 4, cy - 3.5, cx + 4, cy + 3.5], fill=(28, 30, 35))
    path = os.path.join(out_dir, "case9_rect_gauge_24x40.png")
    img.save(path)
    return ("Rect Gauge Punchcard (24x40)", "punchcard", path, (24, 40))


def make_dense_fine_grid_89x149(out_dir: str):
    """Synthetic dense ~5px/cell chart mimicking a scanned alphabet chart page."""
    W, H = 640, 830
    img = Image.new("RGB", (W, H), (254, 254, 254))
    draw = ImageDraw.Draw(img)
    cols, rows = 89, 149
    pitch = 4.92
    x0, y0 = 106.0, 22.0
    x1, y1 = x0 + cols * pitch, y0 + rows * pitch

    # Draw 1px interior gridlines + slightly darker 10-cell major lines
    for c in range(1, cols):
        x = round(x0 + c * pitch)
        col = (60, 60, 60) if c % 10 == 0 else (130, 130, 130)
        draw.line([(x, round(y0)), (x, round(y1))], fill=col, width=1)
    for r in range(1, rows):
        y = round(y0 + r * pitch)
        col = (60, 60, 60) if r % 10 == 0 else (130, 130, 130)
        draw.line([(round(x0), y), (round(x1), y)], fill=col, width=1)

    # Outer 2px black chart border
    draw.rectangle([round(x0), round(y0), round(x1), round(y1)], outline=(25, 25, 25), width=2)

    # Sparse letter-like blocks of tiny center marks inside cells
    for block_c in range(5):
        for block_r in range(8):
            bc = 6 + block_c * 16
            br = 6 + block_r * 17
            for dr in range(9):
                for dc in range(9):
                    if dr in (0, 8) or dc in (0, 8) or dr == dc:
                        c = bc + dc
                        r = br + dr
                        if 0 <= c < cols and 0 <= r < rows:
                            cx = round(x0 + (c + 0.5) * pitch)
                            cy = round(y0 + (r + 0.5) * pitch)
                            draw.rectangle([cx - 1, cy - 1, cx + 1, cy + 1], fill=(55, 55, 55))

    # Small footer boxes below the chart (must be ignored by auto-detect)
    draw.rectangle([106, 765, 124, 782], outline=(40, 40, 40), width=1)
    draw.rectangle([295, 765, 313, 782], outline=(40, 40, 40), width=1)

    # Subtle 0.25-degree scan tilt
    img = img.rotate(0.25, resample=Image.BICUBIC, fillcolor=(254, 254, 254))
    path = os.path.join(out_dir, "case10_dense_fine_89x149.png")
    img.save(path)
    return ("Dense Fine-Grid Chart (89x149)", "cross_stitch", path, (89, 149))


def make_low_contrast_card(out_dir: str):
    """Dim, hazy low-contrast punchcard (desk=72, card=138, holes=98 -> range only 66)."""
    W, H = 560, 760
    img = Image.new("RGB", (W, H), (72, 74, 78))
    draw = ImageDraw.Draw(img)
    x0, y0, x1, y1 = 120, 80, 440, 680  # 320 x 600 -> 16x24
    draw.rectangle([x0, y0, x1, y1], fill=(138, 136, 132))
    cols, rows = 16, 24
    for r in range(rows):
        for c in range(cols):
            if (r + c) % 4 == 0:
                cx = x0 + (c + 0.5) * (x1 - x0) / cols
                cy = y0 + (r + 0.5) * (y1 - y0) / rows
                draw.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=(98, 96, 94))
    path = os.path.join(out_dir, "case11_low_contrast_16x24.png")
    img.save(path)
    return ("Low-Contrast Hazy Card (16x24)", "punchcard", path, (16, 24))


def make_extreme_shadow_card(out_dir: str):
    """Heavy directional shadow crossing threshold 128 (left paper=245, right paper=95)."""
    W, H = 600, 600
    img = Image.new("RGB", (W, H), (30, 34, 40))
    draw = ImageDraw.Draw(img)
    x0, y0, x1, y1 = 100, 100, 500, 500  # 400 x 400 -> 16x16
    draw.rectangle([x0, y0, x1, y1], fill=(245, 242, 236))
    cols, rows = 16, 16
    for r in range(rows):
        for c in range(cols):
            if (r + c) % 4 == 0:
                cx = x0 + (c + 0.5) * (x1 - x0) / cols
                cy = y0 + (r + 0.5) * (y1 - y0) / rows
                draw.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=(55, 55, 58))
    px = img.load()
    for y in range(H):
        for x in range(W):
            # Smooth strong shadow dropping from 1.0 on left to 0.38 on right
            t = max(0.0, min(1.0, (x - x0) / (x1 - x0)))
            shade = 1.0 - 0.62 * t
            r, g, b = px[x, y]
            px[x, y] = (int(r * shade), int(g * shade), int(b * shade))
    path = os.path.join(out_dir, "case12_extreme_shadow_16x16.png")
    img.save(path)
    return ("Extreme Shadow Card (16x16)", "punchcard", path, (16, 16))


def make_filet_gridless_disconnected(out_dir: str):
    """Gridless filet chart with disconnected corner ornaments and center motif (22x18)."""
    W, H = 640, 540
    img = Image.new("RGB", (W, H), (252, 252, 250))
    draw = ImageDraw.Draw(img)
    x0, y0, cols, rows, cell = 90, 80, 22, 18, 20
    for r in range(rows):
        for c in range(cols):
            fill = False
            if (r in (0, 1, rows - 2, rows - 1)) and (c in (0, 1, cols - 2, cols - 1)):
                fill = True
            if 4 <= r <= 13 and 5 <= c <= 16 and abs(c - 10.5) + abs(r - 8.5) <= 5.5 and not (abs(c - 10.5) <= 1.5 and abs(r - 8.5) <= 1.5):
                fill = True
            if r in (8, 9) and c in (1, 2, cols - 3, cols - 2):
                fill = True
            if fill:
                draw.rectangle([x0 + c * cell, y0 + r * cell, x0 + (c + 1) * cell - 1, y0 + (r + 1) * cell - 1], fill=(25, 25, 25))
    path = os.path.join(out_dir, "case13_filet_gridless_disconnected.png")
    img.save(path)
    return ("Filet Gridless Disconnected (22x18)", "filet", path, (22, 18))


def make_filet_gridless_concentric(out_dir: str):
    """Gridless concentric filet pattern with mix of 1-cell & 2-cell walls (24x24)."""
    W, H = 640, 640
    img = Image.new("RGB", (W, H), (255, 255, 255))
    draw = ImageDraw.Draw(img)
    cols, rows, cell = 24, 24, 20
    for r in range(rows):
        for c in range(cols):
            if min(r, c, rows - 1 - r, cols - 1 - c) in (0, 3, 4, 7, 10):
                draw.rectangle([80 + c * cell, 80 + r * cell, 80 + (c + 1) * cell - 1, 80 + (r + 1) * cell - 1], fill=(20, 20, 20))
    path = os.path.join(out_dir, "case14_filet_gridless_concentric.png")
    img.save(path)
    return ("Filet Gridless Concentric (24x24)", "filet", path, (24, 24))


def make_filet_gridless_tilted(out_dir: str):
    """Gridless filet pattern rotated 3 degrees on white page (20x20)."""
    W, H = 640, 640
    img = Image.new("RGB", (W, H), (248, 248, 245))
    draw = ImageDraw.Draw(img)
    cols, rows, cell = 20, 20, 22
    for r in range(rows):
        for c in range(cols):
            if (r in (0, rows - 1) and c % 2 == 0) or (c in (0, cols - 1) and r % 2 == 0) or (abs(c - 9.5) + abs(r - 9.5) in (3, 4, 6)):
                draw.rectangle([100 + c * cell, 100 + r * cell, 100 + (c + 1) * cell - 1, 100 + (r + 1) * cell - 1], fill=(30, 30, 32))
    img = img.rotate(3.0, resample=Image.BICUBIC, fillcolor=(248, 248, 245))
    path = os.path.join(out_dir, "case15_filet_gridless_tilted.png")
    img.save(path)
    return ("Filet Gridless Tilted 3deg (20x20)", "filet", path, (20, 20))


def make_filet_dense_faint_grid(out_dir: str):
    """Dense solid-black filet chart (>60% filled) with faint gray gridlines (28x22)."""
    W, H = 720, 600
    img = Image.new("RGB", (W, H), (242, 238, 228))
    draw = ImageDraw.Draw(img)
    cols, rows, cell = 28, 22, 20
    x0, y0 = 80, 80
    for r in range(rows):
        for c in range(cols):
            is_open = ((c % 4 in (1, 2) and r % 4 in (1, 2)) and 2 <= r <= rows - 3 and 2 <= c <= cols - 3) or (abs(c - 14) + abs(r - 11) <= 3)
            if not is_open:
                draw.rectangle([x0 + c * cell, y0 + r * cell, x0 + (c + 1) * cell - 1, y0 + (r + 1) * cell - 1], fill=(35, 33, 30))
    for c in range(cols + 1):
        draw.line([(x0 + c * cell, y0), (x0 + c * cell, y0 + rows * cell)], fill=(190, 185, 178), width=1)
    for r in range(rows + 1):
        draw.line([(x0, y0 + r * cell), (x0 + cols * cell, y0 + r * cell)], fill=(190, 185, 178), width=1)
    path = os.path.join(out_dir, "case16_filet_dense_faintgrid.png")
    img.save(path)
    return ("Filet Dense Black+FaintGrid (28x22)", "filet", path, (28, 22))


def make_filet_gapped_squares(out_dir: str):
    """Gridless filet chart with slightly gapped individual squares (20x16)."""
    W, H = 560, 480
    img = Image.new("RGB", (W, H), (252, 252, 250))
    draw = ImageDraw.Draw(img)
    x0, y0, cols, rows, cell = 80, 80, 20, 16, 20
    for r in range(rows):
        for c in range(cols):
            if r in (0, rows - 1) or c in (0, cols - 1) or (abs(c - 9.5) + abs(r - 7.5) in (2.0, 3.0, 4.0)):
                draw.rectangle([x0 + c * cell + 2, y0 + r * cell + 2, x0 + (c + 1) * cell - 3, y0 + (r + 1) * cell - 3], fill=(30, 30, 32))
    path = os.path.join(out_dir, "case17_filet_gapped_squares.png")
    img.save(path)
    return ("Filet Gridless Gapped (20x16)", "filet", path, (20, 16))


def make_filet_ultrafine_160x240(out_dir: str):
    """Ultra-fine gridless filet tapestry (~1.75 px/cell native, 160x240) with 1-cell stripes & checkerboards."""
    cols, rows = 160, 240
    # Build ground-truth 1-bit grid (1 = black filled, 0 = white open)
    gt = [[1 for _ in range(cols)] for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            # Large white central medallion silhouette
            dx = (c - 80) / 52.0
            dy = (r - 110) / 70.0
            if dx * dx + dy * dy < 1.0:
                gt[r][c] = 0
            # 1-cell checkerboard shading band inside left cloak region
            if 55 <= r <= 155 and 35 <= c <= 70 and dx * dx + dy * dy < 0.92:
                gt[r][c] = (r + c) % 2
            # 1-cell alternating vertical pedestal stripes in bottom half
            if 175 <= r <= 225 and 40 <= c <= 120:
                gt[r][c] = c % 2
            # Crisp 1-cell horizontal water stripes at bottom-left
            if 228 <= r <= 237 and 6 <= c <= 35:
                gt[r][c] = r % 2
            # Small blocky title glyphs in top-right (1-cell stroke width)
            if 10 <= r <= 24 and 115 <= c <= 150:
                if (c - 115) % 9 in (0, 1) or (r in (10, 17, 24) and (c - 115) % 9 < 6):
                    gt[r][c] = 0

    # Render exact 1px-per-cell source, then resample smoothly to ~1.75 px/cell (280x420) on a 344x473 page
    raw = Image.new("L", (cols, rows), 255)
    rpx = raw.load()
    for r in range(rows):
        for c in range(cols):
            rpx[c, r] = 8 if gt[r][c] == 1 else 250
    scaled_w, scaled_h = 280, 420  # exact 1.75 px/cell (< 2.0 Nyquist!)
    chart = raw.resize((scaled_w, scaled_h), resample=Image.BILINEAR)

    page = Image.new("RGB", (344, 473), (255, 255, 255))
    page.paste(chart.convert("RGB"), (32, 26))
    # Tiny top-left catalog label (must be ignored by auto-detect)
    d = ImageDraw.Draw(page)
    d.rectangle([6, 6, 18, 11], fill=(90, 90, 90))

    path = os.path.join(out_dir, "case18_filet_ultrafine_160x240.png")
    page.save(path)
    return ("Filet Ultra-Fine Gridless (160x240)", "filet", path, (160, 240))



# ---------------------------------------------------------------------------
# Local HTTP Server Helper
# ---------------------------------------------------------------------------

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(REPO_ROOT), **kwargs)

    def log_message(self, format, *args):
        pass


def start_server():
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


# ---------------------------------------------------------------------------
# Test Runners
# ---------------------------------------------------------------------------

def _select_pattern_type(page, mode: str):
    empty_pill = page.locator(f".empty-pattern-pill[data-type='{mode}']")
    if empty_pill.count() > 0 and empty_pill.is_visible():
        empty_pill.click()
    else:
        page.click(f".pattern-type-option[data-type='{mode}']")


def _open_fine_tune(page):
    page.evaluate("""() => {
        const d = document.getElementById('fine-tune-details');
        if (d) d.open = true;
    }""")


def _set_stale_grid(page):
    page.evaluate("""() => {
        const c = document.getElementById('digi-cols');
        const r = document.getElementById('digi-rows');
        if (c) c.value = '99';
        if (r) r.value = '99';
    }""")


def run_single_image(image_path: str, mode: str, expected: tuple | None):
    httpd, port = start_server()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page(viewport={"width": 1440, "height": 900})
            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")
            _set_stale_grid(page)
            _select_pattern_type(page, mode)
            page.set_input_files("#digitizer-file-input", image_path)
            page.wait_for_timeout(600)
            got = (int(page.input_value("#digi-cols")), int(page.input_value("#digi-rows")))
            toast = page.inner_text("#toast .toast-message")
            print(f"Image: {image_path} | mode={mode} | GOT={got[0]}x{got[1]} | toast={toast!r}")
            browser.close()
            if expected and got != expected:
                print(f"FAIL: expected {expected[0]}x{expected[1]}, got {got[0]}x{got[1]}")
                return 1
            return 0
    finally:
        httpd.shutdown()


def run_suite():
    httpd, port = start_server()
    failures = []

    try:
        with tempfile.TemporaryDirectory(prefix="punchcard_tests_") as tmp_dir:
            cases = [
                make_tall_punchcard(tmp_dir),
                make_tilted_shadow_card(tmp_dir),
                make_cross_stitch_grid(tmp_dir),
                make_filet_shadow_grid(tmp_dir),
                make_brother_24x60(tmp_dir),
                make_blank_card(tmp_dir),
                make_irregular_punchcard(tmp_dir),
                make_major10_cross_stitch(tmp_dir),
                make_rect_gauge_card(tmp_dir),
                make_dense_fine_grid_89x149(tmp_dir),
                make_low_contrast_card(tmp_dir),
                make_filet_gridless_disconnected(tmp_dir),
                make_filet_gridless_concentric(tmp_dir),
                make_filet_gridless_tilted(tmp_dir),
                make_filet_dense_faint_grid(tmp_dir),
                make_filet_gapped_squares(tmp_dir),
                make_filet_ultrafine_160x240(tmp_dir),
                make_extreme_shadow_card(tmp_dir),  # keep last so shadow recovery check runs on it
            ]

            with sync_playwright() as p:
                browser = p.chromium.launch(headless=True)
                page = browser.new_page(viewport={"width": 1440, "height": 900}, accept_downloads=True)
                console_errors = []
                page.on("pageerror", lambda err: console_errors.append(str(err)))

                page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")
                assert not page.is_visible(".control-panel"), "Sidebar should be hidden in canvas-first empty state"
                assert page.is_visible("#empty-upload-stage"), "Centered empty upload stage should be visible before upload"
                assert not page.is_checked("#chk-auto-enhance"), "Auto-Enhance Contrast should be unchecked by default"
                print("[PASS] Canvas-first empty state & Auto-Enhance Contrast disabled by default")

                # 1. Auto-detect + grid dimension estimation across all 18 cases
                for name, ptype, path, (exp_cols, exp_rows) in cases:
                    _set_stale_grid(page)
                    _select_pattern_type(page, ptype)
                    page.set_input_files("#digitizer-file-input", path)
                    page.wait_for_timeout(500)
                    got_cols = int(page.input_value("#digi-cols"))
                    got_rows = int(page.input_value("#digi-rows"))
                    toast_msg = page.inner_text("#toast .toast-message")
                    ok = (got_cols == exp_cols and got_rows == exp_rows)
                    status = "PASS" if ok else "FAIL"
                    print(f"[{status}] {name:34s} | GT={exp_cols:2d}x{exp_rows:<3d} | GOT={got_cols:2d}x{got_rows:<3d} | toast={toast_msg!r}")
                    if not ok:
                        failures.append(f"{name}: expected {exp_cols}x{exp_rows}, got {got_cols}x{got_rows}")

                assert page.is_visible(".control-panel"), "Sidebar should reveal after upload"
                _open_fine_tune(page)

                # Verify Auto-Enhance Contrast cleanly recovers the 25% pattern on the extreme shadow card (last case)
                def preview_dark_ratio(cols_n, rows_n):
                    return page.evaluate("""([cn, rn]) => {
                        const c = document.getElementById('canvas-digitizer-preview');
                        const ctx = c.getContext('2d');
                        const d = ctx.getImageData(0, 0, c.width, c.height).data;
                        let dark = 0;
                        for (let r = 0; r < rn; r++) {
                            const py = Math.min(c.height - 1, Math.floor(((r + 0.5) / rn) * c.height));
                            for (let col = 0; col < cn; col++) {
                                const px = Math.min(c.width - 1, Math.floor(((col + 0.5) / cn) * c.width));
                                const idx = (py * c.width + px) * 4;
                                if (d[idx] < 60 && d[idx + 1] < 60 && d[idx + 2] < 60) dark++;
                            }
                        }
                        return dark / (cn * rn);
                    }""", [cols_n, rows_n])

                ratio_raw = preview_dark_ratio(16, 16)
                page.check("#chk-auto-enhance")
                page.wait_for_timeout(200)
                ratio_enhanced = preview_dark_ratio(16, 16)
                page.uncheck("#chk-auto-enhance")
                page.wait_for_timeout(200)
                if 0.22 <= ratio_enhanced <= 0.28 and abs(ratio_raw - 0.25) > 0.12:
                    print(f"[PASS] Auto-Enhance Contrast shadow recovery (enhanced={ratio_enhanced:.2%}, raw={ratio_raw:.2%})")
                else:
                    failures.append(f"Auto-Enhance shadow recovery unexpected: enhanced={ratio_enhanced:.2%}, raw={ratio_raw:.2%}")

                # Verify auto-pilot & Auto-Adjust Sliders recover dim low-contrast punchcard (Case 11) with Auto-Enhance OFF
                _select_pattern_type(page, "punchcard")
                page.set_input_files("#digitizer-file-input", cases[10][2])
                page.wait_for_timeout(450)
                dim_ratio_auto = preview_dark_ratio(16, 24)
                page.click("#btn-auto-tune")
                page.wait_for_timeout(200)
                dim_ratio = preview_dark_ratio(16, 24)
                dim_toast = page.inner_text("#toast .toast-message")
                if 0.22 <= dim_ratio_auto <= 0.28 and 0.22 <= dim_ratio <= 0.28:
                    print(f"[PASS] Auto-pilot & Auto-Adjust Sliders dim punchcard recovery ({dim_toast}, auto={dim_ratio_auto:.2%}, tune={dim_ratio:.2%})")
                else:
                    failures.append(f"Auto-Adjust Sliders dim punchcard failed: auto={dim_ratio_auto:.2%}, dark={dim_ratio:.2%}, toast={dim_toast!r}")

                # Also check Punchcard mode on Case 10 (dense fine grid) + Auto-Adjust Sliders across all 3 modes
                page.set_input_files("#digitizer-file-input", cases[9][2])
                page.wait_for_timeout(450)
                page.fill("#digi-cols", "24")
                page.fill("#digi-rows", "32")
                _select_pattern_type(page, "punchcard")
                page.click("#btn-auto-detect")
                page.wait_for_timeout(500)
                got_p = (int(page.input_value("#digi-cols")), int(page.input_value("#digi-rows")))
                ok_p = got_p == (89, 149)
                print(f"[{'PASS' if ok_p else 'FAIL'}] {'Dense Fine-Grid (Punchcard mode)':34s} | GT=89x149 | GOT={got_p[0]:2d}x{got_p[1]:<3d}")
                if not ok_p:
                    failures.append(f"Dense Fine-Grid (Punchcard mode): expected 89x149, got {got_p[0]}x{got_p[1]}")

                # Test Auto-Adjust Sliders in Punchcard, Cross Stitch, and Filet modes
                page.click("#btn-auto-tune")
                page.wait_for_timeout(200)
                tune_toast_p = page.inner_text("#toast .toast-message")
                rad_val = int(page.input_value("#digi-radius-slider"))
                assert "Auto-adjusted" in tune_toast_p and rad_val == 1, f"Unexpected punchcard auto-tune: {tune_toast_p!r}, rad={rad_val}"

                _select_pattern_type(page, "cross_stitch")
                page.click("#btn-auto-tune")
                page.wait_for_timeout(200)
                tune_toast_c = page.inner_text("#toast .toast-message")
                margin_val = int(page.input_value("#digi-margin-slider"))
                assert "Auto-adjusted" in tune_toast_c and margin_val >= 22, f"Unexpected cross-stitch auto-tune: {tune_toast_c!r}, margin={margin_val}"

                # On a gridless filet chart (Case 12), Auto-Adjust should pick a compact margin (12%)
                _select_pattern_type(page, "filet")
                page.set_input_files("#digitizer-file-input", cases[11][2])
                page.wait_for_timeout(450)
                page.click("#btn-auto-tune")
                page.wait_for_timeout(200)
                tune_toast_f = page.inner_text("#toast .toast-message")
                filet_margin = int(page.input_value("#digi-margin-slider"))
                assert "Auto-adjusted" in tune_toast_f and "Coverage" in tune_toast_f and filet_margin <= 14, f"Unexpected filet auto-tune: {tune_toast_f!r}, margin={filet_margin}"
                print(f"[PASS] Auto-Adjust Sliders across all 3 modes ({tune_toast_p} | {tune_toast_c} | {tune_toast_f})")

                # Verify ultra-fine 160x240 filet preserves 1-cell alternating vertical stripes cleanly
                _select_pattern_type(page, "filet")
                page.set_input_files("#digitizer-file-input", cases[16][2])
                page.wait_for_timeout(600)
                stripe_acc = page.evaluate("""() => {
                    const c = document.getElementById('canvas-digitizer-preview');
                    const ctx = c.getContext('2d');
                    const d = ctx.getImageData(0, 0, c.width, c.height).data;
                    let match = 0, total = 0;
                    for (let r = 180; r <= 220; r++) {
                        const py = Math.min(c.height - 1, Math.floor(((r + 0.5) / 240) * c.height));
                        for (let col = 45; col <= 115; col++) {
                            const px = Math.min(c.width - 1, Math.floor(((col + 0.5) / 160) * c.width));
                            const isDark = d[(py * c.width + px) * 4] < 128 ? 1 : 0;
                            if (isDark === (col % 2)) match++;
                            total++;
                        }
                    }
                    return match / total;
                }""")
                assert stripe_acc >= 0.95, f"Ultra-fine 1-cell stripe preservation too low: {stripe_acc:.2%}"
                print(f"[PASS] Ultra-fine 160x240 filet 1-cell stripe accuracy ({stripe_acc:.2%})")

                # 2. Manual adjustment of Columns & Rows after auto-detect
                page.fill("#digi-cols", "26")
                page.dispatch_event("#digi-cols", "input")
                page.fill("#digi-rows", "62")
                page.dispatch_event("#digi-rows", "input")
                page.wait_for_timeout(150)
                dim_note = page.inner_text("#export-dim-note")
                if page.input_value("#digi-cols") != "26" or page.input_value("#digi-rows") != "62" or "26" not in dim_note or "62" not in dim_note:
                    failures.append(f"Manual cols/rows edit failed: dim_note={dim_note!r}")
                else:
                    print("[PASS] Manual adjustment of cols/rows works cleanly after auto-detect")

                # 3. View switcher (Source / Preview / Split)
                page.click(".view-switch-btn[data-layout='source']")
                assert page.get_attribute("#visualizer-grid", "data-layout") == "source"
                page.click(".view-switch-btn[data-layout='preview']")
                assert page.get_attribute("#visualizer-grid", "data-layout") == "preview"
                page.click(".view-switch-btn[data-layout='split']")
                assert page.get_attribute("#visualizer-grid", "data-layout") == "split"
                print("[PASS] View switcher (Split / Source / Preview)")

                # 4. Edit Mode click + Undo / Redo + Reset to Scan
                preview_box = page.locator("#canvas-digitizer-preview").bounding_box()
                assert preview_box and preview_box["width"] > 10
                page.mouse.click(preview_box["x"] + preview_box["width"] * 0.5, preview_box["y"] + preview_box["height"] * 0.5)
                page.wait_for_timeout(150)
                assert not page.is_disabled("#btn-undo-edit"), "Undo should be enabled after edit"
                assert page.is_disabled("#digi-cols"), "Cols input should be locked in Edit Mode"
                assert page.is_disabled("#chk-auto-enhance"), "Auto-Enhance should be locked in Edit Mode"
                assert page.is_disabled("#btn-auto-tune"), "Auto-Adjust Sliders should be locked in Edit Mode"
                page.click("#btn-undo-edit")
                page.wait_for_timeout(100)
                assert not page.is_disabled("#btn-redo-edit"), "Redo should be enabled after Undo"
                page.click("#btn-redo-edit")
                page.wait_for_timeout(100)
                page.click("#btn-reset-scan")
                page.wait_for_timeout(150)
                assert not page.is_disabled("#digi-cols"), "Cols input should unlock after Reset to Scan"
                assert not page.is_disabled("#chk-auto-enhance"), "Auto-Enhance should unlock after Reset to Scan"
                assert not page.is_disabled("#btn-auto-tune"), "Auto-Adjust Sliders should unlock after Reset to Scan"
                print("[PASS] Edit Mode lock, Undo/Redo, and Reset to Scan")

                # 5. Theme toggle
                init_theme = page.evaluate("() => document.documentElement.getAttribute('data-theme')")
                page.click("#theme-toggle-btn")
                toggled_theme = page.evaluate("() => document.documentElement.getAttribute('data-theme')")
                assert toggled_theme != init_theme, f"Theme did not toggle from {init_theme}"
                print(f"[PASS] Theme toggle ({init_theme} -> {toggled_theme})")

                # 6. Rotate 90° + IndexedDB session persistence across reload + Remove clears session
                page.click("#btn-remove-file")
                page.wait_for_timeout(200)
                assert page.is_visible("#empty-upload-stage"), "Remove photo should return to empty stage"
                page.click("#btn-try-sample")
                page.wait_for_timeout(600)
                sample_cols = int(page.input_value("#digi-cols"))
                sample_rows = int(page.input_value("#digi-rows"))
                assert (sample_cols, sample_rows) == (24, 40), f"Sample punchcard expected 24x40, got {sample_cols}x{sample_rows}"
                print(f"[PASS] Try a sample punchcard auto-detected {sample_cols}x{sample_rows}")

                # Test 2-Tab Help Modal (? shortcut + tabs + Esc)
                page.locator("body").click(position={"x": 10, "y": 10})
                page.keyboard.press("?")
                page.wait_for_timeout(150)
                assert page.is_visible("#help-modal"), "'?' shortcut did not open Help modal"
                page.click(".help-tab-btn[data-help-tab='tips']")
                page.wait_for_timeout(100)
                assert page.is_visible("#help-panel-tips"), "Shortcuts & Tips tab did not activate"
                page.keyboard.press("Escape")
                page.wait_for_timeout(280)
                assert not page.is_visible("#help-modal"), "Esc did not close Help modal"
                print("[PASS] 2-Tab Help Modal (? shortcut, Shortcuts & Tips tab, Esc close)")

                # Test Export options drawer on 24x40 sample: 1-bit BMP (KH-930 mirrored), Chart SVG, 1:1 24-st Stencil SVG, Visual Grid PNG
                page.click("#export-options-details > summary")
                page.wait_for_timeout(150)
                page.check("#chk-export-mirror")
                with page.expect_download() as dl_bmp:
                    page.click("#btn-download-bmp")
                assert dl_bmp.value.suggested_filename.endswith("_kh930_mirror.bmp")
                im_bmp = Image.open(dl_bmp.value.path())
                assert im_bmp.format == "BMP" and im_bmp.mode == "1" and im_bmp.size == (24, 40), f"Unexpected BMP: {im_bmp.format} {im_bmp.mode} {im_bmp.size}"

                with page.expect_download() as dl_svg:
                    page.click("#btn-download-svg")
                svg_txt = Path(dl_svg.value.path()).read_text(encoding="utf-8")
                assert svg_txt.startswith("<svg") and "</svg>" in svg_txt

                with page.expect_download() as dl_stencil:
                    page.click("#btn-download-stencil")
                stencil_txt = Path(dl_stencil.value.path()).read_text(encoding="utf-8")
                assert 'width="140mm"' in stencil_txt and "BROTHER 24-ST PUNCHCARD STENCIL" in stencil_txt

                page.click(".seg-btn[data-png-style='grid']")
                page.wait_for_timeout(100)
                with page.expect_download() as dl_vis:
                    page.click("#btn-download-digitized")
                im_vis = Image.open(dl_vis.value.path())
                assert im_vis.width > 240, f"Visual Grid PNG should be upscaled, got {im_vis.size}"
                page.click(".seg-btn[data-png-style='bitmap']")
                page.uncheck("#chk-export-mirror")
                page.click("#export-options-details > summary")
                print(f"[PASS] Multi-format exports verified: 1-bit BMP ({im_bmp.size}), Chart SVG, 1:1 24-st Stencil SVG, Visual Grid PNG ({im_vis.size})")

                # Rotate 90° clockwise swaps canvas orientation
                before_wh = page.evaluate("() => { const c = document.getElementById('canvas-digitizer-source'); return [c.width, c.height]; }")
                page.click("#btn-rotate-image")
                page.wait_for_timeout(500)
                after_wh = page.evaluate("() => { const c = document.getElementById('canvas-digitizer-source'); return [c.width, c.height]; }")
                assert (before_wh[0] < before_wh[1]) != (after_wh[0] < after_wh[1]), f"Rotate 90° did not flip orientation: {before_wh} -> {after_wh}"
                print(f"[PASS] Rotate 90° flipped source orientation ({before_wh[0]}x{before_wh[1]} -> {after_wh[0]}x{after_wh[1]})")

                # Wait for debounced IndexedDB save, then reload page and confirm session restores
                page.wait_for_timeout(400)
                saved_cols = int(page.input_value("#digi-cols"))
                saved_rows = int(page.input_value("#digi-rows"))
                page.reload(wait_until="networkidle")
                page.wait_for_timeout(600)
                assert page.is_visible(".control-panel"), "IndexedDB session did not restore after reload"
                restored_cols = int(page.input_value("#digi-cols"))
                restored_rows = int(page.input_value("#digi-rows"))
                assert (restored_cols, restored_rows) == (saved_cols, saved_rows), f"Restored dims mismatch: {restored_cols}x{restored_rows} != {saved_cols}x{saved_rows}"
                print(f"[PASS] IndexedDB session persisted across reload ({restored_cols}x{restored_rows})")

                # Standalone EN/PL toggle
                page.click("#lang-toggle-btn")
                page.wait_for_timeout(100)
                assert page.inner_text("#btn-download-digitized").strip().lower().startswith("pobierz"), "PL translation did not apply on toggle"
                page.click("#lang-toggle-btn")
                page.wait_for_timeout(100)
                assert "Download" in page.inner_text("#btn-download-digitized"), "EN translation did not restore on toggle"
                print("[PASS] Standalone EN/PL language toggle")

                # 7. Embedded mode (?embed=1) + postMessage theme/lang sync + Open in Chart Generator handoff
                page.goto(f"http://127.0.0.1:{port}/index.html?embed=1", wait_until="networkidle")
                page.wait_for_timeout(500)
                is_embed = page.evaluate("() => document.documentElement.getAttribute('data-embed') === 'true'")
                assert is_embed, "?embed=1 did not set data-embed='true'"
                assert page.is_visible("#btn-send-to-chartgen"), "Open in Chart Generator button should be visible when embedded with image"
                page.evaluate("() => window.postMessage({ type: 'theme-change', theme: 'light' }, '*')")
                page.wait_for_timeout(100)
                assert page.evaluate("() => document.documentElement.getAttribute('data-theme')") == "light"
                page.evaluate("() => window.postMessage({ type: 'theme-change', theme: 'dark' }, '*')")
                page.wait_for_timeout(100)
                assert page.evaluate("() => document.documentElement.getAttribute('data-theme')") == "dark"
                page.evaluate("() => window.postMessage({ type: 'lang-change', lang: 'pl' }, '*')")
                page.wait_for_timeout(100)
                assert "Generatorze" in page.inner_text("#btn-send-to-chartgen"), "postMessage lang-change PL did not update embedded UI"
                page.evaluate("() => window.postMessage({ type: 'lang-change', lang: 'en' }, '*')")
                page.wait_for_timeout(100)
                # Verify handoff message payload (posted to window.parent === window in top-level test)
                page.evaluate("""() => {
                    window.__lastHandoff = null;
                    window.addEventListener('message', (e) => {
                        if (e.data && e.data.type === 'open-in-chart-generator') window.__lastHandoff = e.data;
                    });
                }""")
                page.click("#btn-send-to-chartgen")
                page.wait_for_timeout(150)
                handoff = page.evaluate("() => window.__lastHandoff")
                assert handoff and handoff.get("dataUrl", "").startswith("data:image/png") and handoff.get("preferOriginal") is True, f"Invalid handoff payload: {handoff}"
                print(f"[PASS] Embedded mode (?embed=1), theme/lang sync & Chart Generator handoff ({handoff['cols']}x{handoff['rows']})")

                # Remove clears IndexedDB cleanly
                page.click("#btn-remove-file")
                page.wait_for_timeout(200)

                if console_errors:
                    failures.append(f"Uncaught page errors: {console_errors}")

                browser.close()
    finally:
        httpd.shutdown()

    if failures:
        print("\nFAILURES:")
        for f in failures:
            print("  -", f)
        return 1
    print("\nALL TESTS PASSED!")
    return 0


def main():
    parser = argparse.ArgumentParser(description="Playwright test suite for Punchcard Scanner")
    parser.add_argument("--image", help="Test a single local image file")
    parser.add_argument("--mode", default="cross_stitch", choices=["punchcard", "cross_stitch", "filet"])
    parser.add_argument("--expect", help="Expected grid size as COLSxROWS (e.g. 89x149)")
    args = parser.parse_args()

    if args.image:
        expected = None
        if args.expect:
            c, r = args.expect.lower().split("x")
            expected = (int(c), int(r))
        sys.exit(run_single_image(args.image, args.mode, expected))

    sys.exit(run_suite())


if __name__ == "__main__":
    main()
