# C4: the M05 light layer recut as script geometry (DIRECAO 5.2.3 luz-1 and luz-2). No generator, no redraw.
#
# py -3.12 -I -X utf8 web/scripts/ativos/luz_m05.py --mestres .oc/mestres --saida web
#
# Pillow + stdlib only. The masters are read-only; their sha256 is asserted before anything is read as an image.
#   luz-1  ONE honey shape: the cone from the bottom edge of the lamp shade DOWN to the floor pool, plus the pool.
#          Flat honey #F5BA4D, anti-aliased edge (8x8 supersampling), nothing behind any head, nothing sideways.
#   luz-2  hard floor shadows in the night ink #2B2320 at 18 % alpha (46/255), flat, not blurred: under Juliana,
#          under Icaro and under the baby group, on the floor.
# Both are in ONE RGBA file per tier (the page fades the layer as a whole). The layer sits ON TOP of the plate, so the
# pixels of every drawn thing (lamp shade, stem, base, shoes, feet, bag) are punched out of it: the holes come from the
# approved plate and from today's layer (the lamp-base hole), dilated by 1 px.
# Tiers: same names, sizes and registration as today's m05-luz-* (1672w, 900w, and the 390c crop 473,0,1672,941 at 390, 780,
# 1170), alpha-only premultiplied LANCZOS, palette PNG when the layer has at most 256 distinct RGBA values.
import argparse
import hashlib
import io
import math
import os
import re

import PIL
from PIL import Image, ImageChops, ImageDraw, ImageFilter

SCRIPT = os.path.abspath(__file__)
SCRIPT_REL = 'web/scripts/ativos/luz_m05.py'
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(SCRIPT))))
DATE = '2026-11-25'

SHA_BASE = 'b3867008a76b9858f7c72aeeed8925be0af4fbc08586084ca4b7b43c4f9e0258'  # IMG_DEFECT/out/v5/M05_base_sol.png
SHA_LUZ = '962250fd9183bd9d62952e5ef19afe6d6deffad148151f858cc4e4889bee3ae1'  # IMG_DEFECT/out/v5/M05_luz_lampada.png
SRC_BASE = 'IMG_DEFECT/out/v5/M05_base_sol.png'
SRC_LUZ = 'IMG_DEFECT/out/v5/M05_luz_lampada.png'

HONEY = (0xF5, 0xBA, 0x4D)
INK = (0x2B, 0x23, 0x20)
INK_ALPHA = round(0.18 * 255)  # 46
SS = 8  # supersampling factor

DAY_WALL = (0xF8, 0xF6, 0xEB)
NIGHT_WALL = (0x2B, 0x23, 0x20)
DAY_FLOOR = (0xEA, 0xDD, 0xC5)
NIGHT_FLOOR = (0x6E, 0x65, 0x60)
OLD_NIGHT_FLOOR = (0x64, 0x5A, 0x57)
LIGHT_A = (0xF5, 0xBA, 0x4D)  # the daylight cone drawn in the plate
LIGHT_B = (0xFD, 0xCA, 0x64)  # the daylight pool on the floor
GROUND_TOL = 6

# today's tiers: name -> (size, crop of the 1672x941 layer)
FULL = (0, 0, 1672, 941)
PHONE = (473, 0, 1672, 941)
TIERS = [
    ('m05-luz-1672w.png', (1672, 941), FULL),
    ('m05-luz-900w.png', (900, 507), FULL),
    ('m05-luz-390c-390w.png', (390, 306), PHONE),
    ('m05-luz-390c-780w.png', (780, 612), PHONE),
    ('m05-luz-390c-1170w.png', (1170, 918), PHONE),
]

# fallbacks, used only when a measurement fails (the measured values are always printed)
FALLBACK_SHADE = (1427, 233, 1595, 385)
FALLBACK_POOL = (1313, 805, 1662, 913)


def sha256_bytes(b):
    return hashlib.sha256(b).hexdigest()


def sha256_file(path):
    with open(path, 'rb') as fh:
        return sha256_bytes(fh.read())


def assert_hash(path, expected, what):
    got = sha256_file(path)
    assert got == expected, 'HASH MISMATCH %s: %s != %s' % (what, got, expected)


def near_mask(chs, rgb, tol):
    ms = []
    for ch, c in zip(chs, rgb):
        ms.append(ch.point([255 if abs(v - c) <= tol else 0 for v in range(256)]))
    return ImageChops.darker(ImageChops.darker(ms[0], ms[1]), ms[2])


