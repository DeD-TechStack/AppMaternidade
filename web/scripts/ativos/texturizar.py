#!/usr/bin/env python3
"""C5: one procedural paper grain on every drawn Inicio layer (DIRECAO 5.2.1). Nothing is generated, redrawn or recoloured.

Rule: the light is smooth, the paper has grain.
  Who adds it   this script, never the generator
  Source        ONE tile, 512 x 512, ONE seed (20261125), zero-mean luminance noise, peak 7 of 255 (2.7 %), finest feature 3 px
  Where         inside the alpha of drawn shapes only: walls, floors, the M04 mat, the light, the sky and every exact-token
                ground pixel stay byte-exact to the flat plate (the outer 1 px ring of a drawn shape stays flat too)
  Order         cut, snap each fill to its token (night floor, sand sliver), grain, export
  Byte gate     grained <= 2.5x its flat encode; if over, the grain goes down (never the pixels)
  Strength      one global strength; skin takes 0.6 of it (at 600 px skin at full strength reads as sandpaper) and white
                0.5 of it (only the darkening half survives the clip at 255). Median of every fill stays within +-1.

py -3.12 -I -X utf8 web/scripts/ativos/texturizar.py --mestres .oc/mestres --saida web --semente 20261125

Pillow + stdlib only (no numpy). Deterministic: one seed, no clock. The lossless layers and the door plates are read from
the BASE commit (git show), so a second run never grains a grained file twice; the lossy plates are re-cut from their
lossless masters, then encoded with the encoders of the files they replace (WebP q82/q86/q92 method 6, AVIF 4:4:4 q75
speed 6), with the ground classes calibrated on the decoded output exactly as before (only ground input pixels change).
"""
import argparse
import hashlib
import importlib.util
import io
import json
import math
import os
import random
import re
import subprocess
import sys
import time
from pathlib import Path
from types import SimpleNamespace

import PIL
from PIL import Image, ImageChops, ImageFilter, ImageStat, features

SEED = 20261125
TILE = 512
PEAK = 7.5            # peak amplitude in levels at strength 1.0 (the tile peaks at 7: 2.7 % of 255, limit 3 %)
TANH_K = 0.5
BASE_COMMIT = 'b20c4a9846b908a7a1d8888f2d68a2ee7cdf56c7'
RATIO_MAX = 2.5
FIRST_FOLD_CAP = 208000  # C5 paper grain 0.70, leader decision 25/11 (t_d359f4c2); was 197000 before the grain
STRENGTHS = [1.0, 0.85, 0.7, 0.55, 0.45]
DECISION = 'C5 paper grain 0.70, leader decision 25/11 (t_d359f4c2); first-fold cap raised 197000 -> 208000 B'
SKIN_MULT = 0.6
WHITE_MULT = 0.5
SNAP_TOL = 3
DATE = '2026-11-25'
OCTAVES = [(170, 170, 1.0), (85, 85, 0.8), (32, 32, 0.35), (128, 16, 0.25), (16, 128, 0.25)]
EXPECTED_TILE_SHA = 'fcb9aaea1ae2bae47993656e56ffd8cbe27073001a3b56f5d309c07c3735d859'  # F7a-3's study, same seed and code

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
SCRIPT = Path(__file__).resolve()
SCRIPT_REL = 'web/scripts/ativos/texturizar.py'

DAY_WALL = (0xF8, 0xF6, 0xEB)
NIGHT_WALL = (0x2B, 0x23, 0x20)
DAY_FLOOR = (0xEA, 0xDD, 0xC5)       # also the mat
NIGHT_FLOOR = (0x6E, 0x65, 0x60)
OLD_NIGHT_FLOOR = (0x64, 0x5A, 0x57)
LIGHT_M05_A = (0xF5, 0xBA, 0x4D)
LIGHT_M05_B = (0xFD, 0xCA, 0x64)
LIGHT_M04 = (0xF5, 0xB5, 0x4A)
LIGHT_M04_PANE = (0xF5, 0xB7, 0x4F)
UNLIT_PANE = (0x18, 0x11, 0x0F)      # A05: the unlit window glass

LUT_NZ = [0] + [255] * 255

SHA_M05 = 'b3867008a76b9858f7c72aeeed8925be0af4fbc08586084ca4b7b43c4f9e0258'
SHA_M04 = 'd50e9125f03c45d1ad626a0be8c29efae178e370bf71448c0b21c0eb92e6e2f0'
SHA_M06 = 'cec1c8bcb515a3379517fb613ece9f93d429845ac0700f3ecd1c49277b57b2f2'
SHA_FAIXA = 'c18daead53c22d183a4c8a5baeeb148e5c0ea8f75bd31193d1169ce34f1bba01'
SHA_10A = '4120836e2626bc66cba05faaa8f99aaabda1b4adbf1eb338838cfeed56d111be'
SHA_M11 = 'f1d73820c10eb3ee264321c8e6538887e57af61ba8a330eaac5241eb4653f492'

D_INICIO = 'src/assets/cenas/inicio'
D_FAIXAS = 'src/assets/cenas/inicio-faixas'
D_FAIXAS_PUB = 'public/cenas/inicio-faixas'
D_ACESSO = 'public/cenas/acesso'

