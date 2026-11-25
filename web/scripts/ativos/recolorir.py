# C1 "hora azul": recolours the raster art by an exact colour map. Pillow + stdlib only (no numpy, no generator).
#
#   py -3.12 -I -X utf8 web/scripts/ativos/recolorir.py --mestres .oc/mestres --saida web --olhar .oc/olhar
#
# What it does, per served raster (src/assets/cenas, public/cenas, public/molduras, public/ilustracoes; the lamp-light
# layers `*-luz-*` and the app captures under public/telas are not touched):
#   1. Reads the file from `.oc/originais/` (a copy made on the first run), so a rerun always starts from the same bytes.
#   2. Ground mask. A pixel is "ground" when it is within +-3 per channel of a ground token (papel, areia, cacau, noite-cartao,
#      texto-2, noite-2) AND its 4-connected component of the SAME token touches the plate border (the card's "connected to the
#      border" rule, kept per token so a dark outline that touches a light wall does not join the wall). Thin dark ink (a
#      cacau line narrower than the opening kernel) is not ground and keeps its colour. In `figure boxes` (axis-aligned
#      fractions of the plate, below) the cru (areia) and cafe (cacau) pixels stay too. Pixels that are a mix of two tokens
#      (gradients, AA seams, the honey glow over a dark wall) are recoloured as the same mix of the NEW tokens when they
#      touch the ground mask through a shared token.
#   3. Anti-aliased edge pixels (up to two pixels out of the mask) are re-mixed between the old and the new ground colour.
#   4. Olive objects (the olive hue family) go to petroleo with their lightness kept.
#   5. Same format, size and encoder as the file had. Lossy files are calibrated on the decoded output: the ground input is
#      shifted until the decoded ground is within 1 per channel of the token (up to four encodes).
#   6. Writes the PROVENANCE row (old sha -> new sha, colour-map version, script sha) and updates the MANIFESTO.json files
#      that record sha and bytes (a05-rua, a43-porta). Previews (before | after) go to --olhar.
#
# Honest limits (also in the card handoff): the served file is the source for every file (the lossless masters and the export
# scripts of the earlier cards are not in this checkout), so a lossy file is re-encoded from a lossy decode; the figure boxes
# exist only for the M05 plate; olive in Juliana's box is not told apart from the other olive.
import argparse
import hashlib
import io
import json
import os
import re
import shutil
import sys
import time

from PIL import Image, ImageFilter, features

VERSAO = 'c1-hora-azul-v1'
DATA = '2026-11-25'
DEBUG_REGIAO = None
SOMENTE = []  # while debugging: keep only the files whose relative path contains one of these strings
TOL_PURO = 3
TOL_MIX = 4
PASSOS = 4
RAIZES = ['src/assets/cenas', 'public/cenas', 'public/molduras', 'public/ilustracoes']
EXT = ('.png', '.webp', '.avif')


def rgb(s):
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))


# nome, velho, novo. The first six are the ground; the last two are the honey that does not change.
CHAO = [
    ('papel', 'F8F6EB', 'F5F0E6'),
    ('areia', 'EADDC5', 'DDDAE4'),
    ('cacau', '2B2320', '211E40'),
    ('noite-cartao', '3A302B', '2F2B58'),
    ('texto-2', '6E6560', '5B5884'),
    ('noite-2', 'B9C09F', 'C3C1DD'),
    ('mel', 'F2C14E', 'F5BA4D'),
    ('mel-claro', 'F7D684', 'FECA65'),
]
FIXOS = [('lume', 'F5BA4D'), ('lume-claro', 'FECA65')]
NG = len(CHAO)
PAREAVEIS = [0, 1, 2, 4]  # not noite-2 (sage, text only), the two old honeys (flat only) or noite-cartao (its AA seams go through the edge re-mix: as a pair end it pulled the grain of brown wood into the ground)
VELHO = [rgb(a) for _, a, _ in CHAO] + [rgb(x) for _, x in FIXOS]
NOVO = [rgb(b) for _, _, b in CHAO] + [rgb(x) for _, x in FIXOS]
NOMES = [n for n, _, _ in CHAO] + [n for n, _ in FIXOS]
PROTEGIDOS = (1, 2)  # areia (cru) and cacau (cafe) stay inside the figure boxes
PETROLEO = rgb('2D6268')
OLIVA_REF_Y = 0.2126 * 0x69 + 0.7152 * 0x72 + 0.0722 * 0x55

