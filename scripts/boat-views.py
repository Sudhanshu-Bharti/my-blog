"""The sea's sloop as a 4-view pixel sheet (TOP, SIDE, FRONT, BACK) for the sprite-stacking slicer.

  python scripts/boat-views.py boat-views.png
  python views_to_slices.py boat-views.png public/boat.png --slices 40 --top-nose down --dark-thresh 0 --colours 0 --shade 0.15
(views_to_slices.py is from github.com/danielwh2/sprite-stacking)
"""
import sys

import numpy as np
from PIL import Image

L, W, H = 44, 14, 40  # length (bow at s=0), beam, height in slices
DECK = 7  # top hull slice
MAST = (21, 22)  # along the length, centred so the stack turns about it
C = (6, 7)  # the centreline columns across the beam

HULL, KEEL, RAIL, WOOD, CABIN, GLASS = "#e5484d", "#9c2a3a", "#fff3d6", "#c8925a", "#fff3d6", "#2c4a7a"
SPAR, SAIL, SAIL_D, STRIPE, JIB, FLAG = "#6b5442", "#ffffff", "#dbe9f3", "#2f6fb5", "#ffd166", "#e5484d"


def rgb(h):
    return [int(h[i : i + 2], 16) for i in (1, 3, 5)] + [255]


top = np.zeros((L, W, 4), np.uint8)
side = np.zeros((H, L, 4), np.uint8)
front = np.zeros((H, W, 4), np.uint8)
back = np.zeros((H, W, 4), np.uint8)


def put(a, row, col, colour):
    a[row, col] = rgb(colour)


def zrow(z):
    return H - 1 - z


def half_beam(s):  # plan: pointed bow, slightly narrower transom
    return 7 * min(1, (s / 15) ** 0.55) - (1.2 * (s - 36) / 7 if s > 36 else 0)


def bow_start(z):  # raked stem: the bow overhangs as the hull rises
    return round(7 * (1 - z / DECK) ** 1.4)


def section(z):  # cross-section half width: a soft U
    return 3 + 4 * (z / DECK) ** 0.5


# TOP (front pointing down: row L-1 is the bow)
for s in range(L):
    hb = half_beam(s)
    for x in range(W):
        if abs(x + 0.5 - W / 2) < hb:
            edge = abs(x + 0.5 - W / 2) > hb - 1.2
            put(top, L - 1 - s, x, RAIL if edge else WOOD)
for s in range(25, 33):  # cabin roof
    for x in range(4, 10):
        put(top, L - 1 - s, x, CABIN)
for s in range(4, 40):  # sails, boom and mast seen from above: a line down the middle
    for x in C:
        put(top, L - 1 - s, x, SPAR if s in MAST or s >= 23 else JIB)

# SIDE (bow on the left, col = s)
for z in range(DECK + 1):
    for s in range(bow_start(z), L - (2 if z < 3 else 0)):
        put(side, zrow(z), s, KEEL if z < 2 else RAIL if z >= DECK - 1 else HULL)
for z in range(DECK + 1, DECK + 4):  # cabin with portholes
    for s in range(25, 33):
        put(side, zrow(z), s, GLASS if z == DECK + 2 and s in (26, 27, 30, 31) else CABIN)
for z in range(DECK + 1, H - 1):
    for s in MAST:
        put(side, zrow(z), s, SPAR)
for s in range(23, 41):  # boom
    put(side, zrow(11), s, SPAR)
for z in range(12, 37):  # mainsail, aft of the mast, a stripe across it, the leech in shade
    reach = round(17 * (37 - z) / 25)
    for s in range(23, 23 + reach + 1):
        put(side, zrow(z), s, STRIPE if z in (19, 20) else SAIL_D if s >= 21 + reach else SAIL)
for z in range(10, 35):  # jib, from the masthead down to the bow
    luff = round(20 - 17 * (34 - z) / 24)
    for s in range(luff, MAST[0]):
        put(side, zrow(z), s, JIB)
for z in (H - 2, H - 1):  # pennant
    for s in range(23, 28 - (H - 1 - z) * 2):
        put(side, zrow(z), s, FLAG)

# FRONT and BACK (the beam, mirrored, so the same)
for view, face in ((front, HULL), (back, HULL)):
    for z in range(DECK + 1):
        hw = section(z)
        for x in range(W):
            if abs(x + 0.5 - W / 2) < hw:
                put(view, zrow(z), x, KEEL if z < 2 else RAIL if z >= DECK - 1 else face)
    for z in range(DECK + 1, DECK + 4):
        for x in range(4, 10):
            put(view, zrow(z), x, CABIN)
    for z in range(DECK + 1, H):
        for x in C:
            put(view, zrow(z), x, SAIL)

# one row, upscaled 8x, on transparent, with wide gaps
k, gap = 8, 48
views = [top, side, front, back]
sheet = Image.new("RGBA", (sum(v.shape[1] * k for v in views) + gap * 5, max(v.shape[0] for v in views) * k + gap * 2), (0, 0, 0, 0))
x = gap
for v in views:
    img = Image.fromarray(v).resize((v.shape[1] * k, v.shape[0] * k), Image.NEAREST)
    sheet.paste(img, (x, gap), img)
    x += v.shape[1] * k + gap
sheet.save(sys.argv[1])