LOG = []


def p(s=''):
    print(s, flush=True)
    LOG.append(s)


def sha_bytes(b):
    return hashlib.sha256(b).hexdigest()


def sha_file(path):
    return sha_bytes(Path(path).read_bytes())


def hx(c):
    return '#%02X%02X%02X' % tuple(c)


# ---------------------------------------------------------------- tile (F7a-3, unchanged)
def value_noise(rng, nx, ny):
    """Periodic value noise: gaussian cells, 3x3 tiled grid, bicubic up, central 512x512 crop."""
    grid = [[rng.gauss(0.0, 1.0) for _ in range(nx)] for _ in range(ny)]
    data = []
    for _ in range(3):
        for row in grid:
            data.extend(row * 3)
    im = Image.new('F', (3 * nx, 3 * ny))
    im.putdata(data)
    im = im.resize((3 * TILE, 3 * TILE), Image.BICUBIC)
    centre = im.crop((TILE, TILE, 2 * TILE, 2 * TILE))
    vals = list(getattr(centre, 'get_flattened_data', centre.getdata)())
    n = len(vals)
    mean = sum(vals) / n
    sd = math.sqrt(sum((v - mean) ** 2 for v in vals) / n)
    return [(v - mean) / sd for v in vals]


def build_tile(seed):
    rng = random.Random(seed)
    layers = [(value_noise(rng, nx, ny), w) for nx, ny, w in OCTAVES]
    n = TILE * TILE
    mix = [0.0] * n
    for vals, w in layers:
        for i in range(n):
            mix[i] += w * vals[i]
    mean = sum(mix) / n
    sd = math.sqrt(sum((v - mean) ** 2 for v in mix) / n)
    out = []
    for v in mix:
        d = PEAK * math.tanh(TANH_K * (v - mean) / sd)
        out.append(max(-7, min(7, int(math.floor(d + 0.5)))))
    im = Image.new('L', (TILE, TILE))
    im.putdata([128 + d for d in out])
    return im


def png_bytes(im):
    b = io.BytesIO()
    im.save(b, 'PNG', compress_level=9)
    return b.getvalue()


def build_mosaic(tile, size):
    m = Image.new('L', size)
    for y in range(0, size[1], TILE):
        for x in range(0, size[0], TILE):
            m.paste(tile, (x, y))
    return m


# ---------------------------------------------------------------- masks
def near_mask(chs, rgb, tol):
    ms = []
    for ch, c in zip(chs, rgb):
        ms.append(ch.point([255 if abs(v - c) <= tol else 0 for v in range(256)]))
    return ImageChops.darker(ImageChops.darker(ms[0], ms[1]), ms[2])


def range_mask(chs, ranges):
    ms = []
    for ch, (lo, hi) in zip(chs, ranges):
        ms.append(ch.point([255 if lo <= v <= hi else 0 for v in range(256)]))
    return ImageChops.darker(ImageChops.darker(ms[0], ms[1]), ms[2])


def count(mask):
    return mask.histogram()[255]


def eroded_of(ground):
    """Drawn pixels minus their outer 1 px ring: the only place the grain may land."""
    return ImageChops.invert(ground).filter(ImageFilter.MinFilter(3))


def lit_mask(chs):
    """exportar_camadas.py is_lit(): the lit honey (prep.py is_mel box, or the brightest yellows), grown by 1 px."""
    mel = range_mask(chs, [(0xF2 - 27, 255), (0xC1 - 29, 0xC1 + 29), (0x4E - 44, 0x4E + 44)])
    bright = range_mask(chs, [(0xE8, 255), (0xA8, 255), (0, 0x70)])
    return ImageChops.lighter(mel, bright).filter(ImageFilter.MaxFilter(3))


def skin_mask(chs):
    return range_mask(chs, [(205, 250), (150, 205), (110, 180)])


def white_mask(chs):
    return range_mask(chs, [(236, 255), (236, 255), (236, 255)])


def median_from_hist(h, n):
    lo, hi = (n - 1) // 2, n // 2
    cum = 0
    vlo = vhi = None
    for v, k in enumerate(h):
        cum += k
        if vlo is None and cum > lo:
            vlo = v
        if vhi is None and cum > hi:
            vhi = v
            break
    return (vlo + vhi) / 2


def token_ground(tokens):
    def fn(img, job=None):
        chs = img.split()
        g = None
        for _, rgb, tol in tokens:
            m = near_mask(chs, rgb, tol)
            g = m if g is None else ImageChops.lighter(g, m)
        return g
    return fn


# ---------------------------------------------------------------- encoders
AVIF_KW = {'subsampling': '4:4:4', 'range': 'full'}


def check_avif():
    global AVIF_KW
    if not features.check('avif'):
        p('FATAL: Pillow has no AVIF support')
        sys.exit(2)
    rng = random.Random(1)
    t = Image.new('RGB', (64, 64))
    t.putdata([(rng.randrange(256), rng.randrange(256), rng.randrange(256)) for _ in range(64 * 64)])
    base = io.BytesIO()
    t.save(base, 'AVIF', quality=75, speed=6)
    for kw in ({'subsampling': '4:4:4', 'range': 'full'}, {'subsampling': '4:4:4'}):
        try:
            b = io.BytesIO()
            t.save(b, 'AVIF', quality=75, speed=6, **kw)
        except Exception as e:  # noqa: BLE001
            p('AVIF keyword set %s rejected: %r' % (kw, e))
            continue
        if len(b.getvalue()) != len(base.getvalue()):
            AVIF_KW = kw
            p('AVIF keywords %s accepted and effective' % (kw,))
            return
    p('WARNING: no 4:4:4 keyword had an effect; using %s' % (AVIF_KW,))