# Figure boxes of the M05 plate, in master px (1672x941): Juliana's hair and Icaro's trousers. Other plates have none.
CAIXAS_M05 = [(527, 105, 700, 470), (1010, 540, 1150, 850)]
M05_CORTES = {'': (0, 1672), '390c': (473, 1672)}

PARES = []
for _i in PAREAVEIS:
    for _j in [x for x in PAREAVEIS if x > _i] + [NG, NG + 1]:
        _a, _b = VELHO[_i], VELHO[_j]
        _d = tuple(_b[k] - _a[k] for k in range(3))
        PARES.append((_i, _j, _a, _d, sum(x * x for x in _d), tuple(min(_a[k], _b[k]) - TOL_MIX for k in range(3)), tuple(max(_a[k], _b[k]) + TOL_MIX for k in range(3))))

SEM_RESULTADO = object()


def classificar(c):
    """('p', i, novo) for a pure ground colour, ('m', i, j, novo, dom, peso) for a mix of two tokens, None otherwise."""
    r0, g0, b0 = c
    melhor_i, melhor = -1, 999
    for i in range(NG):
        a = VELHO[i]
        d = max(abs(r0 - a[0]), abs(g0 - a[1]), abs(b0 - a[2]))
        if d < melhor:
            melhor_i, melhor = i, d
    if melhor <= TOL_PURO:
        return ('p', melhor_i, NOVO[melhor_i])
    achado = None
    for i, j, a, d, dd, lo, hi in PARES:
        if r0 < lo[0] or r0 > hi[0] or g0 < lo[1] or g0 > hi[1] or b0 < lo[2] or b0 > hi[2]:
            continue
        t = ((r0 - a[0]) * d[0] + (g0 - a[1]) * d[1] + (b0 - a[2]) * d[2]) / dd
        t = 0.0 if t < 0 else 1.0 if t > 1 else t
        res = max(abs(r0 - (a[0] + t * d[0])), abs(g0 - (a[1] + t * d[1])), abs(b0 - (a[2] + t * d[2])))
        if res <= TOL_MIX and (achado is None or res < achado[0]):
            achado = (res, i, j, t)
    if achado is None:
        return None
    _, i, j, t = achado
    wi, wj = 1 - t, t
    peso_chao = wi + (wj if j < NG else 0.0)
    if peso_chao < 0.2:
        return None
    novo = tuple(int(round(wi * NOVO[i][k] + wj * NOVO[j][k])) for k in range(3))
    dom, peso = (i, wi) if wi >= wj else (j, wj)
    return ('m', i, j, novo, dom, peso)


BARRO = rgb('B5543A')  # day; the night barro 773726 is this colour at 0.66 of the lightness


def oliva_para(c, barro):
    """The olive hue family -> petroleo (or barro in Juliana's box) with the lightness ratio kept; None when not olive."""
    r, g, b = c
    mx, mn = max(r, g, b), min(r, g, b)
    if mx == mn:
        return None
    d = mx - mn
    s = d / mx
    if mx == r:
        hue = 60 * (((g - b) / d) % 6)
    elif mx == g:
        hue = 60 * ((b - r) / d + 2)
    else:
        return None
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    if not (52 <= hue <= 105 and 0.10 <= s <= 0.65 and 40 <= y <= 170):
        return None
    k = y / OLIVA_REF_Y
    if barro:
        k = k if k >= 1 else max(0.0, 1 - 1.7 * (1 - k))  # olive night is 0.80 of olive day, barro night is 0.66 of barro day
        base = BARRO
    else:
        base = PETROLEO
    return tuple(max(0, min(255, int(round(base[i] * k)))) for i in range(3))


def pixels(im):
    return list(getattr(im, 'get_flattened_data', im.getdata)())


def sha(b):
    return hashlib.sha256(b).hexdigest()


def webp_sem_perda(dados):
    return b'VP8L' in dados[:40]


JULIANA_M05 = (527, 100, 880, 941)  # master px: her body, hair to hands, left of the baby's far hand


def juliana_da(nome, w, h):
    m = re.match(r'm05-sol-(390c-)?', nome)
    if not m:
        for padrao, _, jul in FIGURAS:
            if re.match(padrao, nome):
                return None if jul is None else (int(jul[0] * w), int(jul[1] * h), int(jul[2] * w) + 1, int(jul[3] * h) + 1)
        return None
    x0, x1 = M05_CORTES['390c' if m.group(1) else '']
    a, b, c, d = JULIANA_M05
    lar = x1 - x0
    fx0, fx1 = (a - x0) / lar, (c - x0) / lar
    return (max(0, int(fx0 * w)), int(b / 941 * h), min(w, int(fx1 * w) + 1), h)


