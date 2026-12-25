"""Last step for the food photos: clean edges, trim, and save to src/assets/food. See README.md here.
usage: python finish.py WORK_FOLDER   (holds big/ from enlarge.py and cut/ from cut.mjs)"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

WORK, OUT = Path(sys.argv[1]), Path(__file__).resolve().parents[2] / 'src/assets/food'
PURPLE, WHITE = np.array([138, 79, 255.]), np.array([255, 255, 255.])
ON_PURPLE = 'roll baklava swiss leches four lovers small medium large'.split()  # from the menu artwork
ON_WHITE = 'basbousa creamy rolls nests cookies tray crispy soft cream choccookies dubai mahalabia pudding'.split()
MAX = dict(tray=1000, creamy=900, rolls=1000, nests=1000, cookies=1000, choccookies=800, mahalabia=800, crispy=420, soft=420, cream=420)

# Outlines drawn by hand where menu lettering overlaps the food, or where a white cup sits on a white tray.
OUTLINE = {
    'roll': [(0, 0), (500, 0), (540, 62), (560, 120), (567, 185), (566, 245), (553, 296), (520, 335), (400, 380), (300, 448), (0, 448)],
    'leches': [(20, 225), (100, 200), (100, 110), (240, 60), (360, 25), (430, 35), (604, 112), (604, 292), (600, 345), (604, 378), (540, 432), (440, 446), (330, 465), (270, 430), (250, 410), (150, 385), (60, 362), (35, 310)],
    'swiss': [(205, 335), (218, 296), (255, 262), (312, 240), (406, 226), (412, 198), (428, 172), (462, 146), (505, 132), (550, 132), (566, 105), (610, 76), (660, 64), (715, 74), (760, 110), (785, 165), (800, 222), (835, 270), (832, 310), (780, 368), (700, 402), (600, 424), (480, 434), (350, 428), (260, 400), (215, 365)],
    'lovers': [(28, 48), (54, 50), (84, 128), (130, 98), (185, 128), (262, 205), (262, 240), (244, 285), (300, 278), (380, 348), (380, 418), (400, 418), (440, 436), (510, 460), (572, 486), (572, 560), (610, 574), (604, 612), (520, 655), (420, 702), (330, 694), (225, 650), (146, 592), (150, 572), (60, 570), (36, 545), (0, 260), (0, 195), (60, 145)],
}

def polygon(shape, pts, soft=1.2):
    m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 255, cv2.LINE_AA)
    return cv2.GaussianBlur(m, (0, 0), soft).astype(float) / 255

def key(rgb):
    """How much of each pixel is food rather than the menu's purple."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    a = 1 - np.clip((b - g - 14) / 112, 0, 1); a[b < 135] = 1
    return a

def cup(shape):
    """The rice pudding: a tilted rim and the body below it."""
    m = np.zeros(shape, np.uint8); cv2.ellipse(m, ((757, 566), (1424, 1004), -5), 255, -1, cv2.LINE_AA)
    body = [(95, 800), (190, 1040), (262, 1128), (400, 1196), (560, 1228), (760, 1238), (930, 1226), (1100, 1186), (1225, 1112), (1278, 1064), (1325, 1000), (1420, 760)]
    cv2.fillPoly(m, [np.array(body, np.int32)], 255, cv2.LINE_AA)
    return cv2.GaussianBlur(m, (0, 0), 2).astype(float) / 255

def biggest(a):
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > .25).astype(np.uint8))
    keep = [i for i in range(1, n) if st[i, 4] > .02 * st[1:, 4].max()]
    return a * cv2.dilate(np.isin(lab, keep).astype(np.uint8), np.ones((5, 5)))

def finish(name):
    src = WORK / 'big' / f'{name}.png'; src = src if src.exists() else WORK / 'crop' / f'{name}.png'
    rgb = np.array(Image.open(src).convert('RGB')).astype(float); shape = rgb.shape[:2]; back = PURPLE if name in ON_PURPLE else WHITE
    if name in ('swiss', 'leches', 'lovers'): a = key(rgb) * polygon(shape, OUTLINE[name])
    elif name == 'pudding': a = cup(shape)
    else:
        a = np.array(Image.open(WORK / 'cut' / f'{name}.png').convert('RGBA').resize(shape[::-1]))[..., 3] / 255.
        if name in OUTLINE: a = a * polygon(shape, OUTLINE[name], 2)
        if name in ('nests', 'cookies', 'choccookies', 'tray'):  # dark chocolate and pink cream are never see-through
            inside = cv2.dilate((a > .5).astype(np.uint8), np.ones((3, 3))); holes = cv2.morphologyEx(inside, cv2.MORPH_CLOSE, np.ones((61, 61)))
            a = np.maximum(a, holes * np.clip(np.maximum((165 - rgb.min(2)) / 30, (rgb.max(2) - rgb.min(2) - 14) / 16), 0, 1))
            n, lab, st, _ = cv2.connectedComponentsWithStats((a < .5).astype(np.uint8), connectivity=4)  # pinholes left by highlights
            for i in range(1, n):
                if st[i, 4] < 6000 and rgb[lab == i].mean() < 235: a[lab == i] = 1
    if name == 'swiss':  # lift the last bits of lettering off the plate
        z = rgb[225:325, 205:325]; t = ((z.min(2) > 205) | (z.max(2) < 70) | (z[..., 2] - z[..., 1] > 24)).astype(np.uint8); m = np.zeros(shape, np.uint8); m[225:325, 205:325] = cv2.dilate(t, np.ones((9, 9)))
        rgb = cv2.inpaint(rgb.astype(np.uint8), m, 7, cv2.INPAINT_TELEA).astype(float); a = np.maximum(a, m * polygon(shape, OUTLINE[name]))
    a = np.clip((biggest(a) - .12) / .8, 0, 1)
    if name != 'mahalabia': a = np.minimum(a, cv2.erode(a, np.ones((3, 3))) * .5 + a * .5)
    f = np.where(a[..., None] > .04, (rgb - (1 - a[..., None]) * back) / np.maximum(a[..., None], .04), rgb) if name != 'pudding' else rgb
    out = Image.fromarray(np.dstack([f.clip(0, 255), a * 255]).round().astype(np.uint8), 'RGBA'); out = out.crop(Image.fromarray((a > .06).astype(np.uint8) * 255).getbbox())
    out.thumbnail((MAX.get(name, 760),) * 2, Image.LANCZOS); out.save(OUT / f'{name}.webp', quality=88, method=6, alpha_quality=95); return out.size

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for n in ON_PURPLE + ON_WHITE: print(n, finish(n))