def ground_mask(img):
    chs = img.split()
    g = None
    for rgb in (DAY_WALL, NIGHT_WALL, DAY_FLOOR, NIGHT_FLOOR, OLD_NIGHT_FLOOR, LIGHT_A, LIGHT_B):
        m = near_mask(chs, rgb, GROUND_TOL)
        g = m if g is None else ImageChops.lighter(g, m)
    return g


def bbox_inclusive(mask, region):
    """Bounding box (x0, y0, x1, y1 inclusive) of the non-zero pixels of `mask` inside `region` (x0, y0, x1, y1 exclusive)."""
    sub = mask.crop(region).point(lambda v: 255 if v else 0)
    b = sub.getbbox()
    if b is None:
        return None
    return (region[0] + b[0], region[1] + b[1], region[0] + b[2] - 1, region[1] + b[3] - 1)


def convex_hull(points):
    pts = sorted(set(points))
    if len(pts) <= 2:
        return pts

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lower = []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    upper = []
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    return lower[:-1] + upper[:-1]


def ellipse_points(cx, cy, rx, ry, n=360):
    return [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]


def coverage(size, shapes):
    """'L' coverage 0..255 of the union of `shapes` (each a polygon point list or ('ellipse', cx, cy, rx, ry)), 8x8 supersampled."""
    W, H = size
    allpts = []
    for s in shapes:
        if s and s[0] == 'ellipse':
            _, cx, cy, rx, ry = s
            allpts += [(cx - rx, cy - ry), (cx + rx, cy + ry)]
        else:
            allpts += list(s)
    x0 = max(0, int(math.floor(min(p[0] for p in allpts))) - 3)
    y0 = max(0, int(math.floor(min(p[1] for p in allpts))) - 3)
    x1 = min(W, int(math.ceil(max(p[0] for p in allpts))) + 3)
    y1 = min(H, int(math.ceil(max(p[1] for p in allpts))) + 3)
    big = Image.new('L', ((x1 - x0) * SS, (y1 - y0) * SS), 0)
    d = ImageDraw.Draw(big)
    for s in shapes:
        if s and s[0] == 'ellipse':
            _, cx, cy, rx, ry = s
            d.ellipse([((cx - rx) - x0) * SS, ((cy - ry) - y0) * SS, ((cx + rx) - x0) * SS, ((cy + ry) - y0) * SS], fill=255)
        else:
            d.polygon([((px - x0) * SS, (py - y0) * SS) for px, py in s], fill=255)
    small = big.reduce(SS)
    out = Image.new('L', size, 0)
    out.paste(small, (x0, y0))
    return out


def measure(base, luz_old):
    """Shade, lamp base, pool, floor line and feet, all measured on the approved plate. Prints every number."""
    rgb = base.convert('RGB')
    chs = rgb.split()
    px = rgb.load()
    # lamp shade: the cream pixels in the lamp box
    region = (1380, 200, 1640, 420)
    sx0 = sy0 = 10 ** 9
    sx1 = sy1 = -1
    cols = {}
    for y in range(region[1], region[3]):
        for x in range(region[0], region[2]):
            r, g, b = px[x, y]
            if r >= 225 and g >= 220 and b >= 190:
                sx0, sx1, sy0, sy1 = min(sx0, x), max(sx1, x), min(sy0, y), max(sy1, y)
                cols[x] = max(cols.get(x, 0), y)
    if sx1 < 0:
        print('[luz] WARNING: shade not found, using the fallback box', FALLBACK_SHADE)
        sx0, sy0, sx1, sy1 = FALLBACK_SHADE
        cols = {x: sy1 for x in range(sx0, sx1 + 1)}
    left_y = max(cols[x] for x in cols if x <= sx0 + 6)
    right_y = max(cols[x] for x in cols if x >= sx1 - 6)
    shade = {'box': (sx0, sy0, sx1, sy1), 'left': (sx0, left_y), 'right': (sx1, right_y)}
    print('[luz] lamp shade box %s; bottom corners left %s right %s' % (shade['box'], shade['left'], shade['right']))
    # pool of today's layer: alpha > 0 below y 780, right of x 1250
    pb = bbox_inclusive(luz_old.getchannel('A'), (1250, 780, 1672, 941))
    if pb is None:
        print('[luz] WARNING: old pool not found, using the fallback box', FALLBACK_POOL)
        pb = FALLBACK_POOL
    pool = {'cx': (pb[0] + pb[2] + 1) / 2.0, 'cy': (pb[1] + pb[3] + 1) / 2.0, 'rx': (pb[2] - pb[0] + 1) / 2.0, 'ry': (pb[3] - pb[1] + 1) / 2.0}
    print('[luz] today pool box %s -> ellipse cx %.1f cy %.1f rx %.1f ry %.1f' % (pb, pool['cx'], pool['cy'], pool['rx'], pool['ry']))
    # floor line at the right edge (night floor) and at the left edge (day floor)
    ground_night = ImageChops.lighter(near_mask(chs, NIGHT_FLOOR, GROUND_TOL), near_mask(chs, OLD_NIGHT_FLOOR, GROUND_TOL))
    floor_y = next((y for y in range(500, 941) if ground_night.getpixel((1650, y))), None)
    print('[luz] night floor line at column 1650: row %s' % floor_y)
    # feet: drawn pixels (not a ground token) low in the plate
    drawn = ImageChops.invert(ground_mask(rgb))
    feet = {}
    for name, region in (('juliana', (540, 860, 800, 941)), ('icaro', (940, 860, 1170, 941))):
        fb = bbox_inclusive(drawn.filter(ImageFilter.MinFilter(3)), region)
        feet[name] = fb
        print('[luz] feet %s: drawn bbox %s' % (name, fb))
    return shade, pool, feet, floor_y


