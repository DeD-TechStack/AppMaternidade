"""R2 controls: mutate ONLY the named protection in the card worktree copy of the component, run the named test,
record the diff + output tail + exit, always restore with git checkout HEAD and prove the tree is clean."""
import subprocess, sys, os
WT = 'C:/Projetos/AppMaternidade/.worktrees/t_18041816'
F = 'web/src/componentes/rotina/FormularioRegistro.tsx'
LOG = WT + '/.oc/q8mut.log'
MUT = {
    'I01_catch_sem_transicao': (
        "      falhar(classificarErroRotina(rejeicao))\n      return\n",
        "      return\n",
        'src/componentes/rotina/formularioRegistro.falha.test.tsx',
    ),
    'I02_sem_guarda_de_envio': (
        "    if (enviando) return\n    const { erros: encontrados",
        "    const { erros: encontrados",
        'src/paginas/rotina/registro.test.tsx',
    ),
}
out = open(LOG, 'w', encoding='utf8')
def w(s):
    out.write(s + '\n'); out.flush()
def run(cmd):
    return subprocess.run(cmd, cwd=WT, capture_output=True, text=True, encoding='utf8', errors='replace', shell=False)
orig = open(f'{WT}/{F}', 'rb').read()
try:
    for nome, (a, b, teste) in MUT.items():
        txt = orig.decode('utf8')
        crlf = '\r\n' in txt
        aa, bb = (a.replace('\n', '\r\n'), b.replace('\n', '\r\n')) if crlf else (a, b)
        assert txt.count(aa) == 1, (nome, 'padrao nao unico', txt.count(aa))
        open(f'{WT}/{F}', 'wb').write(txt.replace(aa, bb).encode('utf8'))
        w(f'=== MUTANTE {nome} (teste {teste}) ===')
        w(run(['git', 'diff', '-U1', '--', F]).stdout)
        r = run(['npm.cmd', '--prefix', 'web', 'run', 'test', '--', teste])
        w(f'EXIT={r.returncode}')
        w('\n'.join((r.stdout + r.stderr).splitlines()[-40:]))
        open(f'{WT}/{F}', 'wb').write(orig)
        w('restaurado: ' + run(['git', 'status', '--short']).stdout.strip() + '(vazio = limpo)')
finally:
    open(f'{WT}/{F}', 'wb').write(orig)
    run(['git', 'checkout', 'HEAD', '--', F])
w('=== CANDIDATO INALTERADO ===')
r = run(['npm.cmd', '--prefix', 'web', 'run', 'test', '--', 'src/componentes/rotina/formularioRegistro.falha.test.tsx', 'src/paginas/rotina/registro.test.tsx'])
w(f'EXIT={r.returncode}')
w('\n'.join((r.stdout + r.stderr).splitlines()[-12:]))
w('git status: ' + run(['git', 'status', '--short']).stdout.strip() + '(vazio = limpo)')
out.close()
print('feito')
