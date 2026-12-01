# HANDOFF Q-8 (t_18041816)

BASE 27bcc68a9ffd2eeb1cdd949fed39055edb3c9f68 · HEAD 2b371dbc758fbfd9aa9a118a2e08caf0feede4ea (one commit, scope = the 2 edit files)
executor: opencode claude-agent/sonnet#high, oc_session ses_e13f6e9deffem1rXphQ2rR78qW, end_reason ok, model_check.ok true, oc_receipt C:/Projetos/AppMaternidade/.worktrees/t_18041816/.oc/1/RECEIPT.md
OpenCode shell was denied, so every command below was run by the worker.

## Preview plan (omh-frontend-refactor)
Three flags (enviando, erroDeEnvio, erroDeLeitura) -> one union `EstadoDoEnvio` {ocioso|enviando|erro-leitura|erro-envio}; derived consts keep the JSX untouched. try/catch around gravarRegistro/editarRegistro and around conferir; the catch uses existing classificarErroRotina -> `desconhecido` write error. No className/JSX change.

## signal | expected | observed | observer
- I-01 falha test | BASE !=0, HEAD 0 | BASE exit 1 (3 failed + control passed, unhandled rejection; .oc/red_base.log), HEAD 4/4 pass, no ignoreUnhandledErrors | vitest
- I-02 lock (4 files + falha) | 0 | before edit 89 passed; HEAD 93 passed | vitest
- D-01 check | 0 | rodada check exit 0 (3784 tests, 266 s) reused by pre_revisao | vaga_suite via rodada
- rodada.py | ok | ok on 2b371dbc758f (sessao 1) | rodada
- pre_revisao | 0 | exit 0 | pre_revisao
- typecheck, lint, verificar-commits (+ its tests) | 0 | 0 | worker

## Captures (R1)
.oc/antes vs .oc/depois, 6 cases. 2 identical bytes (registro_editar 390 claro, 1440 madrugada). The 4 others (observacao, sono, 390 and 1440) differ only in a 26x26..158x96 px box: the Hora field shows the live clock (BEFORE 21:21, AFTER 21:48), opened both crops. No other pixel changed. Error-state AFTER capture: not taken; the state is the existing `desconhecido` error, proven by the falha test (role alert, data-erro-rotina=desconhecido). No GALERIA.html built.

## Proof controls
- I-01 falha test on BASE: exit 1 (observed).
- NOT run: I-01 oracle (finally removed) and I-02 lock negative control (duplicate guard dropped). The BASE RED stands for the first; the others are open for the reviewer.

## Skills table
- opencode-executor -> Code execution -> .oc/1/RECEIPT.md
- before-you-code -> six answers -> diff = 2 files in the edit list
- test-driven-development -> RED at BASE -> .oc/red_base.log
- omh-failure-signal-audit -> propagation_gap_map -> I-01 green, no unhandled rejection
- omh-frontend-refactor -> state ladder + lock -> plan above, lock green before/after
- senior-frontend, make-interfaces-feel-better, omh-visual-qa -> states keep markup; `git diff -U0` shows no className/JSX element change; captures identical except the clock

## Notes
Tests use `new Error` not TypeError (classificarErroRotina maps TypeError to rede). Vite servers 5481/5483 of this card were stopped (they locked node_modules for `npm ci`). Rodada's OpenCode read pass (LEITURA.txt) not run.