def build_layer(base, luz_old, shade, pool, feet):
    W, H = base.size
    rgb = base.convert('RGB')
    chs = rgb.split()
    ground = ground_mask(rgb)
    drawn = ImageChops.invert(ground)
    # specks of a noisy floor are not figures: an opening (erode 3, dilate 3) drops components under 3 px
    opened = drawn.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    # explicit holes: the cream shade (it may sit within the wall tolerance of a token) and today's pool holes
    shade_px = Image.new('L', (W, H), 0)
    sp = shade_px.load()
    rp = rgb.load()
    x0, y0, x1, y1 = shade['box']
    for y in range(y0, y1 + 3):
        for x in range(x0 - 2, x1 + 3):
            r, g, b = rp[x, y]
            if r >= 225 and g >= 220 and b >= 190:
                sp[x, y] = 255
    # today's pool holes (inside the ellipse, 8 px in from its rim so the rim's own anti-aliasing is not read as a hole) are the
    # lamp base and stem; the plate's drawn pixels already contain them, and this check says whether the two agree
    old_alpha = luz_old.getchannel('A')
    pool_in = coverage((W, H), [('ellipse', pool['cx'], pool['cy'], pool['rx'] - 8, pool['ry'] - 8)]).point(lambda v: 255 if v >= 128 else 0)
    old_holes = ImageChops.multiply(pool_in, old_alpha.point(lambda v: 255 if v == 0 else 0))
    hole_light = ImageChops.lighter(opened, shade_px).filter(ImageFilter.MaxFilter(3))
    missed = ImageChops.multiply(old_holes, ImageChops.invert(hole_light))
    print('[luz] today pool holes inside the ellipse: %d px; not covered by the plate-derived holes: %d px'
          % (old_holes.histogram()[255], missed.histogram()[255]))
    hole_light = ImageChops.lighter(hole_light, missed)
    hole_shadow = opened.filter(ImageFilter.MaxFilter(3))

    # luz-1: hull of the two bottom corners of the shade and the pool ellipse = cone with tangent sides + pool
    lx, ly = shade['left']
    rx_, ry_ = shade['right']
    hull = convex_hull([(lx, ly + 1), (rx_ + 1, ry_ + 1)] + ellipse_points(pool['cx'], pool['cy'], pool['rx'], pool['ry']))
    cov1 = coverage((W, H), [hull])
    alpha1 = ImageChops.multiply(cov1, ImageChops.invert(hole_light))
    honey = Image.new('RGBA', (W, H), HONEY + (0,))
    honey.putalpha(alpha1)

    # luz-2: three hard flat shadows, ink at 18 %. Light comes from the window (left) for Juliana and from the lamp (right)
    # for Icaro, so each shadow leans a little away from its light; the baby group's one stays left of the day/night seam.
    shapes = []
    jb, ib = feet.get('juliana'), feet.get('icaro')
    if jb is None or ib is None:
        raise SystemExit('FATAL: feet not measured: %s %s' % (jb, ib))
    jcx = (jb[0] + jb[2]) / 2.0 + 14
    jcy = jb[3] - 1
    icx = (ib[0] + ib[2]) / 2.0 - 14
    icy = ib[3] - 1
    shapes.append(('ellipse', jcx, jcy, (jb[2] - jb[0]) / 2.0 + 20, 14))
    shapes.append(('ellipse', icx, icy, (ib[2] - ib[0]) / 2.0 + 20, 14))
    shapes.append(('ellipse', 850.0, min(jcy, icy) - 34, 56, 11))
    print('[luz] shadows: juliana %s, icaro %s, baby group %s' % tuple(tuple(round(v, 1) for v in s[1:]) for s in shapes))
    cov2 = coverage((W, H), shapes)
    alpha2 = ImageChops.multiply(cov2, ImageChops.invert(hole_shadow)).point([round(v * INK_ALPHA / 255.0) for v in range(256)])
    ink = Image.new('RGBA', (W, H), INK + (0,))
    ink.putalpha(alpha2)

    layer = Image.alpha_composite(honey, ink)
    # transparent pixels carry no colour, so the file is deterministic
    zero = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    layer = Image.composite(layer, zero, layer.getchannel('A').point(lambda v: 255 if v else 0))
    return layer, {'hull': hull, 'cov1': cov1, 'shapes': shapes, 'alpha_honey': alpha1, 'alpha_ink': alpha2}