def encode(im, enc):
    b = io.BytesIO()
    kind = enc[0]
    if kind == 'webp':
        im.save(b, 'WEBP', quality=enc[1], method=6)
    elif kind == 'webpl':
        im.save(b, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    elif kind == 'avif':
        im.save(b, 'AVIF', quality=75, speed=6, **AVIF_KW)
    else:
        raise ValueError(kind)
    return b.getvalue()


def decode(b):
    return Image.open(io.BytesIO(b)).convert('RGB')


def encode_calibrated(gr, enc, classes, passes=4):
    """Encode `gr`; feed each ground class a corrected colour until the decoded median sits within +-1 of its token.
    Only pixels of the ground classes change in the input. Returns (bytes, worst delta, pass chosen)."""
    feeds = {rgb: rgb for rgb, _, _, _ in classes}
    cur = gr
    best = None
    for k in range(passes + 1):
        data = encode(cur, enc)
        if not classes:
            return data, 0, 0
        dec = decode(data)
        worst = 0
        errs = {}
        for rgb, inner, n, full in classes:
            meds = [median_from_hist(ch.histogram(inner), n) for ch in dec.split()]
            e = tuple(int(round(t - m)) for t, m in zip(rgb, meds))
            errs[rgb] = e
            worst = max(worst, max(abs(v) for v in e))
        if best is None or worst < best[1]:
            best = (data, worst, k)
        if worst <= 1 or k == passes:
            break
        cur = gr.copy()
        for rgb, inner, n, full in classes:
            feeds[rgb] = tuple(max(0, min(255, a + b)) for a, b in zip(feeds[rgb], errs[rgb]))
            cur.paste(feeds[rgb], mask=full)
    return best


# ---------------------------------------------------------------- git / files
def git_show(rel):
    r = subprocess.run(['git', '-C', str(REPO), 'show', '%s:%s' % (BASE_COMMIT, rel)], capture_output=True)
    if r.returncode != 0:
        raise SystemExit('FATAL: git show %s:%s failed: %s' % (BASE_COMMIT[:8], rel, r.stderr.decode('utf-8', 'replace')[:200]))
    return r.stdout


def load_rgb(path, expect_sha):
    got = sha_file(path)
    assert got == expect_sha, 'HASH MISMATCH %s: %s != %s' % (path, got, expect_sha)
    return Image.open(path).convert('RGB')


def decode_any(b, mode='RGB'):
    return Image.open(io.BytesIO(b)).convert(mode)


# ---------------------------------------------------------------- jobs
def snap_night_floor(img):
    m = near_mask(img.split(), OLD_NIGHT_FLOOR, SNAP_TOL)
    n = count(m)
    img = img.copy()
    img.paste(NIGHT_FLOOR, mask=m)
    return img, n


def repaint_sliver(img):
    strip = img.crop((9, 670, 10, 870)).resize((9, 200), Image.NEAREST)
    img = img.copy()
    img.paste(strip, (0, 670))
    return img


def exportar_camadas():
    spec = importlib.util.spec_from_file_location('exportar_camadas', str(HERE / 'exportar_camadas.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def Out(name, d, size, enc, cal=False, crop=None, base_tier=False, force_flat_rows=None):
    return SimpleNamespace(name=name, dir=d, size=size, enc=enc, cal=cal, crop=crop, base_tier=base_tier,
                           force_flat_rows=force_flat_rows)


PHONE = (473, 0, 1672, 941)


def make_jobs(mdir, saida):
    jobs = []
    # ---- M05 (night wall + day wall + floors + the daylight honey stay flat)
    img = load_rgb(mdir / 'M05_base_sol.png', SHA_M05)
    img, n_snap = snap_night_floor(img)
    p('M05: night floor #645A57 -> #6E6560 snap on max-channel delta <= %d: %d px' % (SNAP_TOL, n_snap))
    toks = [('day_wall', DAY_WALL, 1), ('night_wall', NIGHT_WALL, 1), ('day_floor/mat', DAY_FLOOR, 1), ('night_floor', NIGHT_FLOOR, 1),
            ('light F5BA4D', LIGHT_M05_A, 4), ('light FDCA64', LIGHT_M05_B, 4)]
    outs = []
    for w, h, q, cal in ((1672, 941, 86, True), (900, 507, 82, False)):
        outs.append(Out('m05-sol-%dw.webp' % w, D_INICIO, (w, h), ('webp', q), cal))
        outs.append(Out('m05-sol-%dw.avif' % w, D_INICIO, (w, h), ('avif',), True))
    for w, h in ((390, 306), (780, 612), (1170, 918)):
        outs.append(Out('m05-sol-390c-%dw.webp' % w, D_INICIO, (w, h), ('webp', 82), False, PHONE))
        outs.append(Out('m05-sol-390c-%dw.avif' % w, D_INICIO, (w, h), ('avif',), True, PHONE))
    jobs.append(SimpleNamespace(key='M05', img=img, alpha=None, tokens=toks, ground=token_ground(toks), outs=outs,
                                source='IMG_DEFECT/out/v5/M05_base_sol.png sha256:%s' % SHA_M05, cal_tokens=[DAY_WALL, NIGHT_WALL, DAY_FLOOR, NIGHT_FLOOR]))

    # ---- M04 recorte
    m04 = Image.open(mdir / '04_tummy_espelho_v2.png')
    assert sha_file(mdir / '04_tummy_espelho_v2.png') == SHA_M04
    img = repaint_sliver(m04.convert('RGB').crop((0, 30, 1200, 900)))
    toks = [('day_wall', DAY_WALL, 1), ('night_wall (= hair)', NIGHT_WALL, 1), ('day_floor/mat', DAY_FLOOR, 1),
            ('light F5B54A', LIGHT_M04, 4), ('light F5B74F (panes)', LIGHT_M04_PANE, 4)]
    outs = []
    for w, h in ((350, 254), (600, 435), (700, 508), (1200, 870)):
        outs.append(Out('m04-recorte-%dw.webp' % w, D_INICIO, (w, h), ('webp', 82), w == 1200))
        outs.append(Out('m04-recorte-%dw.avif' % w, D_INICIO, (w, h), ('avif',), True))
    jobs.append(SimpleNamespace(key='M04', img=img, alpha=None, tokens=toks, ground=token_ground(toks), outs=outs,
                                source='IMG_DEFECT/accept_20261119/out/04_tummy_espelho_v2.png sha256:%s' % SHA_M04,
                                cal_tokens=[DAY_WALL, NIGHT_WALL, DAY_FLOOR]))

    # ---- M06 (lamp off): the 792w file snapped to its tokens, the 900w master as cut
    m06 = load_rgb(mdir / 'M06_base_apagada.png', SHA_M06).crop((0, 0, 981, 1602))
    m06s, n_snap6 = snap_night_floor(m06)
    p('M06: night floor snap (792w file only, as before) on %d px' % n_snap6)
    toks6 = [('night_wall', NIGHT_WALL, 1), ('night_floor', NIGHT_FLOOR, 1), ('old night_floor', OLD_NIGHT_FLOOR, 3),
             ('day_wall', DAY_WALL, 1), ('day_floor/mat', DAY_FLOOR, 1)]
    jobs.append(SimpleNamespace(key='M06', img=m06s, alpha=None, tokens=toks6, ground=token_ground(toks6),
                                outs=[Out('m06-apagada-792w.webp', D_INICIO, (792, 1293), ('webp', 92), True)],
                                source='IMG_DEFECT/out/v5/M06_base_apagada.png sha256:%s' % SHA_M06, cal_tokens=[NIGHT_WALL, NIGHT_FLOOR]))
    jobs.append(SimpleNamespace(key='M06-900', img=m06, alpha=None, tokens=toks6, ground=token_ground(toks6),
                                outs=[Out('m06-apagada-900w.webp', D_INICIO, (900, 1470), ('webp', 92), False)],
                                source='IMG_DEFECT/out/v5/M06_base_apagada.png sha256:%s' % SHA_M06, cal_tokens=[]))

    # ---- band 4 plate (lossless): the lossless master of the card; the mat rows 824-836 stay exact sand
    fx = load_rgb(mdir / 'm04-faixa-1200w.webp', SHA_FAIXA)
    toks = [('day_wall', DAY_WALL, 1), ('night_wall (= hair)', NIGHT_WALL, 1), ('day_floor/mat', DAY_FLOOR, 1),
            ('light F5B54A', LIGHT_M04, 4), ('light F5B74F (panes)', LIGHT_M04_PANE, 4)]
    jobs.append(SimpleNamespace(key='M04faixa', img=fx, alpha=None, tokens=toks, ground=token_ground(toks),
                                outs=[Out('m04-faixa-1200w.webp', D_FAIXAS, (1200, 870), ('webpl',), False, None, True, (824, 837))],
                                source='IMG_DEFECT/accept_20261119/out/04_tummy_espelho_v2.png sha256:%s' % SHA_M04, cal_tokens=[]))

    # ---- A05 street base (lossless RGBA): the facades only; sky (alpha 0), the unlit window glass and the street strip stay flat
    rel = 'web/' + D_FAIXAS + '/a05-rua-fundo-1672w.webp'
    raw = git_show(rel)
    rgba = Image.open(io.BytesIO(raw)).convert('RGBA')
    man = json.loads((Path(saida) / D_FAIXAS_PUB / 'a05-rua.MANIFESTO.json').read_text(encoding='utf-8'))
    floor_row = int(round(man['floor_line'] * rgba.height))
    alpha = rgba.getchannel('A')
    a05_flat = Image.new('RGB', rgba.size, (0, 0, 0))
    a05_flat.paste(rgba.convert('RGB'), mask=alpha.point(lambda v: 255 if v else 0))

    def ground_a05(img, job=None, _alpha=alpha, _fr=floor_row):
        chs = img.split()
        g = ImageChops.invert(_alpha.point(lambda v: 255 if v else 0))
        g = ImageChops.lighter(g, near_mask(chs, UNLIT_PANE, 2))
        strip = Image.new('L', img.size, 0)
        strip.paste(255, (0, _fr, img.width, img.height))
        return ImageChops.lighter(g, strip)
    jobs.append(SimpleNamespace(key='A05', img=a05_flat, alpha=alpha, tokens=[('unlit pane', UNLIT_PANE, 2)], ground=ground_a05,
                                outs=[Out('a05-rua-fundo-1672w.webp', D_FAIXAS, (1672, rgba.height), ('webpl',), False, None, True)],
                                source='DIRECAO_FABLE/6_scenes1/M11_street_v3.png sha256:%s' % SHA_M11, cal_tokens=[],
                                floor_row=floor_row, base_raw=raw))

    # ---- door plate of band 6 (lossless tiers): door leaf, hand and key; the wall (cacau) stays flat
    rel = 'web/' + D_FAIXAS_PUB + '/porta-noite-1254w.webp'
    door = decode_any(git_show(rel))
    toks = [('wall (cacau)', NIGHT_WALL, 1)]
    outs = []
    for w, h in ((1254, 1070), (780, 666), (720, 614), (390, 333)):
        outs.append(Out('porta-noite-%dw.webp' % w, D_FAIXAS_PUB, (w, h), ('webpl',), False, None, True))
    jobs.append(SimpleNamespace(key='porta-noite', img=door, alpha=None, tokens=toks, ground=token_ground(toks), outs=outs,
                                source='DIRECAO_FABLE/4_cenas/10a_porta.png sha256:%s' % SHA_10A, cal_tokens=[]))

    # ---- the access door plate (lossy q82): door leaf and key; wall, light (door line, floor wedge) and floor strip stay flat
    ec = exportar_camadas()
    master = load_rgb(mdir / '10a_porta.png', SHA_10A)
    snapped = ec.snap_image(master)
    man43 = json.loads((Path(saida) / D_ACESSO / 'a43-porta.MANIFESTO.json').read_text(encoding='utf-8'))
    floor43 = int(round(man43['floor_line'] * snapped.height))

    def ground_43(img, job=None, _fl=floor43, _h=snapped.height):
        chs = img.split()
        g = ImageChops.lighter(near_mask(chs, NIGHT_WALL, 1), lit_mask(chs))
        strip = Image.new('L', img.size, 0)
        top = int(round(_fl * img.height / _h))
        strip.paste(255, (0, top, img.width, img.height))
        return ImageChops.lighter(g, strip)
    outs = [Out('porta-%dw.webp' % w, D_ACESSO, (w, w), ('webp', 82), False) for w in (1254, 780, 720, 390)]
    jobs.append(SimpleNamespace(key='porta', img=snapped, alpha=None, tokens=[('wall (cacau)', NIGHT_WALL, 1)], ground=ground_43, outs=outs,
                                source='DIRECAO_FABLE/4_cenas/10a_porta.png sha256:%s' % SHA_10A, cal_tokens=[], floor_row=floor43))
    return jobs


# ---------------------------------------------------------------- grain
def lut_for(s):
    return [max(0, min(255, 128 + int(math.floor((t - 128) * s + 0.5)))) for t in range(256)]


def grain_master(job, mos, s):
    flat = job.img
    ground = job.ground(flat)
    eroded = eroded_of(ground)
    chs = flat.split()
    sk, wh = skin_mask(chs), white_mask(chs)
    d_full, d_skin, d_white = mos.point(lut_for(s)), mos.point(lut_for(s * SKIN_MULT)), mos.point(lut_for(s * WHITE_MULT))
    d = Image.composite(d_skin, d_full, sk)
    d = Image.composite(d_white, d, wh)
    added = ImageChops.add(flat, Image.merge('RGB', (d, d, d)), 1.0, -128)
    return Image.composite(added, flat, eroded), ground, eroded


def tier_images(job, out, grained_master):
    """(flat raster, grained raster) of one output. The grained master is cut and resized exactly like the flat one; at every
    size the grain is then laid again over the flat raster of that size through that size's own eroded drawn mask, so the
    ground of each file is byte-exact (LANCZOS would otherwise bleed the grain 2 px into the ground beside a shape)."""
    flat = job.img
    crop = out.crop
    fm = flat.crop(crop) if crop else flat
    gm = grained_master.crop(crop) if crop else grained_master
    if fm.size != out.size:
        fm = fm.resize(out.size, Image.LANCZOS)
        gm = gm.resize(out.size, Image.LANCZOS)
    fl = fm
    if job.key == 'porta-noite':
        fl = decode_any(job.base_bytes[out.name])  # the lossless tier BASE shipped is the flat one
        assert fl.size == out.size, (out.name, fl.size, out.size)
    if fl is fm and not crop and fm.size == flat.size:
        gr = gm  # the grained master itself
    else:
        gr = Image.composite(gm, fl, eroded_of(job.ground(fl)))
    if out.force_flat_rows:
        a, b = out.force_flat_rows
        gr = gr.copy()
        gr.paste(fl.crop((0, a, fl.width, b)), (0, a))
    return fl, gr


def with_alpha(job, im):
    if job.alpha is None:
        return im
    out = im.convert('RGBA')
    out.putalpha(job.alpha)
    return out


def class_rows(job, fl):
    """Inner-ground masks for the calibration: each exact token class, eroded by 2 px, with its pixel count."""
    chs = fl.split()
    rows = []
    for rgb in job.cal_tokens:
        full = near_mask(chs, rgb, 0)
        inner = full.filter(ImageFilter.MinFilter(5))
        n = count(inner)
        if n >= 500:
            rows.append((rgb, inner, n, full))
    return rows


# ---------------------------------------------------------------- reports
def fill_report(job, flat, grained, ground):
    """Fills >= 0.1 % of the drawn area: output median within +-1 of the fill colour on every channel."""
    drawn = ImageChops.invert(ground)
    n_drawn = count(drawn)
    colors = flat.getcolors(flat.width * flat.height)
    colors.sort(key=lambda t: -t[0])
    chs, och = flat.split(), grained.split()
    thresh = 0.001 * n_drawn
    total = bad = 0
    worst = []
    for n, c in colors:
        if n < thresh:
            break
        m = near_mask(chs, c, 0)
        if count(ImageChops.darker(m, ground)) > 0.5 * n:
            continue  # a ground colour: it stays byte-exact
        total += 1
        meds = [median_from_hist(ch.histogram(m), n) for ch in och]
        d = max(abs(a - b) for a, b in zip(meds, c))
        if d > 1:
            bad += 1
            worst.append((d, hx(c), n, meds))
    worst.sort(reverse=True)
    return total, bad, worst[:4], n_drawn


def luma_median(im, mask):
    lum = im.convert('L')
    n = count(mask)
    return median_from_hist(lum.histogram(mask), n) if n else 0


def max_delta(a, b):
    d = ImageChops.difference(a, b)
    return max(ch.getextrema()[1] for ch in d.split())


def first_fold_total(saida, sizes):
    pub = Path(saida) / 'public'

    def t(path):
        return Path(path).stat().st_size
    luz1672 = t(pub / 'cenas/inicio/m05-luz-1672w.png')
    luz396 = t(pub / 'cenas/inicio/m06-luz-396w.png')
    telas = pub / 'telas/casa'
    tot = (sizes['m05-sol-1672w.avif'] + luz1672 + sizes['m06-apagada-792w.webp'] + luz396 + sizes['m04-recorte-1200w.avif'] +
           max(t(telas / 'historico-y-640w.webp'), t(telas / 'historico-y-alta-640w.webp')) + t(telas / 'hoje-n-640w.webp') +
           t(pub / 'molduras/moldura-dia.png') + t(pub / 'molduras/moldura-noite.png'))
    return tot, luz1672, luz396


# ---------------------------------------------------------------- PROVENANCE / manifest
def read_text(path):
    return Path(path).read_bytes().decode('utf-8')


def write_text(path, text):
    Path(path).write_bytes(text.encode('utf-8'))


NOTE_RE = re.compile(r' ; GRAIN:.*$')


def grain_note(res, tile_sha, script_sha, s):
    return (' ; GRAIN: ' + DECISION + '; %s sha256:%s; tile sha256:%s (512x512 L, seed %d, zero-mean luminance, peak 7 of 255, strength %.2f, skin x%.1f, white x%.1f); '
            'flat sha256:%s (BASE %s) -> grained (the sha256 of this row); %s; only drawn alpha grained (walls, floors, mat, light, sky and every exact-token ground pixel byte-exact)'
            % (SCRIPT_REL, script_sha, tile_sha, SEED, s, SKIN_MULT, WHITE_MULT, res.base_sha, BASE_COMMIT[:8],
               'byte ratio %.2fx of the flat encode (%d B -> %d B)' % (res.ratio, res.flat_bytes, res.bytes)))


def upsert(path, name, res, tile_sha, script_sha, s, style):
    text = read_text(path)
    nl = '\r\n' if '\r\n' in text else '\n'
    lines = text.split(nl)
    note = grain_note(res, tile_sha, script_sha, s)
    if style == 'table':
        idx = [i for i, ln in enumerate(lines) if ln.startswith('| %s |' % name)]
    else:
        idx = [i for i, ln in enumerate(lines) if ln.startswith('%s | ' % name)]
    assert idx, 'no PROVENANCE row for %s in %s' % (name, path)
    i = idx[0]
    ln = lines[i]
    if style == 'table':
        assert ln.startswith('| ') and ln.rstrip().endswith(' |'), ln[:80]
        cells = ln.rstrip()[2:-2].split(' | ')
        assert len(cells) in (8, 9), (name, len(cells))
        cells[1] = res.sha
        cells[2] = str(res.bytes)
        k = 6 if len(cells) == 8 else 8  # inicio table: operation (6); inicio-faixas table: encoder (8)
        cells[k] = NOTE_RE.sub('', cells[k]) + note
        lines[i] = '| ' + ' | '.join(cells) + ' |'
    else:
        cells = ln.split(' | ')
        assert len(cells) == 9, (name, len(cells))
        cells[5] = NOTE_RE.sub('', cells[5]) + note
        cells[6] = 'sha256:' + res.sha
        cells[7] = '%d B' % res.bytes
        lines[i] = ' | '.join(cells)
    for j in reversed(idx[1:]):
        del lines[j]
    write_text(path, nl.join(lines))


def update_manifest_a05(saida, res):
    path = Path(saida) / D_FAIXAS_PUB / 'a05-rua.MANIFESTO.json'
    m = json.loads(path.read_text(encoding='utf-8'))
    m['base']['sha256'] = res.sha
    m['base']['bytes'] = res.bytes
    path.write_bytes((json.dumps(m, indent=2, ensure_ascii=False) + '\n').encode('utf-8'))


# ---------------------------------------------------------------- run
def run(jobs, tile, strength, flat_cache, saida, base_info):
    mos_cache = {}
    results = []
    t0 = time.time()
    for job in jobs:
        key = job.img.size
        if key not in mos_cache:
            mos_cache[key] = build_mosaic(tile, key)
        gm, ground, eroded = grain_master(job, mos_cache[key], strength)
        p('--- %s (strength %.2f): %d ground px, %d drawn px, %d grained px; amplitude max |delta| %d; drawn luminance median flat %g -> grained %g' % (
            job.key, strength, count(ground), count(ImageChops.invert(ground)), count(eroded), max_delta(gm, job.img),
            luma_median(job.img, ImageChops.invert(ground)), luma_median(gm, ImageChops.invert(ground))))
        if (job.key, strength) not in flat_cache.setdefault('fills', {}):
            tot, bad, worst, nd = fill_report(job, job.img, gm, ground)
            flat_cache['fills'][(job.key, strength)] = (tot, bad, worst)
            p('    fills >= 0.1 %% of the drawn area: %d, within +-1 of their colour: %d%s' % (
                tot, tot - bad, ('; outside: ' + ', '.join('%s x%d median %s' % (c, n, ','.join('%g' % m for m in meds)) for _, c, n, meds in worst)) if bad else ''))
        for out in job.outs:
            fl, gr = tier_images(job, out, gm)
            # ground check on the raster that is encoded
            ground_t = job.ground(fl)
            changed = ImageChops.difference(gr, fl)
            r, g, b = changed.split()
            ch = ImageChops.lighter(ImageChops.lighter(r, g), b).point(LUT_NZ)
            bad_ground = count(ImageChops.darker(ch, ground_t))
            assert bad_ground == 0, '%s: %d ground pixels changed by the grain' % (out.name, bad_ground)
            fkey = (job.key, out.name)
            if fkey not in flat_cache:
                flat_cache[fkey] = len(encode(with_alpha(job, fl), out.enc))
            flat_bytes = flat_cache[fkey]
            gr_enc = with_alpha(job, gr)
            if out.cal and job.cal_tokens:
                data, worst_d, k = encode_calibrated(gr, out.enc, class_rows(job, fl))
                cal_txt = 'calibrated pass %d worst median delta %d' % (k, worst_d)
            else:
                data = encode(gr_enc, out.enc)
                cal_txt = 'single encode'
            if out.enc[0] == 'webpl':
                back = Image.open(io.BytesIO(data)).convert('RGBA' if job.alpha is not None else 'RGB')
                want = gr_enc.convert(back.mode)
                assert max_delta(back.convert('RGB'), want.convert('RGB')) == 0, '%s: lossless round trip differs' % out.name
            base_bytes = base_info[(job.key, out.name)]
            res = SimpleNamespace(name=out.name, dir=out.dir, bytes=len(data), data=data, sha=sha_bytes(data), flat_bytes=flat_bytes,
                                  ratio=len(data) / flat_bytes, base_bytes=len(base_bytes), base_sha=sha_bytes(base_bytes), size=out.size,
                                  cal=cal_txt, job=job, out=out)
            results.append(res)
            p('    %-28s flat %7d B  grained %7d B  x%.2f  (BASE file %7d B, x%.2f)  %s' % (
                out.name, flat_bytes, len(data), res.ratio, res.base_bytes, len(data) / res.base_bytes, cal_txt))
    p('    (strength %.2f took %.0f s)' % (strength, time.time() - t0))
    return results


def base_files(jobs, saida):
    """The file each output replaces, as BASE shipped it (git show): its bytes and its sha256."""
    out = {}
    root = Path(saida).resolve().relative_to(REPO).as_posix()
    for job in jobs:
        for o in job.outs:
            out[(job.key, o.name)] = git_show('%s/%s/%s' % (root, o.dir, o.name))
    return out


def evidence(jobs, tile, strength):
    ev = REPO / '.oc' / 'olhar'
    if not ev.is_dir():
        return
    by = {j.key: j for j in jobs}
    mos = {}
    boxes = [('M05', 'icaro', (985, 270, 1195, 530)), ('M05', 'juliana_hand', (740, 425, 900, 545)), ('M04', 'mat_edge', (0, 700, 420, 870)),
             ('M04', 'juliana_face', (500, 290, 860, 650))]
    for key, name, box in boxes:
        job = by[key]
        sz = job.img.size
        mos.setdefault(sz, build_mosaic(tile, sz))
        gm, _, _ = grain_master(job, mos[sz], strength)
        a, b = job.img.crop(box), gm.crop(box)
        pr = Image.new('RGB', (a.width * 2 + 8, a.height), (128, 128, 128))
        pr.paste(a, (0, 0))
        pr.paste(b, (a.width + 8, 0))
        pr.save(ev / ('grao_%s_%s_A_B.png' % (key, name)))
    p('evidence: A | B master crops in %s' % ev)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mestres')
    ap.add_argument('--saida')
    ap.add_argument('--semente', type=int, default=SEED)
    ap.add_argument('--tile', action='store_true', help='print the sha256 of the tile PNG and exit')
    ap.add_argument('--tile-out', default=None, help='with --tile: also write the tile PNG to this path (ativosGrao.test.mjs reads its amplitude)')
    a = ap.parse_args()
    if a.semente != SEED:
        raise SystemExit('FATAL: one seed only: %d' % SEED)
    tile = build_tile(SEED)
    tile_png = png_bytes(tile)
    tile_sha = sha_bytes(tile_png)
    if a.tile:
        if a.tile_out:
            Path(a.tile_out).write_bytes(tile_png)
        print(tile_sha)
        return
    if not a.mestres or not a.saida:
        raise SystemExit('--mestres and --saida are required')
    script_sha = sha_file(SCRIPT)
    p('python %s, Pillow %s, webp %s, avif %s; script sha256 %s' % (sys.version.split()[0], PIL.__version__, features.check('webp'), features.check('avif'), script_sha))
    ext = ImageStat.Stat(tile).extrema[0]
    st = ImageStat.Stat(tile)
    p('tile: seed %d, 512x512 L, sha256 %s%s; delta min %d max %d (limit +-7.6), mean %.4f, std %.3f' % (
        SEED, tile_sha, '' if tile_sha == EXPECTED_TILE_SHA else ' (DIFFERS from the F7a-3 study %s)' % EXPECTED_TILE_SHA[:12],
        ext[0] - 128, ext[1] - 128, st.mean[0] - 128, st.stddev[0]))
    check_avif()
    mdir = Path(a.mestres).resolve()
    saida = Path(a.saida).resolve()
    jobs = make_jobs(mdir, saida)
    p('colours (top 6) and ground per plate:')
    for job in jobs:
        cols = job.img.getcolors(job.img.width * job.img.height)
        cols.sort(key=lambda t: -t[0])
        p('  %s %dx%d: %s' % (job.key, job.img.width, job.img.height, ', '.join('%s x%d' % (hx(c), n) for n, c in cols[:6])))
    base_info = base_files(jobs, saida)
    for job in jobs:
        if job.key == 'porta-noite':
            job.base_bytes = {o.name: base_info[(job.key, o.name)] for o in job.outs}
    flat_cache = {}

    chosen = None
    for s in STRENGTHS:
        results = run(jobs, tile, s, flat_cache, saida, base_info)
        sizes = {r.name: r.bytes for r in results}
        over = [r for r in results if r.ratio > RATIO_MAX]
        total, luz1672, luz396 = first_fold_total(saida, sizes)
        p('strength %.2f: files over %.1fx: %d; first-fold total (1440 x DPR 2) %d B (m05-luz-1672w %d, m06-luz-396w %d) vs cap %d' % (
            s, RATIO_MAX, len(over), total, luz1672, luz396, FIRST_FOLD_CAP))
        if not over and total <= FIRST_FOLD_CAP:
            chosen = (s, results, total)
            break
        p('strength %.2f does not pass: lowering the grain (never the pixels)' % s)
    if chosen is None:
        p('STOP: no strength down to %.2f passes the gates; nothing was written. The table above is the report.' % STRENGTHS[-1])
        sys.exit(3)
    s, results, total = chosen

    # write
    for r in results:
        path = saida / r.dir / r.name
        path.write_bytes(r.data)
    for r in results:
        d = r.dir
        name = r.name
        if d == D_INICIO:
            upsert(saida / D_INICIO / 'PROVENANCE.md', name, r, tile_sha, script_sha, s, 'table')
        elif d in (D_FAIXAS, D_FAIXAS_PUB):
            upsert(saida / D_FAIXAS / 'PROVENANCE.md', name, r, tile_sha, script_sha, s, 'table')
        elif d == D_ACESSO:
            upsert(saida / D_ACESSO / 'PROVENANCE.md', name, r, tile_sha, script_sha, s, 'pipe')
        if name == 'a05-rua-fundo-1672w.webp':
            update_manifest_a05(saida, r)
    evidence(jobs, tile, s)

    p('')
    p('FINAL STRENGTH %.2f (skin x%.1f, white x%.1f); first-fold total %d B <= %d' % (s, SKIN_MULT, WHITE_MULT, total, FIRST_FOLD_CAP))
    p('')
    p('| file | BASE B | flat encode B | grained B | grained/flat | grained/BASE | cap (grained +5 %) |')
    p('|---|---|---|---|---|---|---|')
    for r in results:
        p('| %s | %d | %d | %d | %.2fx | %.2fx | %d |' % (r.name, r.base_bytes, r.flat_bytes, r.bytes, r.ratio, r.bytes / r.base_bytes, math.ceil(r.bytes * 1.05)))
    p('')
    p('files written: %d; PROVENANCE rows updated: %d' % (len(results), len(results)))


if __name__ == '__main__':
    main()