def caixas_da(nome, w, h):
    m = re.match(r'm05-sol-(390c-)?', nome)
    if m:
        x0, x1 = M05_CORTES['390c' if m.group(1) else '']
        lar = x1 - x0
        out = []
        for (a, b, c, d) in CAIXAS_M05:
            fx0, fx1 = (a - x0) / lar, (c - x0) / lar
            if fx1 <= 0 or fx0 >= 1:
                continue
            out.append((max(0, int(fx0 * w)), int(b / 941 * h), min(w, int(fx1 * w) + 1), min(h, int(d / 941 * h) + 1)))
        return out
    for padrao, protegidos, _ in FIGURAS:
        if re.match(padrao, nome):
            return [(int(a * w), int(b * h), min(w, int(c * w) + 1), min(h, int(d * h) + 1)) for (a, b, c, d) in protegidos]
    return []


# Figure boxes of the other plates (cru trousers and cafe hair stay; Juliana's olive goes to barro): axis-aligned fractions
# of the served plate, read off the before-previews of the first run. pattern, protected boxes (x0, y0, x1, y1), Juliana's box.
FIGURAS = [
    (r'm05-maos-390c', [(0.0, 0.05, 0.16, 0.70), (0.02, 0.76, 0.38, 1.0), (0.58, 0.02, 0.80, 0.20), (0.58, 0.76, 0.82, 1.0)], (0.0, 0.34, 0.34, 0.80)),
    (r'm05-maos-(1472|1640)w', [(0.29, 0.06, 0.43, 0.62), (0.31, 0.76, 0.45, 1.0), (0.59, 0.03, 0.71, 0.22), (0.58, 0.76, 0.72, 1.0)], (0.28, 0.35, 0.46, 0.80)),
    (r'm12-heroi', [(0.08, 0.01, 0.30, 0.22), (0.26, 0.08, 0.50, 0.62), (0.0, 0.50, 0.34, 1.0), (0.28, 0.76, 0.62, 1.0)], None),
    (r'm12-familia', [(0.16, 0.02, 0.48, 0.25), (0.44, 0.09, 0.76, 0.80), (0.03, 0.77, 0.44, 1.0), (0.50, 0.78, 0.90, 1.0)], (0.46, 0.38, 0.66, 0.90)),
    (r'm04-(recorte|faixa|\d|heroi)', [], (0.2, 0.0, 1.0, 1.0)),
    (r'm01-heroi-390c', [], (0.10, 0.20, 0.40, 0.80)),
    (r'm01-heroi', [], (0.0, 0.20, 0.31, 0.80)),
]