def make_tier(geo, crop, size):
    """The colours are flat (honey, ink), so each shape's alpha is resized alone (LANCZOS) and the colours stay exact."""
    ah = geo['alpha_honey'].crop(crop)
    ai = geo['alpha_ink'].crop(crop)
    if ah.size != size:
        ah = ah.resize(size, Image.LANCZOS)
        ai = ai.resize(size, Image.LANCZOS)
        # at most 256 distinct RGBA values (palette PNG): honey alpha in steps of 2 (tails under 2 dropped), ink alpha 0..46
        ah = ah.point([0 if v < 2 else (255 if v >= 253 else (v // 2) * 2) for v in range(256)])
        ai = ai.point([0 if v < 1 else min(v, INK_ALPHA) for v in range(256)])
    ink_wins = ImageChops.subtract(ai, ah).point(lambda v: 255 if v else 0)
    rgb = Image.composite(Image.new('RGB', size, INK), Image.new('RGB', size, HONEY), ink_wins)
    out = rgb.convert('RGBA')
    alpha = ImageChops.lighter(ah, ai)
    out.putalpha(alpha)
    zero = Image.new('RGBA', size, (0, 0, 0, 0))
    return Image.composite(out, zero, alpha.point(lambda v: 255 if v else 0))


def encode_png(im):
    """Palette PNG with tRNS when the layer has at most 256 distinct RGBA values, else RGBA. Best of two optimiser settings."""
    best = None
    colours = im.getcolors(256)
    candidates = []
    if colours is not None:
        pal = [c for _, c in colours]
        index = {c: i for i, c in enumerate(pal)}
        p = Image.new('P', im.size)
        p.putdata([index[c] for c in getattr(im, 'get_flattened_data', im.getdata)()])
        flat = []
        for c in pal:
            flat += [c[0], c[1], c[2]]
        p.putpalette(flat)
        trns = bytes(c[3] for c in pal)
        for lvl in (9, 6):
            b = io.BytesIO()
            p.save(b, 'PNG', optimize=True, compress_level=lvl, transparency=trns)
            candidates.append(b.getvalue())
    for lvl in (9, 6):
        b = io.BytesIO()
        im.save(b, 'PNG', optimize=True, compress_level=lvl)
        candidates.append(b.getvalue())
    for c in candidates:
        if best is None or len(c) < len(best):
            best = c
    return best, (colours is not None)


# ---- PROVENANCE ---------------------------------------------------------------------------------------------------------
def read_text(path):
    with open(path, 'rb') as fh:
        return fh.read().decode('utf-8')


def write_text(path, text):
    with open(path, 'wb') as fh:
        fh.write(text.encode('utf-8'))


def upsert_row(path, name, row):
    text = read_text(path)
    nl = '\r\n' if '\r\n' in text else '\n'
    lines = text.split(nl)
    hit = [i for i, ln in enumerate(lines) if ln.startswith('| %s |' % name)]
    assert hit, 'no PROVENANCE row for %s in %s' % (name, path)
    lines[hit[0]] = row
    for i in reversed(hit[1:]):
        del lines[i]
    write_text(path, nl.join(lines))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mestres', required=True)
    ap.add_argument('--saida', required=True)
    args = ap.parse_args()
    mdir = os.path.abspath(args.mestres)
    saida = os.path.abspath(args.saida)
    base_path = os.path.join(mdir, 'M05_base_sol.png')
    luz_path = os.path.join(mdir, 'M05_luz_lampada.png')
    assert_hash(base_path, SHA_BASE, 'M05_base_sol.png')
    assert_hash(luz_path, SHA_LUZ, 'M05_luz_lampada.png')
    script_sha = sha256_file(SCRIPT)
    base = Image.open(base_path).convert('RGB')
    luz_old = Image.open(luz_path).convert('RGBA')
    assert base.size == (1672, 941) and luz_old.size == (1672, 941), (base.size, luz_old.size)
    print('[luz] PIL %s; script sha256 %s' % (PIL.__version__, script_sha))

    shade, pool, feet, floor_y = measure(base, luz_old)
    layer, geo = build_layer(base, luz_old, shade, pool, feet)
    print('[luz] cone hull vertices: %d; first %s' % (len(geo['hull']), [(round(x, 1), round(y, 1)) for x, y in geo['hull'][:3]]))
    a = layer.getchannel('A').histogram()
    print('[luz] layer 1672x941: alpha > 0 px %d, alpha 255 px %d, alpha 46 px (shadow core) %d' % (sum(a[1:]), a[255], a[INK_ALPHA]))

    pub = os.path.join(saida, 'public', 'cenas', 'inicio')
    src = os.path.join(saida, 'src', 'assets', 'cenas', 'inicio')
    prov = os.path.join(src, 'PROVENANCE.md')
    results = []
    for name, size, crop in TIERS:
        path = os.path.join(pub, name)
        old = Image.open(path)
        assert old.size == size, '%s: today %s, new %s' % (name, old.size, size)
        was = os.path.getsize(path)
        tier = make_tier(geo, crop, size)
        data, pal = encode_png(tier)
        with open(path, 'wb') as fh:
            fh.write(data)
        results.append((name, size, crop, data, pal, os.path.getsize(path)))
        print('[luz] %s %dx%d: %d B (was %d B), palette %s' % (name, size[0], size[1], len(data), was, pal))

    for name, size, crop, data, pal, nbytes in results:
        row = ('| %s | %s | %d | %dx%d | %s sha256:%s (the approved plate; the old layer %s sha256:%s only for its lamp-base hole and the pool ellipse) | '
               '%s sha256 %s | luz-1: the cone from the shade bottom corners (measured on the plate: %s and %s) down to the floor pool, tangent sides, plus the pool '
               '(today\'s pool ellipse cx %.1f cy %.1f rx %.1f ry %.1f), flat honey #F5BA4D, 8x8 supersampled coverage, punched out where the plate is drawn (shade, stem, base, '
               'shoes) +1 px; luz-2: three hard flat floor shadows (Juliana, Icaro, baby group) in ink #2B2320 at 18 %% alpha (%d/255), punched out under the figures +1 px; '
               'crop %s of the 1672x941 layer; %s; encoder PNG %s, Pillow %s, no grain (light) | %s |'
               % (name, sha256_bytes(data), nbytes, size[0], size[1], SRC_BASE, SHA_BASE, SRC_LUZ, SHA_LUZ, SCRIPT_REL, script_sha,
                  shade['left'], shade['right'], pool['cx'], pool['cy'], pool['rx'], pool['ry'], INK_ALPHA,
                  ','.join(str(v) for v in crop),
                  'no resize' if size == (crop[2] - crop[0], crop[3] - crop[1]) else 'alpha-only premultiplied LANCZOS to %dx%d' % size,
                  'palette with tRNS (optimize)' if pal else 'RGBA (optimize)', PIL.__version__, DATE))
        upsert_row(prov, name, row)

    # evidence for the human eye: the layer over the plate, and two 1:1 crops
    ev = os.path.join(REPO, '.oc', 'olhar')
    if os.path.isdir(ev):
        comp = Image.alpha_composite(base.convert('RGBA'), layer).convert('RGB')
        comp.save(os.path.join(ev, 'luz_m05_full.png'))
        comp.crop((1250, 340, 1672, 941)).save(os.path.join(ev, 'luz_m05_cone.png'))
        comp.crop((520, 780, 1260, 941)).save(os.path.join(ev, 'luz_m05_sombras.png'))
        print('[luz] evidence written to', ev)
    print('[luz] done')


if __name__ == '__main__':
    main()
