from PIL import Image
for n, box in [('registro_observacao_claro_390.png', (380, 700, 780, 820)), ('registro_sono_claro_390.png', (380, 680, 780, 840))]:
    for d in ('antes', 'depois'):
        Image.open('.oc/%s/%s' % (d, n)).crop(box).resize(((box[2]-box[0])*2, (box[3]-box[1])*2)).save('.oc/crop_%s_%s' % (d, n))