def processar(dados, rel, cache, global_):
    nome = os.path.basename(rel)
    im = Image.open(io.BytesIO(dados))
    fmt = im.format
    im.load()
    tem_alfa = 'A' in im.getbands() or (im.mode == 'P' and 'transparency' in im.info)
    rgba = im.convert('RGBA')
    w, h = rgba.size
    n = w * h
    pix = pixels(rgba.convert('RGB'))
    alfa = rgba.getchannel('A').tobytes()
    res = [None] * n
    for k in range(n):
        if alfa[k] == 0:
            continue
        p = pix[k]
        r = cache.get(p, SEM_RESULTADO)
        if r is SEM_RESULTADO:
            r = cache[p] = classificar(p)
        res[k] = r
    # figure boxes: cru and cafe stay
    for (x0, y0, x1, y1) in caixas_da(nome, w, h):
        for y in range(y0, y1):
            for k in range(y * w + x0, y * w + x1):
                r = res[k]
                if r is None:
                    continue
                if (r[0] == 'p' and r[1] in PROTEGIDOS) or (r[0] == 'm' and r[4] in PROTEGIDOS and r[5] >= 0.5):
                    res[k] = None
    # thin dark ink is not ground: open the cacau mask and keep what survives
    if not global_:
        raio = max(1, min(3, round(3 * w / 1672)))
        mascara = bytes(255 if (r is not None and r[0] == 'p' and r[1] == 2) else 0 for r in res)
        aberta = Image.frombytes('L', (w, h), mascara).filter(ImageFilter.MinFilter(2 * raio + 1)).filter(ImageFilter.MaxFilter(2 * raio + 1)).tobytes()
        for k in range(n):
            if mascara[k] and not aberta[k]:
                res[k] = None
    # token sets and the ground mask
    tm = bytearray(n)
    puro = bytearray(n)
    mix = bytearray(n)
    for k in range(n):
        r = res[k]
        if r is None:
            continue
        if r[0] == 'p':
            puro[k] = r[1] + 1
            tm[k] = 1 << r[1]
        else:
            mix[k] = 1
            tm[k] = (1 << r[1]) | ((1 << r[2]) if r[2] < NG else 0)
    vis = bytearray(n)
    pilha = []
    if global_:
        for k in range(n):
            if res[k] is not None:
                vis[k] = 1
    else:
        def semear(k):
            if puro[k] and not vis[k]:
                vis[k] = 1
                pilha.append(k)
        for x in range(w):
            semear(x)
            semear((h - 1) * w + x)
        for y in range(h):
            semear(y * w)
            semear(y * w + w - 1)
        if alfa.count(0):  # a plate with a transparent margin: its edge is where the opaque pixels meet the transparent ones
            for k in range(n):
                if alfa[k] and puro[k] and not vis[k]:
                    x = k % w
                    if (x > 0 and not alfa[k - 1]) or (x < w - 1 and not alfa[k + 1]) or (k >= w and not alfa[k - w]) or (k + w < n and not alfa[k + w]):
                        semear(k)
        while pilha:
            k = pilha.pop()
            c = puro[k]
            x = k % w
            if x > 0 and puro[k - 1] == c and not vis[k - 1]:
                vis[k - 1] = 1
                pilha.append(k - 1)
            if x < w - 1 and puro[k + 1] == c and not vis[k + 1]:
                vis[k + 1] = 1
                pilha.append(k + 1)
            if k >= w and puro[k - w] == c and not vis[k - w]:
                vis[k - w] = 1
                pilha.append(k - w)
            if k + w < n and puro[k + w] == c and not vis[k + w]:
                vis[k + w] = 1
                pilha.append(k + w)
        # flat ground fields that do not touch the border (a cream or honey panel inside a white card): a component of a
        # non-protected token that covers at least 2.5% of the plate. Areia and cacau never qualify by area (cru and cafe).
        visto = bytearray(n)
        minimo = int(0.025 * n)
        for k0 in range(n):
            c = puro[k0]
            if not c or vis[k0] or visto[k0] or (c - 1) in PROTEGIDOS:
                continue
            comp = [k0]
            visto[k0] = 1
            i = 0
            while i < len(comp):
                k = comp[i]
                i += 1
                x = k % w
                for kk in ((k - 1) if x > 0 else -1, (k + 1) if x < w - 1 else -1, (k - w) if k >= w else -1, (k + w) if k + w < n else -1):
                    if kk >= 0 and puro[kk] == c and not visto[kk] and not vis[kk]:
                        visto[kk] = 1
                        comp.append(kk)
            if len(comp) >= minimo:
                for k in comp:
                    vis[k] = 1
        # mixes: ground-ground mixes (gradients, AA seams) reach at most a few pixels from a pure ground pixel, so a speckle
        # inside a brown object is not pulled in; ground-honey mixes (the glow over a dark wall) have no limit.
        profundidade = max(2, round(3 * w / 1672))
        deep = bytearray(n)
        pilha = [k for k in range(n) if vis[k]]
        while pilha:
            k = pilha.pop()
            t = tm[k]
            x = k % w
            for kk in ((k - 1) if x > 0 else -1, (k + 1) if x < w - 1 else -1, (k - w) if k >= w else -1, (k + w) if k + w < n else -1):
                if kk >= 0 and mix[kk] and not vis[kk] and (tm[kk] & t):
                    r2 = res[kk]
                    if r2[2] < NG:  # ground-ground
                        if deep[k] + 1 > profundidade:
                            continue
                        deep[kk] = deep[k] + 1
                    else:
                        deep[kk] = deep[k]
                    vis[kk] = 1
                    pilha.append(kk)
    if DEBUG_REGIAO and SOMENTE:
        x0, y0, x1, y1 = DEBUG_REGIAO
        cont = {}
        for y in range(y0, y1):
            for x in range(x0, x1):
                k = y * w + x
                cont.setdefault((pix[k], res[k] and res[k][0], bool(vis[k])), 0)
                cont[(pix[k], res[k] and res[k][0], bool(vis[k]))] += 1
        for (c, kind, v), q in sorted(cont.items(), key=lambda kv: -kv[1])[:30]:
            print('  dbg #%02X%02X%02X kind=%s vis=%s n=%d oliva=%s' % (c[0], c[1], c[2], kind, v, q, oliva_para(c, False)))
    saida = list(pix)
    por_classe = [[] for _ in range(NG)]
    mudados = 0
    for k in range(n):
        if vis[k]:
            r = res[k]
            if r[0] == 'p':
                saida[k] = r[2]
                por_classe[r[1]].append(k)
            else:
                saida[k] = r[3]
            mudados += 1
    # anti-aliased edge pixels: up to two pixels out of the mask, re-mixed between the old and the new ground
    remisturados = 0
    faixa = bytearray(n)
    if mudados:
        masc = Image.frombytes('L', (w, h), bytes(vis).translate(bytes([0, 255]) + bytes(254)))
        dil = masc.filter(ImageFilter.MaxFilter(5)).tobytes()
        for k in range(n):
            if dil[k] and not vis[k] and alfa[k]:
                faixa[k] = 1
        for k in range(n):
            if not faixa[k] or res[k] is not None:
                continue
            x, y = k % w, k // w
            g_velho = None
            for rr in (1, 2, 3):
                for yy in range(max(0, y - rr), min(h, y + rr + 1)):
                    for xx in range(max(0, x - rr), min(w, x + rr + 1)):
                        kk = yy * w + xx
                        if vis[kk]:
                            g_velho = kk
                            break
                    if g_velho is not None:
                        break
                if g_velho is not None:
                    break
            if g_velho is None:
                continue
            sr = sg = sb = cnt = 0
            for yy in range(max(0, y - 3), min(h, y + 4)):
                base = yy * w
                for xx in range(max(0, x - 3), min(w, x + 4)):
                    kk = base + xx
                    if not vis[kk] and not faixa[kk] and alfa[kk]:
                        c = pix[kk]
                        sr += c[0]
                        sg += c[1]
                        sb += c[2]
                        cnt += 1
            if not cnt:
                continue
            f = (sr / cnt, sg / cnt, sb / cnt)
            go = pix[g_velho]
            gn = saida[g_velho]
            d = (go[0] - f[0], go[1] - f[1], go[2] - f[2])
            dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]
            if dd < 400:
                continue
            p = pix[k]
            t = ((p[0] - f[0]) * d[0] + (p[1] - f[1]) * d[1] + (p[2] - f[2]) * d[2]) / dd
            if t < 0.02:
                continue
            t = 1.0 if t > 1 else t
            if max(abs(p[0] - (f[0] + t * d[0])), abs(p[1] - (f[1] + t * d[1])), abs(p[2] - (f[2] + t * d[2]))) > 20:
                continue
            saida[k] = tuple(max(0, min(255, int(round(p[i] + t * (gn[i] - go[i]))))) for i in range(3))
            remisturados += 1
    # olive objects: petroleo, barro inside Juliana's box
    olivas = 0
    cache_o = {}
    jul = juliana_da(nome, w, h)
    for k in range(n):
        if vis[k] or not alfa[k] or saida[k] is not pix[k]:
            continue
        p = pix[k]
        no_box = bool(jul) and jul[0] <= k % w < jul[2] and jul[1] <= k // w < jul[3]
        chave = (p, no_box)
        o = cache_o.get(chave, SEM_RESULTADO)
        if o is SEM_RESULTADO:
            o = cache_o[chave] = oliva_para(p, no_box)
        if o is not None:
            saida[k] = o
            olivas += 1
    info = {'fmt': fmt, 'w': w, 'h': h, 'alfa': tem_alfa, 'mudados': mudados, 'remix': remisturados, 'oliva': olivas,
            'fracao': round(mudados / n, 4)}
    return info, rgba, pix, saida, por_classe


