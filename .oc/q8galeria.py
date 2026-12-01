import json, os, hashlib, html
D = 'C:/Projetos/AppMaternidade/.worktrees/t_18041816/.oc/q8'
ma = {m['arquivo'].split('/')[-1]: m for m in json.load(open(D + '/antes/meta.json'))}
md = {m['arquivo'].split('/')[-1]: m for m in json.load(open(D + '/depois/meta.json'))}
h = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
VER = {
    'registro_editar_claro_390.png': 'identical (sha256 equal)',
    'registro_editar_madrugada_1440.png': 'identical (sha256 equal)',
    'registro_observacao_claro_1440.png': 'identical (sha256 equal)',
    'registro_observacao_claro_390.png': 'identical (sha256 equal)',
    'registro_sono_claro_1440.png': 'identical (sha256 equal)',
    'registro_sono_claro_390.png': 'identical (sha256 equal)',
    'erro_observacao_claro_390.png': 'DIFFERENT BY DESIGN: BEFORE frozen on "Salvando…" (disabled); AFTER existing desconhecido alert + "Tentar de novo", Salvar enabled. Opened in vision: no layout break.',
    'erro_observacao_claro_1440.png': 'DIFFERENT BY DESIGN: same as 390; alert card uses the existing AvisoDeErro markup/styles. Opened in vision: no layout break.',
}
rows = []
for f in sorted(ma):
    a, b = ma[f], md[f]
    rows.append(f'''<section><h2>{html.escape(f)}</h2>
<p>{html.escape(b['caso'])} · {b['viewport']} · DPR {b['dpr']} · tema {b['tema'] or 'claro'} · {html.escape(b['url'])} · clock pinned {b['relogio']}</p>
<p>BEFORE rev {a['revisao']} sha256 {h(D+'/antes/'+f)[:16]} · AFTER rev {b['revisao']} sha256 {h(D+'/depois/'+f)[:16]}</p>
<p><b>Verdict:</b> {html.escape(VER[f])}</p>
<div style="display:flex;gap:12px;align-items:flex-start"><figure><figcaption>BEFORE (BASE 27bcc68)</figcaption><img src="antes/{f}" style="max-width:46vw;max-height:900px;border:1px solid #888" alt="BEFORE {f}"></figure>
<figure><figcaption>AFTER (HEAD 2b371db)</figcaption><img src="depois/{f}" style="max-width:46vw;max-height:900px;border:1px solid #888" alt="AFTER {f}"></figure></div></section>''')
open(D + '/GALERIA.html', 'w', encoding='utf8').write('<!doctype html><meta charset="utf-8"><title>Q-8 BEFORE/AFTER</title><body style="font:14px sans-serif;margin:16px"><h1>Q-8 BEFORE/AFTER (deterministic: Date pinned, tz America/Sao_Paulo, reduced motion)</h1>' + '\n'.join(rows))
miss = [f for f in ma if not os.path.exists(f'{D}/antes/{f}') or not os.path.exists(f'{D}/depois/{f}')]
print('pairs', len(rows), 'missing', miss)
