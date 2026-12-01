import sys, os
from PIL import Image, ImageChops
for n in sorted(os.listdir('.oc/antes')):
    if not n.endswith('.png'):
        continue
    a = Image.open('.oc/antes/' + n).convert('RGB')
    b = Image.open('.oc/depois/' + n).convert('RGB')
    if a.size != b.size:
        print(n, 'SIZE', a.size, b.size)
        continue
    box = ImageChops.difference(a, b).getbbox()
    print(n, 'identical' if box is None else 'diff bbox %s' % (box,))