def montar(info, rgba, saida):
    img = Image.new('RGB', (info['w'], info['h']))
    img.putdata(saida)
    if info['alfa']:
        img = img.convert('RGBA')
        img.putalpha(rgba.getchannel('A'))
    return img


def codificar(img, fmt, lossless, qualidade):
    b = io.BytesIO()
    if fmt == 'PNG':
        img.save(b, 'PNG', optimize=True)
    elif fmt == 'WEBP':
        if lossless:
            img.save(b, 'WEBP', lossless=True, quality=100, method=6, exact=True)
        else:
            img.save(b, 'WEBP', quality=qualidade, method=6)
    elif fmt == 'AVIF':
        img.save(b, 'AVIF', quality=75, speed=6, subsampling='4:4:4', range='full')
    else:
        raise ValueError(fmt)
    return b.getvalue()


def desvio(dec_rgb, por_classe, w):
    """Per ground class, the median decoded colour on the pure-ground pixels (sampled) vs the new token."""
    devs = []
    for i in range(NG):
        ks = por_classe[i]
        if len(ks) < 50:
            devs.append(None)
            continue
        passo = max(1, len(ks) // 2500)
        amostra = [dec_rgb.getpixel((k % w, k // w)) for k in ks[::passo]]
        med = []
        for c in range(3):
            v = sorted(p[c] for p in amostra)
            med.append(v[len(v) // 2])
        devs.append(tuple(NOVO[i][c] - med[c] for c in range(3)))
    return devs


def calibrar(info, rgba, saida, por_classe, dados_orig, fmt):
    sem_perda = fmt == 'PNG' or (fmt == 'WEBP' and webp_sem_perda(dados_orig))
    qual = 82
    if fmt == 'WEBP' and not sem_perda:
        base = os.path.basename(info['rel'])
        stem = re.sub(r'\.webp$', '', base)
        tab = {'m05-sol-1672w': 86, 'm06-apagada-792w': 92, 'm06-apagada-900w': 92}
        if stem in tab:
            qual = tab[stem]
        else:
            ref = Image.open(io.BytesIO(dados_orig))
            ref.load()
            melhor = None
            for q in (82, 86, 92):
                tam = len(codificar(ref, 'WEBP', False, q))
                if melhor is None or abs(tam - len(dados_orig)) < melhor[0]:
                    melhor = (abs(tam - len(dados_orig)), q)
            qual = melhor[1]
    if sem_perda:
        return codificar(montar(info, rgba, saida), fmt, sem_perda, qual), {'passes': 1, 'max_dev': None, 'qualidade': None, 'sem_perda': True}
    ajuste = [(0, 0, 0)] * NG
    melhor = None
    entrada = list(saida)
    for passo in range(PASSOS):
        for i in range(NG):
            cor = tuple(max(0, min(255, NOVO[i][c] + ajuste[i][c])) for c in range(3))
            for k in por_classe[i]:
                entrada[k] = cor
        dados = codificar(montar(info, rgba, entrada), fmt, False, qual)
        dec = Image.open(io.BytesIO(dados)).convert('RGB')
        devs = desvio(dec, por_classe, info['w'])
        mx = max([max(abs(c) for c in d) for d in devs if d is not None] or [0])
        if melhor is None or mx < melhor[0] or (mx == melhor[0] and len(dados) < len(melhor[1])):
            melhor = (mx, dados, passo)
        if mx <= 1:
            break
        print('   calibration pass %d: max dev %d, per class %s' % (passo, mx, devs))
        ajuste = [tuple(ajuste[i][c] + (devs[i][c] if devs[i] else 0) for c in range(3)) for i in range(NG)]
    return melhor[1], {'passes': passo + 1, 'escolhido': melhor[2], 'max_dev': melhor[0], 'qualidade': qual, 'sem_perda': False}


def familia(rel):
    return re.sub(r'(-\d+w|@\dx)(\.\w+)$', '', rel)


def folha(linhas, caminho):
    larg, alt = 520, 340
    f = Image.new('RGB', (larg * 2 + 10, (alt + 6) * len(linhas)), (128, 128, 128))
    for r, (a, b) in enumerate(linhas):
        for c, im in enumerate((a, b)):
            t = im.copy()
            t.thumbnail((larg, alt))
            if t.mode == 'RGBA':
                fundo = Image.new('RGB', t.size, (128, 128, 128))
                fundo.paste(t, mask=t.getchannel('A'))
                t = fundo
            f.paste(t, (c * (larg + 10), r * (alt + 6)))
    f.save(caminho)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mestres', required=True)
    ap.add_argument('--saida', required=True)
    ap.add_argument('--olhar', required=True)
    args = ap.parse_args()
    web = args.saida
    oc = os.path.dirname(os.path.abspath(args.olhar))
    originais = os.path.join(oc, 'originais')
    os.makedirs(args.olhar, exist_ok=True)
    script_sha = sha(open(os.path.abspath(__file__), 'rb').read())
    camadas_sha = sha(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'exportar_camadas.py'), 'rb').read())
    avif_ok = features.check('avif')
    print('Pillow %s, avif=%s, script sha %s' % (Image.__version__, avif_ok, script_sha))
    for m in sorted(os.listdir(args.mestres)):
        print('master %s %s' % (m, sha(open(os.path.join(args.mestres, m), 'rb').read())[:12]))
    arquivos = []
    for raiz in RAIZES:
        for dp, _, fn in os.walk(os.path.join(web, raiz)):
            for f in sorted(fn):
                if f.lower().endswith(EXT) and '-luz-' not in f:
                    arquivos.append(os.path.relpath(os.path.join(dp, f), web).replace('\\', '/'))
    if SOMENTE:
        arquivos = [a for a in arquivos if any(s in a for s in SOMENTE)]
    cache = {}
    linhas_prov = {}
    previa = {}
    totais = {'antes': 0, 'depois': 0}
    shas = {}
    for rel in arquivos:
        t0 = time.time()
        origem = os.path.join(originais, rel)
        destino = os.path.join(web, rel)
        if not os.path.exists(origem):
            os.makedirs(os.path.dirname(origem), exist_ok=True)
            shutil.copyfile(destino, origem)
        dados = open(origem, 'rb').read()
        if rel.startswith('public/ilustracoes'):
            # transparent-margin line drawings in cafe ink: no ground token to recolour, the ink stays (cafe), the olive is noise
            print('UNCHANGED %s (line drawing in cafe ink on a transparent ground; no ground role to recolour)' % rel)
            shutil.copyfile(origem, destino)
            continue
        if rel.lower().endswith('.avif') and not avif_ok:
            print('SKIP (no AVIF in this Pillow) %s' % rel)
            continue
        try:
            info, rgba, pix, saida, por_classe = processar(dados, rel, cache, rel.startswith('public/molduras'))
            info['rel'] = rel
            if info['mudados'] == 0 and info['oliva'] < 500:
                # no ground and no real olive object: the file is not part of the colour map, so it is not re-encoded
                topo = {}
                for p in pix:
                    topo[p] = topo.get(p, 0) + 1
                print('UNCHANGED %s (ground 0, olive %d, edge %d); top %s' % (rel, info['oliva'], info['remix'], ' '.join(
                    '#%02X%02X%02X:%d' % (c[0], c[1], c[2], q) for c, q in sorted(topo.items(), key=lambda kv: -kv[1])[:6])))
                shutil.copyfile(origem, destino)
                continue
            novos, cal = calibrar(info, rgba, saida, por_classe, dados, info['fmt'])
        except Exception as e:  # report and go on, so one bad file does not hide the rest
            print('FAIL %s: %r' % (rel, e))
            continue
        open(destino, 'wb').write(novos)
        velho_sha, novo_sha = sha(dados), sha(novos)
        shas[rel] = (velho_sha, novo_sha, len(dados), len(novos), info['w'], info['h'])
        totais['antes'] += len(dados)
        totais['depois'] += len(novos)
        print('%s %s %dx%d bytes %d->%d chg=%.1f%% remix=%d oliva=%d cal=%s %.1fs' % (
            rel, info['fmt'], info['w'], info['h'], len(dados), len(novos), 100 * info['fracao'], info['remix'], info['oliva'], cal, time.time() - t0))
        sys.stdout.flush()
        fam = familia(rel)
        area = info['w'] * info['h']
        if fam not in previa or area > previa[fam][0] or (area == previa[fam][0] and rel.endswith('.webp')):
            antes = Image.open(io.BytesIO(dados))
            antes.load()
            depois = Image.open(io.BytesIO(novos))
            depois.load()
            previa[fam] = (area, antes.convert('RGBA'), depois.convert('RGBA'))
        # PROVENANCE row
        pasta = os.path.dirname(destino)
        prov = os.path.join(pasta, 'PROVENANCE.md')
        if not os.path.exists(prov):
            prov = os.path.join(web, 'src/assets/cenas/inicio-faixas/PROVENANCE.md')
        prov = os.path.normpath(prov)  # one key per file (a mixed / and \ spelling made two keys and the second write replaced the first section)
        nome = os.path.basename(rel)
        a05 = nome.startswith('a05-rua-fundo')
        a43 = nome.startswith('a43-porta-fundo')
        fonte = 'served file %s sha256:%s (%d B), %s' % (nome, velho_sha, len(dados), 'recoloured from the served file (no lossless master in this card)')
        script = 'web/scripts/ativos/recolorir.py sha256 %s' % script_sha
        escala = '1:1'
        if a05 or a43:
            m11 = 'f1d73820c10eb3ee264321c8e6538887e57af61ba8a330eaac5241eb4653f492'
            m10a = '4120836e2626bc66cba05faaa8f99aaabda1b4adbf1eb338838cfeed56d111be'
            fonte = 'DIRECAO_FABLE/6_scenes1/%s sha256:%s; served file before C1 sha256:%s (%d B)' % (
                'M11_street_v3.png' if a05 else '10a_porta.png', m11 if a05 else m10a, velho_sha, len(dados))
            script = 'web/scripts/ativos/exportar_camadas.py sha256:%s; recolour: web/scripts/ativos/recolorir.py sha256 %s' % (camadas_sha, script_sha)
        enc = {'PNG': 'PNG', 'WEBP': 'WebP', 'AVIF': 'AVIF'}[info['fmt']]
        op = ('%s colour map (ground tokens papel F8F6EB->F5F0E6, areia EADDC5->DDDAE4, cacau 2B2320->211E40, noite-cartao 3A302B->2F2B58, '
              'texto-2 6E6560->5B5884, noite-2 B9C09F->C3C1DD; olive->petroleo 2D6268); %d ground px (%.1f%%), %d edge px re-mixed, %d olive px; '
              'encoder %s%s; %s scale, same WxH as before; calibration %s') % (
            VERSAO, info['mudados'], 100 * info['fracao'], info['remix'], info['oliva'], enc,
            '' if cal.get('sem_perda') else ' lossy q%s' % cal['qualidade'], escala, json.dumps(cal))
        linha = '| %s | %s | %d | %dx%d | %s | %s | %s | %s |' % (nome, novo_sha, len(novos), info['w'], info['h'], fonte, script, op, DATA)
        linhas_prov.setdefault(prov, []).append(linha)
    # PROVENANCE: replace the C1 section, placed before a `## cap_open` section when there is one
    for prov, linhas in linhas_prov.items():
        texto = open(prov, encoding='utf-8').read()
        texto = re.sub(r'\n## C1 hora azul[\s\S]*?(?=\n## |\Z)', '', texto)
        sec = ('\n## C1 hora azul (%s)\n\nRecoloured by web/scripts/ativos/recolorir.py (%s), one row per changed file; the older rows of the same name above '
               'describe the file before C1.\n\n| file | sha256 | bytes | WxH | source | script (name + sha256) | operation | date |\n|---|---|---|---|---|---|---|---|\n%s\n') % (
            VERSAO, VERSAO, '\n'.join(linhas))
        i = texto.find('\n## cap_open')
        texto = (texto[:i].rstrip('\n') + '\n' + sec + texto[i:]) if i >= 0 else (texto.rstrip('\n') + '\n' + sec)
        open(prov, 'w', encoding='utf-8', newline='\n').write(texto)
    # MANIFESTO.json: a05-rua and a43-porta record the sha and bytes of their bases
    for rel in shas:
        nome = os.path.basename(rel)
        if nome.startswith('a05-rua-fundo'):
            mf = os.path.join(web, 'public/cenas/inicio-faixas/a05-rua.MANIFESTO.json')
            j = json.load(open(mf, encoding='utf-8'))
            j['base']['sha256'], j['base']['bytes'] = shas[rel][1], shas[rel][3]
            json.dump(j, open(mf, 'w', encoding='utf-8', newline='\n'), indent=2, ensure_ascii=False)
            open(mf, 'a', encoding='utf-8').write('\n')
        if nome.startswith('a43-porta-fundo'):
            mf = os.path.join(web, 'public/cenas/acesso/a43-porta.MANIFESTO.json')
            j = json.load(open(mf, encoding='utf-8'))
            for r in j['base']['tiers']:
                if r['file'].endswith(nome):
                    r['sha256'], r['bytes'] = shas[rel][1], shas[rel][3]
            json.dump(j, open(mf, 'w', encoding='utf-8', newline='\n'), indent=2, ensure_ascii=False)
            open(mf, 'a', encoding='utf-8').write('\n')
    json.dump(shas, open(os.path.join(args.olhar, 'c1_shas.json'), 'w'), indent=1)
    # previews: before | after, six families per sheet
    fams = sorted(previa)
    for n in range(0, len(fams), 6):
        folha([(previa[f][1], previa[f][2]) for f in fams[n:n + 6]], os.path.join(args.olhar, 'c1_folha_%d.png' % (n // 6 + 1)))
        print('folha %d: %s' % (n // 6 + 1, ', '.join(fams[n:n + 6])))
    print('total bytes %d -> %d, %d files' % (totais['antes'], totais['depois'], len(shas)))


if __name__ == '__main__':
    main()
