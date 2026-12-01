import glob, sys
from PIL import Image
for f in sorted(glob.glob('web/public/cenas/*/*@*.webp')):
    print(f, Image.open(f).size)
