"""Recortes da composição de referência do Início (fable/home-composicao).

De cada placa já existente sai um RECORTE: o fundo chapado (parede e chão) vira transparente e o CSS da página desenha
a parede e o chão com os tokens, de modo que a mesma composição serve as duas paletas sem emenda. O que é desenhado
(pessoas, móveis, luz) ganha grão de papel; o fundo e a luz ficam lisos. A paleta B ("hora azul") troca as cores por
mapa (CARD_C1, "The colour map"): nenhuma figura é redesenhada, pele e cabelo não mudam.

Uso (da pasta web/):  python scripts/composicao/exportar_recortes.py
Só Pillow. Saída: public/composicao/a/*.webp e public/composicao/b/*.webp, mais medidas.json.
"""
from __future__ import annotations

import json
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SAIDA = os.path.join(RAIZ, 'public', 'composicao')


def hx(s: str) -> tuple[int, int, int]:
    s = s.lstrip('#')
    return int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)


# Tokens de hoje (A) e da hora azul (B).
PAPEL, AREIA, CACAU, CARTAO, CHAO = hx('F8F6EB'), hx('EADDC5'), hx('2B2320'), hx('3A302B'), hx('6E6560')
OLIVA, OLIVA_TINTA, OLIVA_NOITE, NOITE2, MEL, MEL_CLARO = hx('697255'), hx('4F5740'), hx('565B3E'), hx('B9C09F'), hx('F2C14E'), hx('F7D684')
CAL, LADRILHO, ANIL, ANIL2, SERENO = hx('F5F0E6'), hx('DDDAE4'), hx('211E40'), hx('2F2B58'), hx('5B5884')
PETROLEO, PETROLEO_TINTA, BARRO, NEVOA, LUME, LUME_CLARO = hx('2D6268'), hx('22494E'), hx('B5543A'), hx('C3C1DD'), hx('F5BA4D'), hx('FECA65')
BREU, BREU_B = hx('18110F'), hx('14122C')

# Cores que não mudam: âncoras de identidade, para a mistura de borda entre uma cor trocada e uma mantida.
FIXAS = [hx('F5BA4D'), hx('FECA65'), hx('F0B49A'), hx('FEFEFE'), hx('F6EDDD'), hx('A2796B'), hx('000000')]


def perto(c, t, lim):
    return abs(c[0] - t[0]) <= lim and abs(c[1] - t[1]) <= lim and abs(c[2] - t[2]) <= lim


def mascara_exata(im: Image.Image, cor, lim: int) -> Image.Image:
    """Máscara L (255 onde o pixel está a até `lim` por canal de `cor`)."""
    r, g, b = im.convert('RGB').split()
    canais = [ch.point([255 if abs(v - t) <= lim else 0 for v in range(256)]) for ch, t in zip((r, g, b), cor)]
    return ImageChops.darker(ImageChops.darker(canais[0], canais[1]), canais[2])


