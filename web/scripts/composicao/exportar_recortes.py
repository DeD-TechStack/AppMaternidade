"""Recortes da composição de referência do Início (fable/home-composicao).

De cada placa já existente sai um RECORTE: o fundo chapado (parede e chão) vira transparente e o CSS da página desenha
a parede e o chão com os tokens, de modo que o recorte encaixa na parede sem emenda. O que é desenhado (pessoas, móveis,
luz) ganha grão de papel; o fundo e a luz ficam lisos. Só a paleta A (a de hoje) existe: a paleta B ("hora azul") saiu
do código e da pasta public/composicao.

Uso (da pasta web/):  python scripts/composicao/exportar_recortes.py
Só Pillow. Saída: public/composicao/a/*.webp, mais medidas.json.
"""
from __future__ import annotations

import json
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SAIDA = os.path.join(RAIZ, 'public', 'composicao')
PALETA = 'a'


def hx(s: str) -> tuple[int, int, int]:
    s = s.lstrip('#')
    return int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)


# Tokens de hoje (web/src/styles/tokens.css).
PAPEL, AREIA, CACAU, CHAO = hx('F8F6EB'), hx('EADDC5'), hx('2B2320'), hx('6E6560')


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


def placa(nome, origem, fundos, *, areia_ligada=None, medidas=None, largura=None, manter_areia=False):
    """Exporta o recorte de uma placa. `fundos`: tokens de parede/chão que viram transparência."""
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
    desenho = ImageChops.darker(ImageChops.invert(trocado.filter(ImageFilter.MaxFilter(3))), alfa0)
    base = im.copy()
    # O fundo exato que ficou opaco (a borda de 1 px e o tapete) leva o token, exato.
    for token in fundos:
        obs, _ = cor_observada(im, token)
        if obs is None:
            continue
        m = ImageChops.darker(mascara_exata(im, obs, 2), trocado)
        base.paste(Image.new('RGBA', im.size, token + (255,)), (0, 0), m)
    fora = grao(base, desenho, semente=7)
    fora.putalpha(ImageChops.darker(alfa0, ImageChops.invert(furo)))
    destino = os.path.join(SAIDA, PALETA, f'{nome}.webp')
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    fora.save(destino, 'WEBP', quality=90, method=5, alpha_quality=100, exact=False)
    info['bytes_a'] = os.path.getsize(destino)
    if medidas is not None:
        medidas[nome] = info
    print(nome, info, flush=True)
    return im


def tela(nome, origem, larguras, medidas):
    im = Image.open(os.path.join(RAIZ, origem)).convert('RGBA')
    for larg in larguras:
        fora = im if larg == im.width else im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
        destino = os.path.join(SAIDA, PALETA, f'{nome}-{larg}w.webp')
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
        im = placa('m05', 'src/assets/cenas/inicio/m05-sol-1672w.webp', [PAPEL, CACAU, AREIA, CHAO], medidas=medidas)
        medidas['m05'].update(chao=linha_do_chao(im, 0.99, CHAO), costura=costura(im, 0.02))
    if quer('m05m'):
        im = placa('m05m', 'src/assets/cenas/inicio/m05-sol-390c-1170w.webp', [PAPEL, CACAU, AREIA, CHAO], medidas=medidas)
        medidas['m05m'].update(chao=linha_do_chao(im, 0.99, CHAO), costura=costura(im, 0.02))
    if quer('m06'):
        im = placa('m06', 'src/assets/cenas/inicio/m06-apagada-900w.webp', [CACAU, CHAO], medidas=medidas)
        medidas['m06'].update(chao=linha_do_chao(im, 0.02, CHAO))
    if quer('m04'):
        placa('m04', 'src/assets/cenas/inicio-faixas/m04-faixa-1200w.webp', [PAPEL, AREIA], areia_ligada='b', manter_areia=True, medidas=medidas)
    if quer('rua'):
        placa('rua', 'src/assets/cenas/inicio-faixas/a05-rua-fundo-1672w.webp', [CACAU], medidas=medidas)
    if quer('porta'):
        placa('porta', 'public/cenas/inicio-faixas/porta-noite-1254w.webp', [CACAU], medidas=medidas)
    for nome, origem in (('historico', 'public/telas/casa/historico-y-alta-1170w.webp'), ('hoje-n', 'public/telas/casa/hoje-n-1170w.webp'),
                         ('notas', 'public/telas/t1i/notas-1170w.webp'), ('familia', 'public/telas/t1i/familia-1170w.webp')):
        if quer(nome):
            tela(nome, origem, [780, 1170], medidas)
    json.dump(medidas, open(caminho_medidas, 'w', encoding='utf-8'), indent=1)


if __name__ == '__main__':
    main()
