import hashlib, json, os, sys
d = 'C:/Projetos/AppMaternidade/.worktrees/t_18041816/.oc/q8'
out = []
for f in sorted(os.listdir(d + '/antes')):
    if not f.endswith('.png'):
        continue
    a = hashlib.sha256(open(f'{d}/antes/{f}', 'rb').read()).hexdigest()
    b = hashlib.sha256(open(f'{d}/depois/{f}', 'rb').read()).hexdigest()
    out.append({'png': f, 'antes': a[:16], 'depois': b[:16], 'identico': a == b})
for o in out:
    print(o)
json.dump(out, open(d + '/comparacao.json', 'w'), indent=1)