def cor_observada(im: Image.Image, token, lim: int = 4):
    """A cor mais comum da imagem a até `lim` do token (o codificador com perda desloca o chapado em 1 nível)."""
    pequena = im.convert('RGB').resize((max(1, im.width // 3), max(1, im.height // 3)), Image.NEAREST)
    melhor, quantos = None, 0
    for n, c in pequena.getcolors(maxcolors=1 << 24) or []:
        if n > quantos and perto(c, token, lim):
            melhor, quantos = c, n
    return melhor, quantos / (pequena.width * pequena.height)


def ligado_a_borda(masc: Image.Image, bordas: str) -> Image.Image:
    """Dos pixels 255 de `masc`, os ligados às bordas pedidas ('b' baixo, 'e' esquerda, 'd' direita, 't' topo)."""
    m = masc.copy()
    px = m.load()
    w, h = m.size
    sementes = []
    if 'b' in bordas:
        sementes += [(x, h - 1) for x in range(0, w, 3)]
    if 't' in bordas:
        sementes += [(x, 0) for x in range(0, w, 3)]
    if 'e' in bordas:
        sementes += [(0, y) for y in range(0, h, 3)]
    if 'd' in bordas:
        sementes += [(w - 1, y) for y in range(0, h, 3)]
    for s in sementes:
        if px[s] == 255:
            ImageDraw.floodfill(m, s, 128, thresh=0)
    return m.point([255 if v == 128 else 0 for v in range(256)])


def mapa_suave(c, pares, tol: float = 16.0):
    """Troca `c` pela mistura das cores novas na mesma razão em que ele mistura duas âncoras antigas (ou uma só)."""
    melhor_r, saida = tol, c
    n = len(pares)
    for i in range(n):
        ai, bi = pares[i]
        d = ((c[0] - ai[0]) ** 2 + (c[1] - ai[1]) ** 2 + (c[2] - ai[2]) ** 2) ** 0.5
        if d < melhor_r:
            melhor_r = d
            saida = (c[0] + bi[0] - ai[0], c[1] + bi[1] - ai[1], c[2] + bi[2] - ai[2])
    if melhor_r <= 2.5:
        return tuple(max(0, min(255, round(v))) for v in saida)
    for i in range(n):
        ai, bi = pares[i]
        for j in range(i + 1, n):
            aj, bj = pares[j]
            if ai == bi and aj == bj:
                continue
            vx, vy, vz = aj[0] - ai[0], aj[1] - ai[1], aj[2] - ai[2]
            comp = vx * vx + vy * vy + vz * vz
            if comp < 400:
                continue
            t = ((c[0] - ai[0]) * vx + (c[1] - ai[1]) * vy + (c[2] - ai[2]) * vz) / comp
            if t <= 0.02 or t >= 0.98:
                continue
            rx, ry, rz = c[0] - (ai[0] + t * vx), c[1] - (ai[1] + t * vy), c[2] - (ai[2] + t * vz)
            r = (rx * rx + ry * ry + rz * rz) ** 0.5
            if r < melhor_r - 1.5:
                melhor_r = r
                saida = tuple(c[k] + (1 - t) * (bi[k] - ai[k]) + t * (bj[k] - aj[k]) for k in range(3))
    return tuple(max(0, min(255, round(v))) for v in saida)


def recolorir(im: Image.Image, pares_fora, pares_perto=None, perto_de: Image.Image | None = None, caixa_barro=None) -> Image.Image:
    """Aplica o mapa a cada pixel. `pares_perto` vale só onde `perto_de` é 255 (a 2 px de um fundo trocado)."""
    w, h = im.size
    dados = list(im.getdata())
    sinal = list(perto_de.getdata()) if perto_de is not None else None
    memo: dict = {}
    saida = []
    x0 = y0 = x1 = y1 = -1
    if caixa_barro:
        x0, y0, x1, y1 = (round(caixa_barro[0] * w), round(caixa_barro[1] * h), round(caixa_barro[2] * w), round(caixa_barro[3] * h))
    for i, (r, g, b, a) in enumerate(dados):
        if a == 0:
            saida.append((r, g, b, 0))
            continue
        f = 1 if (sinal is not None and sinal[i]) else 0
        if caixa_barro:
            x, y = i % w, i // w
            if x0 <= x < x1 and y0 <= y < y1:
                f |= 2
        chave = (r, g, b, f)
        novo = memo.get(chave)
        if novo is None:
            pares = list(pares_perto if (f & 1 and pares_perto) else pares_fora)
            if f & 2:
                pares = [(a_, BARRO if b_ == PETROLEO else (hx('773726') if b_ == PETROLEO_NOITE else b_)) for a_, b_ in pares]
            novo = mapa_suave((r, g, b), pares)
            memo[chave] = novo
        saida.append((novo[0], novo[1], novo[2], a))
    fora = Image.new('RGBA', im.size)
    fora.putdata(saida)
    return fora


PETROLEO_NOITE = hx('2A5B61')

IDENT = [(c, c) for c in FIXAS]
# O cartão da noite (3A302A) é também a cor do cabelo do Ícaro e da bolsa: nas placas com gente ele fica; só as placas
# sem cabelo (rua, porta) pedem `cartao_noite=True` e trocam cartão por anil-2.
# Dentro do desenho (longe de um fundo trocado) o cacau é `cafe` (traço e cabelo) e a areia é `cru` (calça, cúpula): ficam.
DESENHO_B = [(OLIVA, PETROLEO), (hx('6D7352'), PETROLEO), (OLIVA_TINTA, PETROLEO_TINTA), (OLIVA_NOITE, PETROLEO_NOITE), (hx('565A40'), PETROLEO_NOITE),
             (CARTAO, CARTAO), (CHAO, SERENO), (BREU, BREU), (CACAU, CACAU), (AREIA, AREIA), (PAPEL, PAPEL)] + IDENT
# A até 2 px de uma parede ou de um chão trocado, a mistura de borda leva a cor nova do fundo.
BORDA_B = [(p if p[0] not in (CACAU, AREIA, PAPEL) else (p[0], {CACAU: ANIL, AREIA: LADRILHO, PAPEL: CAL}[p[0]])) for p in DESENHO_B]
TELA_B = [(PAPEL, CAL), (AREIA, LADRILHO), (CACAU, ANIL), (CARTAO, ANIL2), (CHAO, SERENO), (OLIVA, PETROLEO), (OLIVA_TINTA, PETROLEO_TINTA),
          (NOITE2, NEVOA), (MEL, LUME), (MEL_CLARO, LUME_CLARO), (hx('FFFFFF'), hx('FFFFFF'))]


def grao(im: Image.Image, desenho: Image.Image, semente: int) -> Image.Image:
    """Grão de papel só dentro do desenho (máscara `desenho`), em luz suave; o fundo e a luz ficam lisos."""
    import random
    random.seed(semente)
    w, h = im.size
    ruido = Image.effect_noise((w, h), 26).filter(ImageFilter.GaussianBlur(0.55))
    fibra = Image.effect_noise((w // 3 + 1, h // 3 + 1), 14).resize((w, h), Image.BICUBIC)
    ruido = ImageChops.add(ruido, fibra, scale=1, offset=-128)
    rgb = im.convert('RGB')
    textura = ImageChops.soft_light(rgb, Image.merge('RGB', (ruido, ruido, ruido)))
    fora = Image.composite(textura, rgb, desenho).convert('RGBA')
    fora.putalpha(im.getchannel('A'))
    return fora


def placa(nome, origem, fundos, *, caixa_barro=None, areia_ligada=None, medidas=None, largura=None, manter_areia=False, cartao_noite=False):
    """Exporta o recorte de uma placa nas duas paletas. `fundos`: tokens de parede/chão que viram transparência."""
    im = Image.open(os.path.join(RAIZ, origem)).convert('RGBA')
    if largura and largura != im.width:
        im = im.resize((largura, round(im.height * largura / im.width)), Image.LANCZOS)
    w, h = im.size
    alfa0 = im.getchannel('A')
    transparente = Image.new('L', im.size, 0)
    trocado = Image.new('L', im.size, 0)
    info = {'largura': w, 'altura': h}
    for token in fundos:
        obs, fracao = cor_observada(im, token)
        if obs is None:
            continue
        # Só é fundo o chapado LIGADO a uma borda da placa: o cabelo (cacau), a cúpula (papel) e a calça (areia) têm a
        # mesma cor de uma parede ou de um chão, mas ficam fechados dentro do desenho e continuam opacos.
        m = mascara_exata(im, obs, 2)
        m = ligado_a_borda(m, areia_ligada if (token == AREIA and areia_ligada) else 'tbed')
        trocado = ImageChops.lighter(trocado, m)
        if not (token == AREIA and manter_areia):
            transparente = ImageChops.lighter(transparente, m)
        info[f'fundo_{"%02X%02X%02X" % token}'] = round(fracao, 4)
    # 1 px de fundo fica opaco em volta do desenho, para a borda suave não serrilhar.
    furo = transparente.filter(ImageFilter.MinFilter(3))
    perto_do_fundo = trocado.filter(ImageFilter.MaxFilter(7))
    desenho = ImageChops.darker(ImageChops.invert(trocado.filter(ImageFilter.MaxFilter(3))), alfa0)
    for paleta in ('a', 'b'):
        base = im
        if paleta == 'b':
            troca = (lambda ps: [((a_, ANIL2) if a_ == CARTAO else ((a_, BREU_B) if a_ == BREU else (a_, b_))) for a_, b_ in ps]) if cartao_noite else (lambda ps: ps)
            base = recolorir(im, troca(DESENHO_B), troca(BORDA_B), perto_do_fundo, caixa_barro)
            # O fundo exato que ficou opaco (a borda de 1 px e o tapete) leva o token novo, exato.
            for token, novo in ((CACAU, ANIL), (PAPEL, CAL), (AREIA, LADRILHO), (CHAO, SERENO), (CARTAO, ANIL2)):
                if token not in fundos:
                    continue
                obs, _ = cor_observada(im, token)
                if obs is None:
                    continue
                m = ImageChops.darker(mascara_exata(im, obs, 2), trocado)
                base.paste(Image.new('RGBA', im.size, novo + (255,)), (0, 0), m)
        else:
            base = im.copy()
            for token in fundos:
                obs, _ = cor_observada(im, token)
                if obs is None:
                    continue
                m = ImageChops.darker(mascara_exata(im, obs, 2), trocado)
                base.paste(Image.new('RGBA', im.size, token + (255,)), (0, 0), m)
        fora = grao(base, desenho, semente=7)
        a = ImageChops.darker(alfa0, ImageChops.invert(furo))
        fora.putalpha(a)
        destino = os.path.join(SAIDA, paleta, f'{nome}.webp')
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        fora.save(destino, 'WEBP', quality=90, method=5, alpha_quality=100, exact=False)
        info[f'bytes_{paleta}'] = os.path.getsize(destino)
    if medidas is not None:
        medidas[nome] = info
    print(nome, info, flush=True)
    return im


def tela(nome, origem, larguras, medidas):
    im = Image.open(os.path.join(RAIZ, origem)).convert('RGBA')
    b = recolorir(im, TELA_B)
    for paleta, base in (('a', im), ('b', b)):
        for larg in larguras:
            fora = base if larg == base.width else base.resize((larg, round(base.height * larg / base.width)), Image.LANCZOS)
            destino = os.path.join(SAIDA, paleta, f'{nome}-{larg}w.webp')
            os.makedirs(os.path.dirname(destino), exist_ok=True)
            fora.convert('RGB').save(destino, 'WEBP', quality=90, method=5)
    medidas[nome] = {'largura': im.width, 'altura': im.height}
    print(nome, medidas[nome], flush=True)


def linha_do_chao(im: Image.Image, x_frac: float, token) -> float:
    """A primeira linha (fração da altura) em que a coluna `x_frac` passa a ser o chão `token` até a base."""
    rgb = im.convert('RGB')
    x = round(x_frac * (im.width - 1))
    y = im.height - 1
    while y > 0 and perto(rgb.getpixel((x, y)), token, 5):
        y -= 1
    return round((y + 1) / im.height, 4)


def costura(im: Image.Image, y_frac: float) -> float:
    """A coluna (fração da largura) em que a parede passa de papel para cacau na linha `y_frac`."""
    rgb = im.convert('RGB')
    y = round(y_frac * (im.height - 1))
    for x in range(im.width - 1, 0, -1):
        if perto(rgb.getpixel((x, y)), PAPEL, 6):
            return round((x + 1) / im.width, 4)
    return 0.0


def main():
    so = set(sys.argv[1:])
    medidas: dict = {}
    caminho_medidas = os.path.join(SAIDA, 'medidas.json')
    if os.path.exists(caminho_medidas):
        medidas = json.load(open(caminho_medidas, encoding='utf-8'))

    def quer(nome):
        return not so or nome in so

    if quer('m05'):
        im = placa('m05', 'src/assets/cenas/inicio/m05-sol-1672w.webp', [PAPEL, CACAU, AREIA, CHAO], caixa_barro=(0.0, 0.0, 0.47, 1.0), medidas=medidas)
        medidas['m05'].update(chao=linha_do_chao(im, 0.99, CHAO), costura=costura(im, 0.02))
    if quer('m05m'):
        im = placa('m05m', 'src/assets/cenas/inicio/m05-sol-390c-1170w.webp', [PAPEL, CACAU, AREIA, CHAO], caixa_barro=(0.0, 0.0, 0.36, 1.0), medidas=medidas)
        medidas['m05m'].update(chao=linha_do_chao(im, 0.99, CHAO), costura=costura(im, 0.02))
    if quer('m06'):
        im = placa('m06', 'src/assets/cenas/inicio/m06-apagada-900w.webp', [CACAU, CHAO], medidas=medidas)
        medidas['m06'].update(chao=linha_do_chao(im, 0.02, CHAO))
    if quer('m04'):
        placa('m04', 'src/assets/cenas/inicio-faixas/m04-faixa-1200w.webp', [PAPEL, AREIA], areia_ligada='b', manter_areia=True, caixa_barro=(0.12, 0.0, 1.0, 1.0), medidas=medidas)
    if quer('rua'):
        placa('rua', 'src/assets/cenas/inicio-faixas/a05-rua-fundo-1672w.webp', [CACAU], cartao_noite=True, medidas=medidas)
    if quer('porta'):
        placa('porta', 'public/cenas/inicio-faixas/porta-noite-1254w.webp', [CACAU], cartao_noite=True, medidas=medidas)
    for nome, origem in (('historico', 'public/telas/casa/historico-y-alta-1170w.webp'), ('hoje-n', 'public/telas/casa/hoje-n-1170w.webp'),
                         ('notas', 'public/telas/t1i/notas-1170w.webp'), ('familia', 'public/telas/t1i/familia-1170w.webp')):
        if quer(nome):
            tela(nome, origem, [780, 1170], medidas)
    json.dump(medidas, open(caminho_medidas, 'w', encoding='utf-8'), indent=1)


if __name__ == '__main__':
    main()
