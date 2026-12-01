import struct, glob
for f in sorted(glob.glob('.oc/final2x/*.png') + glob.glob('.oc/olhar/*.png') + glob.glob('.oc/olhar/cortes/inicio*_01.png')):
    with open(f, 'rb') as h:
        d = h.read(24)
    print(f, struct.unpack('>II', d[16:24]))
