# HANDOFF Q-8 (t_18041816), round 2 (return of review round 1)

BASE 27bcc68a9ffd2eeb1cdd949fed39055edb3c9f68 · HEAD 2b371dbc758fbfd9aa9a118a2e08caf0feede4ea (unchanged: no product edit this round; scope = the 2 edit files; ancestor 429c2599 ok)
ack: leader comment 2026-11-18 01:30 (Q8-R4 mutant pointers, Q8-R3 witness wording, owed R1/R2).
executor: opencode claude-agent/sonnet#high, round 1 oc_session ses_e13f6e9deffem1rXphQ2rR78qW, end_reason ok, model_check.ok true, oc_review_receipt C:/Projetos/AppMaternidade/.worktrees/t_18041816/.oc/1/RECEIPT.md
Round-2 OpenCode re-implementation (.oc/2) was NOT adopted (leader: do not re-implement); its uncommitted diff is only kept as .oc/r3/round2_uncommitted.patch and the tree was reset to HEAD (git status clean).

## Preview plan (omh-frontend-refactor)
Three flags (enviando, erroDeEnvio, erroDeLeitura) -> one union `EstadoDoEnvio` {ocioso|enviando|erro-leitura|erro-envio}; derived consts keep the JSX untouched. try/catch around gravarRegistro/editarRegistro and around conferir; the catch uses existing classificarErroRotina -> `desconhecido` write error. No className/JSX change.

## TDD wording (Q8-R3, leader ruling)
BASE RED (.oc/red_base.log: 3 failed + control passed by assertion, 3 unhandled rejections, exit 1) is a **regression witness after the edit, not test-first ordering**. Also .oc/r3/red_pre.log (RED observed on reverted source before the unadopted round 2).

## Proof controls (Q8-R2/R4), run in the card worktree, restored after each; log .oc/q8mut.log, script .oc/q8mut.py
| control | mutation (only the named protection removed) | command | result |
|---|---|---|---|
| I-01 rejection cleanup | remove `falhar(classificarErroRotina(rejeicao))` in the catch of `gravar` (FormularioRegistro.tsx:305; form stays locked) | `npm.cmd --prefix web run test -- src/componentes/rotina/formularioRegistro.falha.test.tsx` | exit 1, AssertionError in `esperarFormularioUsavel` :28 (still "Salvando…") |
| I-02 submit guard | remove `if (enviando) return` in `avancar` (:328) | `npm.cmd --prefix web run test -- src/paginas/rotina/registro.test.tsx` | exit 1, 1 failed/31 passed: "enquanto envia…" expected Mock called 1 times, got 2 (the :245-270 lock) |
| candidate restored | none | same two test files | exit 0, 2 files / 36 tests passed; git status clean |
| className (visual negative control) | `min-w-[8.5rem]` -> `min-w-[16rem]` on the Salvar button (:567), captured with the same script | `py .oc/q8ctl.py` | sha 1be4f8da… != AFTER 9e273fa8…: the byte comparison detects a style change; tree restored, clean |

## Captures (R1): .oc/q8/antes (BASE 27bcc68) vs .oc/q8/depois (HEAD 2b371db); meta .oc/q8/{antes,depois}/meta.json
Deterministic: script .oc/q8cap.mjs pins Date (2026-11-17T15:00:00Z), tz America/Sao_Paulo, reduced motion, same form values, no masking; in-app demo login; viewport 390x844 mobile DPR 2 and 1440x900 DPR 2; each PNG bound to revision, URL, viewport, DPR, h1/pathname in meta.json. The rejected save is forced in the browser only (CDP Fetch rewrites the served `rotina.memoria.ts`: gravarRegistro throws); no repo file touched.
Gallery: **C:/Projetos/AppMaternidade/.worktrees/t_18041816/.oc/q8/GALERIA.html** (8 whole-screen pairs, 16 img refs, all files exist; comparison .oc/q8/comparacao.json).
| pair | verdict |
|---|---|
| registro_observacao_claro_390 / _1440 | sha256 identical |
| registro_sono_claro_390 / _1440 | sha256 identical (AFTER 390 opened: sono form, no alert, no break) |
| registro_editar_claro_390 | sha256 identical |
| registro_editar_madrugada_1440 | sha256 identical (AFTER opened: dark theme, no break) |
| erro_observacao_claro_390 | differs by design. BEFORE (opened): button "Salvando…" disabled forever, no alert. AFTER (opened): existing AvisoDeErro "Algo deu errado e não sabemos se a mudança foi salva…" + "Tentar de novo", Salvar enabled, no overflow |
| erro_observacao_claro_1440 | same as 390, both opened, no layout break |
The earlier clock difference (21:21 vs 21:48) is gone: the six normal pairs are now byte-identical.

## Checks at HEAD (unchanged since the previous round; same HEAD, so reused)
- I-01: BASE exit 1 / HEAD 0; I-02 lock 93 passed before and after; no ignoreUnhandledErrors.
- D-01: rodada check exit 0 (3784 tests, 266 s) reused by `.oc/pre_revisao_2b371dbc758f_6e340b9cffb3.json` (ok true, falhas []); typecheck, lint, verificar-commits 0.
- Not rerun this round: full suite/rodada (no code change, same HEAD); OpenCode read pass LEITURA.txt.

## Skills table (skill -> section applied -> artifact)
- opencode-executor -> "Code execution" -> .oc/1/RECEIPT.md (end_reason ok, model_check.ok true); round 2 .oc/2 discarded
- appmaternidade-delivery -> "Host facts" + screen rule: capture via CDP on the card's own vite slot 5483/cdp 9483, whole-screen pairs, gallery -> .oc/q8/GALERIA.html, rodada/pre_revisao ok on HEAD
- before-you-code -> six answers; `git diff --name-only 27bcc68..HEAD` = the two edit files
- test-driven-development -> RED/GREEN and mutant controls (witness wording above) -> .oc/red_base.log, .oc/q8mut.log
- omh-failure-signal-audit -> propagation_gap_map: rejection reaches the existing desconhecido error; mutant I-01 reproduces the masked failure -> .oc/q8mut.log, erro_* captures
- omh-frontend-refactor -> state ladder (3 flags -> union `EstadoDoEnvio`) + characterization lock green before/after -> 93 passed, I-02 mutant row
- senior-frontend -> section 2 states table: error and pending states keep markup -> erro_* pairs
- make-interfaces-feel-better -> no className/style change; negative className control -> q8ctl.py row (sha differs), six normal pairs identical
- omh-visual-qa -> render_capture_manifest = meta.json (revision, URL, viewport, DPR); verdict per pair above -> GALERIA.html

## Notes
Vite 5483 and Chrome CDP 9483 of this card stay up (rodada started them; no kill by the worker). Tests use `new Error` (TypeError maps to rede).
