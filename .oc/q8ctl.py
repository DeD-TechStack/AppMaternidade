"""Negative className control: widen the Salvar button (min-w-[8.5rem] -> min-w-[16rem]) in the card worktree, capture the
same case with the same script, compare with the AFTER hash, always restore."""
import subprocess, hashlib
WT = 'C:/Projetos/AppMaternidade/.worktrees/t_18041816'
F = f'{WT}/web/src/componentes/rotina/FormularioRegistro.tsx'
orig = open(F, 'rb').read()
try:
    t = orig.decode('utf8')
    a = 'className={`min-w-[8.5rem] ${ALVO_APP}`} desativado={enviando}>\n'
    a = a.replace('\n', '\r\n') if '\r\n' in t else a
    assert t.count(a) == 1, t.count(a)
    open(F, 'wb').write(t.replace(a, a.replace('8.5rem', '16rem')).encode('utf8'))
    print(subprocess.run(['git', 'diff', '-U0', '--', 'web/src/componentes/rotina/FormularioRegistro.tsx'], cwd=WT, capture_output=True, text=True, encoding='utf8').stdout)
    r = subprocess.run(['node', '.oc/q8cap.mjs', '.oc/q8/controle', 'MUTANTE-className', 'registro_observacao_claro_390'], cwd=WT, capture_output=True, text=True, encoding='utf8')
    print(r.stdout[:200], r.stderr[:300])
finally:
    open(F, 'wb').write(orig)
    subprocess.run(['git', 'checkout', 'HEAD', '--', 'web/src/componentes/rotina/FormularioRegistro.tsx'], cwd=WT)
h = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
c = h(WT + '/.oc/q8/controle/registro_observacao_claro_390.png')
d = h(WT + '/.oc/q8/depois/registro_observacao_claro_390.png')
print('controle', c[:16], 'depois', d[:16], 'DIFERENTE (controle detecta)' if c != d else 'IGUAL (controle cego)')
print('git status:', subprocess.run(['git', 'status', '--short'], cwd=WT, capture_output=True, text=True).stdout.strip() or 'limpo')
