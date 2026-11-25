---
tipo: pendencias
responsavel: lider-appmaternidade
revisado_em: 2026-11-25
regra: kanban-leader-cycle, seção 0 "Lista durável de pendências"
---

# Pendências do AppMaternidade

Live part only. History: PENDENCIAS_HISTORICO.md. Read down to the first `##` after DECIDED FOR DANIEL (current).

## RETOMAR 25/11 ~15h GATEWAY RESTART (leader session local-05af8887cd2b192a84c9c16114193a8c2d4b5a6e37f75a0c29b321fdbb76e26b; prevails over the blocks below; same objective GO, no new GO needed)

ORDERS: ordens-vigentes rev 5 (D10). Frame = C:/OrchestrationLab/exports/AppMat_Ordem_20261125/ORDEM.md (Daniel B, coordinator t_225cb01d). Detail lines: "25/11 ~14h40 NEW FRAME" and "C-cards" bullets in the block below.
- Git: LOCAL int/refazer = 7ce50410cf32d834e3cb834d1ff5341bc6534415 (C6 ff 25/11 ~15h20, RECIBO on t_ae477fd0); preview :4790 (localhost/[::1]) serves 7ce50410 (rebuild_preview.sh after each integration). No push/main/publish.
- Children interrupted by the restart (steered to save + PROGRESS.md and stop). Re-dispatch ONLY the remaining part:
  - COMP Fable 5.2 (route deep-work, model claude-fable-5-2 high; was sa-0-9df5dbf0): navigable Início composition, two palettes. Work dir C:/Projetos/AppMaternidade/.worktrees/_fable_home, branch fable/home-composicao (base b20c4a98; WIP commit expected), progress .worktrees/_fable_home/PROGRESS.md; deliverables COMPOSICAO_README.md + .oc/composicao/GALERIA.html; preview port 4795 (leader starts it). On done: send the path to the coordinator. Max ONE Fable/Opus child at a time.
  - IMG-CHECK Sonnet (model claude-sonnet-5-5 medium; was sa-0-353f21d9): read-only per-slot image audit on :4790. Partial: C:/OrchestrationLab/projetos/_staging/appmaternidade/INTQ/IMG-CHECK/{RELATORIO.md,slots.json,PROGRESS.md,crops/}.
- Cards in flight (the board re-dispatches; do NOT recreate):
  - C2 t_4de33080: unblocked after leader answer 3198 (ESCOPO_AMPLIADO inicioLargura.test.ts 104-108 to the new contract; acceptance 2 flanks owed). WIP uncommitted in .worktrees/t_4de33080 (6 files). On approve: merge onto b20c4a98, full check, RECIBO, rebuild :4790, then release C7 t_d2139797 (create wt/t_d2139797 at the new tip, "SHAs de base", unblock).
  - C4C5 t_d359f4c2 and C6 t_ae477fd0 (C6 commit 7ce50410): running; leader skills/refs comments 3196, 3197. On R1 approve: merge, check, RECIBO, rebuild :4790.
  - C1 t_4800d8a0: STOPPED (3192), WIP + HANDOFF, no review; colours feed the composition's variant B.
  - P-MEDIR-G11 t_69c0b54b done, not integrated (keep branch).
- 25/11 ~15h05 RESUMED after the restart (gateway 14:53): COMP re-dispatched for its remainder as Fable child sa-0-db25306a (deleg_0e00af07) from WIP 00d54b3c; IMG-CHECK remainder (/app static, crop inspection, provenance) as Sonnet child sa-0-39276919 (deleg_5d27deeb). C4C5 t_d359f4c2 decided and unblocked (comment 3201). C6 t_ae477fd0 in review again; C2 t_4de33080 running; C7 t_d2139797 blocked waiting C2.
- 25/11 ~15h40 coordinator t_d1a06ffe: FRIDAY 27/11 delivery + Diego (human collaborator) branch. Order: C:/OrchestrationLab/exports/AppMat_Diego_20261125/ORDEM.md. Leader owns docs/DIEGO.md (+ DESIGN.md/DESIGN_DOC_BASE.md touch-ups), work split, Friday plan in 3 tiers, presentation preview build (prepared, NOT published: Daniel's yes via coordinator). Coordinator audits + pushes branch Diego. Report via avisar_coordenador only: DIEGO.md SHA; plan path; preview build SHA+checks.
  - [~] DIEGO-DOC Sonnet child sa-0-d638ac0a: worktree .worktrees/_diego_docs, branch diego-docs from b20c4a98; plan -> _staging/appmaternidade/SEXTA_27/PLANO.md.
  - [~] PREVIA-APRES Sonnet child sa-1-5f393115: worktree .worktrees/_apresentacao (detached b20c4a98), port 4796, report _staging/appmaternidade/SEXTA_27/PREVIA_APRESENTACAO.md.
  - Work split (leader decision): Diego = secondary public pages (paginas/publicas/** except Início; legal wording stays Daniel's) + /app screens + functional polish in those; team = Início + Fable composition + shared tokens/styles/shell/build/CI/image masters. Diego PRs against branch Diego only; team reviews and integrates into int/refazer; never main.
- [x] IMG-CHECK done 25/11 ~15h10 (INTQ/IMG-CHECK/RELATORIO.md, fronts in tools/fronts.json): 102 slots, OK 67, MASTER_TOO_SMALL 35 (3 marginal), 0 deformed/overcompressed. Worst: trio-mel /sistema (fuzzy phone text), m11 street/window (soft; m11-janela on 7 pages), m01-icaro, m12. Asset fronts for the image generator after 26/11 23:53 (new master width needed): M11 street 1084 (Início) / 722 (7 reading pages, also replace the reuse), S1 trio-mel 2565, M04 2200, M01 1954, M12 1200, A43/10a porta 1440 (6 access pages + /app/comecar), marginal M05 1800. Each becomes an asset card when the generator is back; Diego's pages list them as known gaps.
- [x] C6 t_ae477fd0 7ce50410 INTEGRATED LOCAL by ff (R1, reviewer opus+gpt recorded). Note: C2 t_4de33080 (base b20c4a98) now integrates by merge onto 7ce50410 (both touched inicio-casa? no: C6 index.css/main.tsx; C2 inicio-casa.css; disjoint).
- 25/11 ~16h35 RESUMED after the 5-hour Claude limit (all three children died 15:15 on HTTP 429):
  - [~] COMP Fable child sa-0-b138d2e2 (deleg_6abc33f6) resumes from 5a1a64bc (leader committed the uncommitted WIP: Inicio.tsx, tokens.css, main.tsx, inicio.ts, inicio-composicao/composicao.css on top of e7afa2b1).
  - [x] DIEGO-DOC diego-docs = 64ea1dd9 (3 commits on 7ce50410; 19 doc-reading tests 420/420, verificar-commits OK, safety grep clean); PUSHED by the coordinator: origin/Diego = 64ea1dd9 (t_be38333d). Plan: _staging/appmaternidade/SEXTA_27/PLANO.md. Open: community rules live in conteudo/publicas-texto.ts next to the legal texts (Diego may edit only the non-legal parts).
  - 25/11 ~16h45 coordinator t_4bf090e8: origin/Diego pushed at 7ce50410 (audit PUSHABLE, exports/AppMat_Diego_20261125/AUDITORIA.md). Docs go as commits on top of 7ce50410 (diego-docs) -> send the SHA to the coordinator, who diffs and pushes. Preview = pages.yml rebuilds /previa/ from int/refazer, so the presentation preview is a fast-forward of int/refazer to a prepared SHA: prepare SHA + checks, do NOT push; Daniel authorizes.
  - [x] PREVIA-APRES 25/11 ~17h: candidate 7ce50410 passes (SEXTA_27/PREVIA_APRESENTACAO.md; sent to the coordinator). Limits: /app without backend redirects to /entrar; sign-up in-memory demo only; favicon 404. Re-prepare when C2/C4C5/composition integrate. (old line follows)
  - [old] PREVIA-APRES remainder (after DIEGO-DOC, one Sonnet child): worktree .worktrees/_apresentacao (detached b20c4a98; rebuild at the int tip), first build with BASE_SITE=/AppMaternidade/ and no Supabase vars was done, captures in SEXTA_27/previa_capturas/, no report yet; an orphan vite of that child still listens on 127.0.0.1:4796 (stop it with encerrar_processos or reuse).
  - Board: C2 t_4de33080 in review (run live); C4C5 t_d359f4c2 scheduled for its own OpenCode round 3 (finishing C5 at 0.70); C1 t_4800d8a0 blocked by the leader STOP (WIP f2e735bd) = correct, stays; C7 t_d2139797 blocked waiting C2.
- Next after the restart: religar nothing (same session id unless the coordinator says otherwise); read the two PROGRESS.md; re-dispatch COMP for its remainder; IMG-CHECK remainder; then the /app + other-page fronts from the composition README.

## RETOMAR 25/11 ~13h D5 SWITCH (old leader session local-f3911d246b4ad1f21a115d6d0cdd74a1020145d61c828374f21df110387a790d; coordinator t_9a09c108; prevails over every RETOMAR below, which are now the dated log)

ORDERS: ordens-vigentes rev 5 (D10). MANDATO, LIMITS and the standing visual rules: the "OBJECTIVE GO 24/11" block below. Current visual decisions: 02_Experiencia/Direcao_Visual.md section 0 (V1-V12; V11 gate on the Início = GPT astra alone). Read list on resume: kanban-leader-cycle "Retrieve before you decide".
- Git: LOCAL int/refazer = b20c4a9846b908a7a1d8888f2d68a2ee7cdf56c7 (F8-1 merged 25/11 ~14h). origin/int/refazer 52d42b2a and origin/main 94cac8a0 are untouched: NO push, CI, Pages, previa or main (LIMITS). Preview :4790 = .worktrees/_local_int at b20c4a98 (rebuild with cache/scratch/rebuild_preview.sh after each integration; ORDEM: it must always serve the integrated SHA).
- Integrated today, all LOCAL, each with a full check of 0 and a RECIBO: F8-4 8f537f63 (3140), F7a-1 merge 5071d814 (3142), WIDTH merge 443d487e (3166), STAGE merge f104005a (3167), SECOND-HALF merge 5a15ab9d (3168), IMG-RES ff da28944f (3181), WIDTH-2 merge fe9cece5 (3184). The Início front is fully integrated.
- 25/11 ~13h30 coordinator t_16e2e4d5 (Daniel ~13h15: site still ugly at fe9cece5; visual jump is the absolute priority, fast, inside the GO): (1) turn ACCEPTED-not-in-code Fable F5 rows into impl cards today, parallel to the cap (architect child sa-0-4e16a001 drafting into _staging/appmaternidade/F5_ACEITOS_20261125/); (2) fronts also on logged-in screens and C5, same identity (F8-3/5/6 out); (3) no new measurement/gate cards; P-MEDIR-G11 only if a visible card needs it; (4) small fixes by a direct child; (5) DO NOT rebuild/restart :4790 until the coordinator says its capture ZIP is done. Visual-gap pass by the coordinator: C:/OrchestrationLab/exports/Visual_Gap_AppMat_20261125/VISUAL_GAP.md (forwarded when it lands).
- 25/11 ~14h10 coordinator t_29eb77cd (visual-gap pass VISUAL_GAP.md): verdict "no art or identity changed"; root cause Fable F5 §5 (palette, grain, layered art) never carded. ORDERS: P-MEDIR-G11 t_69c0b54b STOPPED: done with a short APPROVE on b7826070, NOT integrated, worktree + wt/ branch kept (comment 3189); integrate only if a visible card needs the medir-dom fix. Cards C1-C7 now, done-when = what is visible at 390/1440: C2 A05 full-bleed street on the closing band then A07; C4 hero light/shadow by script; C5 paper grain on every drawn layer; C6 type voice (Literata opsz, the hour, the name); C1 "hora azul" palette = A/B gallery on a branch, path to the coordinator, Daniel looks BEFORE it integrates, blocks nothing; C3 (A03) and C7 (A06 door field) wiring now with current canon, new art after the image generator returns (26/11 23:53). Fable stays creative director; no new spec. Drafts: child sa-0-4e16a001 (steered to C1-C7).
- 25/11 ~14h40 NEW FRAME, coordinator t_225cb01d: C:/OrchestrationLab/exports/AppMat_Ordem_20261125/ORDEM.md (Daniel section B verbatim; replaces "C1-C7 now" as the plan; C2-C7 continue only where compatible). Done this turn:
  - [~] COMP Fable 5.2 child sa-0-9df5dbf0 (deleg_7ba4a2e2) builds the navigable Início composition in .worktrees/_fable_home (branch fable/home-composicao from b20c4a98), palettes A current / B hora azul, preview port 4795, COMPOSICAO_README.md + .oc/composicao/GALERIA.html. On return: start the preview on 4795 and send the path to the coordinator (avisar_coordenador). It is the reference for the next cards, not a gate; Daniel decides C1 only.
  - [~] IMG-CHECK Sonnet child sa-0-353f21d9 (deleg_982cb379), read-only per-slot audit on :4790 -> INTQ/IMG-CHECK/RELATORIO.md; MASTER_TOO_SMALL slots go to the asset fronts (better master / vector / generation after 26/11 23:53).
  - C1 t_4800d8a0 STOPPED (comment 3192): WIP commit + HANDOFF, no review; its colours feed variant B of the composition.
  - Preview :4790 rebuilt at b20c4a98 (build rc 0, http 200).
  - [ ] /app screens and other pages fronts (B2/B9): open as soon as the composition README sets the shared identity (cards reference it); quota rule: at most ONE Fable/Opus child at a time (BreakInv deadline 23:59).
- 25/11 ~14h25 C-cards created from the architect drafts (F5_ACEITOS_20261125/MANIFESTO.md; bodies = CARD_*.md + leader release note, BASE b20c4a98, branches pre-created):
  - [~] C2 t_4de33080 (running) A05 street full-bleed on band 7 + caption hour/name. R1. On approve: merge, check, RECIBO, then release C7.
  - [~] C4C5 t_d359f4c2 hero light/shadow by script + paper grain (assets only). R1.
  - [~] C6 t_ae477fd0 Literata opsz site-wide, one face. R1.
  - [~] C1 t_4800d8a0 hora azul palette: R2, gallery branch ONLY (GALERIA_C1/index.html) -> send the path to the coordinator (avisar_coordenador); NOT integrated until Daniel looked AND GPT approved; needs the P-MEDIR-G11 palette repoint at integration.
  - [~] C7 t_d2139797 blocked: waits C2 integrated tip (create wt/ at that tip, "SHAs de base", unblock).
  - [ ] C3 band 3 room (CARD_C3.md): create-gate, NOT created: no crib plate exists; create when A03 lands (image generator after 26/11 23:53), parents C7 + C4C5.
- 25/11 F8-1 t_4d190740 b02075a7 INTEGRATED LOCAL: int/refazer = b20c4a9846b908a7a1d8888f2d68a2ee7cdf56c7 (merge, full check 0, 5273 tests, RECIBO 3187). Owes the GPT pass too (reviewer model not recorded): add `reopen-review t_4d190740` to the OWED list; keep its worktree/branch. Preview :4790 still at fe9cece5 until the coordinator frees it.
- Coordinator rules in force: t_6ce37403 (an R1 APPROVE served by the Opus fallback, with guarda-r2 INTEGRABLE=yes, integrates locally; R2 waits for GPT); t_0fb33aa4 (Daniel items unanswered); guard fixed in equipe 007d442 ("assinatura" is no longer read as payments; reviewed_sha is read); respawn bug t_e8243d14: a review card with `respawn_guarded blocker_auth` is freed by `assign <id> none`, then `assign <id> revisor-appmaternidade` (never through another profile).
- RUNNING: C2 t_4de33080, C4C5 t_d359f4c2, C6 t_ae477fd0, C1 t_4800d8a0 (see the C-cards list above). F8-1 integrated; P-MEDIR-G11 stopped (both above).
- OWED AFTER GPT (26/11 23:53):
  - `hermes kanban --board appmaternidade reopen-review <id> --reason "GPT review owed: prior approval was the Opus fallback"` once each for t_9bfc99a0 8f537f63, t_bb5e9dfd 9f99dace, t_3e461a68 bfe132b0, t_4401a4f4 e15f26c0, t_bb3048d4 04b3f291, t_c64aa48c da28944f, t_083e9f7b cd2babbe. A defect found is a fix card, not a revert.
  - F8-2 t_d2e71b1d d3b9d257 (R2 site.css, guard INTEGRABLE=no) integrates only on a GPT approval. Then release P-320-200 t_b15d884e (scheduled).
  - Then the Início page judging on the tip (GPT astra alone at its median 6.08/6.12; Fable and Sonnet are advisory).
- Kept for the GPT pass (do not clean): the card worktrees and wt/ branches of the 7 SHAs above, plus branch keep/t_c64aa48c-phaseA (ada757d9).
- NEXT after these: F7a-2 waits for the A40 sprites (image_gen needs GPT); F8-L (AVALIACAO 6.10); A05 street wiring on band 7 (F7a-1 is on int, SECOND-HALF uses the "today" column); the PEDIDO_DESIGN of STAGE (M16 row, moment-1 trigger, 728 gate, REPH-I-21/22) and of SECOND-HALF (width vars to WIDTH-2/DESIGN) go to a DESIGN.md card; the SEM_FONTE rows of IMG-RES (INTQ/IMG-RES/SEM_FONTE.md) go to the asset fronts. Triage cards t_5ae2cd17 and t_cbcdf887 (old HOME-SEAMS WIP sources): archive them once their bytes are confirmed superseded by G3/SECOND-HALF.
- F8-3/F8-5/F8-6: NOT released (Daniel). DANIEL open: D5.4 Helo variants, S0 canon v3 look, F8-3/5/6 scope, P-G3-SAFARI, P-74/75/76/16/19. Until he answers: current canon, Helo O1 at three months, faces wait, S0 v3 is only a draft proof after GPT returns.
- Leader-owned open items: P-CLS-FONT (header font-swap CLS 0.004); the D5.1 palette gallery A/B for Daniel (a token card, now that the Início chain is in).
- Direction files: C:/OrchestrationLab/projetos/_staging/appmaternidade/DIRECAO_FABLE_F5_20261125/ (DIRECAO.md 0a29f287, ARQUITETURA_STAGE.md 5a300fba, AVALIACAO_LIDER.md ace75c86, COPY_HUMANIZER_SECOND_HALF.md). Integration logs: _staging/appmaternidade/INTQ/<card>/.

## RETOMAR 25/11 ~10h20 D5 SWITCH (old leader session local-0afd008dc32587444829fbaf6718976129c355319a8553c7fc0cbeae8df4acaf; coordinator t_d871f077; prevails over the 24/11 RETOMAR below, which is now the dated log)

ORDERS: ordens-vigentes rev 5 (D10). MANDATO, LIMITS and the standing visual rules: the "OBJECTIVE GO 24/11" block below. Current visual decisions: 02_Experiencia/Direcao_Visual.md section 0 (V1-V12; V11 gate = GPT astra alone on Fable-directed, Sonnet-built pages; Fable/Sonnet advisory). Read list on resume: kanban-leader-cycle "Retrieve before you decide".
- Git: LOCAL int/refazer = 1946209a37c989975d1e860f500ebce578222486 (G3 integrated, RECIBO 3101). origin/int/refazer 52d42b2a, origin/main 94cac8a0: NO push/CI/Pages/previa/main. Preview :4790 = .worktrees/_local_int at 1946209a (the PID changed to 328080; check before rebuilding).
- GPT (reviewer + image_gen) is OUT until 26/11 23:53. The reviewer silently falls back to Opus, which is the executor's family: such approvals are ADVISORY and never integrated (comments 3128/3129/3132). Coordinator asked t_d7082161 whether to disable that fallback.
- WAITING ON THE GPT VERDICT (after 26/11 23:53: `hermes kanban --board appmaternidade reopen-review <id> --reason "GPT review owed: prior approval was the Opus fallback"` for the done ones; WIDTH is still in review):
  1. WIDTH t_3e461a68 (review, round 2/2): bfe132b023b45250c6f53c06d30118c3b8dd68b3 on 1946209a. Leader evidence 3117; Opus advisory pre-review 3133 (M1/S1 routed to WIDTH-2 t_083e9f7b). On APPROVE: ff onto 1946209a, full check, RECIBO, then post the new tip on STAGE and rebase STAGE if needed.
  2. F8-4 t_9bfc99a0 (done by the Opus fallback): 8f537f638e87b60481ea099142563a732ebedbe1 on 1946209a. Reopen-review.
  3. F7a-1 t_bb5e9dfd (done by the Opus fallback): 9f99daceeba09c8248cd4b6c1f1bb0b645d9d4a5 on 1946209a. Reopen-review.
  4. F8-2 t_d2e71b1d (done by the Opus fallback, R2 site.css): d3b9d2571566780488bbabeeb1ad7dbf4ef10725 on 1946209a. Reopen-review; integrate only on GPT (portoes INTEGRABLE=no until then).
  Integrate one at a time by ff/merge, a full check each (vaga_suite), stacked merges if several are approved at once (appmaternidade-delivery "Integration chain").
- RUNNING: F8-1 t_4d190740 (six reading pages, layout only; legal text is Daniel's) and STAGE t_4401a4f4, which is stacked on the WIDTH candidate bfe132b0 (release block AVALIACAO 6.1 + STACKED BUILD NOTE; rebase onto the new WIDTH SHA if WIDTH changes). Both were parked by the OpenCode round queue when last seen.
- NEXT RELEASES (drafts in C:/OrchestrationLab/projetos/_staging/appmaternidade/DIRECAO_FABLE_F5_20261125/AVALIACAO_LIDER.md §6, sha ace75c86; extract with cache/scratch/extrair_cartoes.py + aplicar_corpos.py pattern):
  - SECOND-HALF t_bb3048d4 (6.2): stacked on the STAGE candidate as soon as STAGE requests review; first run humanizer on the copy drafts C-2/C-4/C-5 (AVALIACAO §4).
  - IMG-RES t_c64aa48c (6.3) after SECOND-HALF. It also owns the M05_390 re-export (comment 3095).
  - WIDTH-2 t_083e9f7b (blocked): release after WIDTH+STAGE integrate.
  - P-320-200 t_b15d884e (scheduled, skip link, R2): release after F8-2 integrates.
  - F7a-2 (6.5): after the A40 sprites. F8-L (6.10) later.
  - F8-3/F8-5/F8-6: NOT in the GO; do not release (coordinator t_0fb33aa4).
- DIRECTION FILES (all in DIRECAO_FABLE_F5_20261125/):
  - DIRECAO.md sha 0a29f287 (Fable §1-8 merged);
  - ARQUITETURA_STAGE.md sha 5a300fba (Opus);
  - AVALIACAO_LIDER.md sha ace75c86 (184 rows, adopted);
  - SEC*.md;
  - mwg/ guides.
  Grain recipe: F7a-3 disposition (comment 3125): grain ON for fabric, props, floor and walls; OFF for skin, hair and whites.
- DANIEL (asked via the coordinator, no answer yet): D5.4 Helo outfit and age variants; the S0 canon v3 look; F8-3/5/6 scope. Until then: current canon, Helo O1 at three months, A47 fallback; faces (A01-A04, A44-A51) wait; the S0 v3 is a draft proof only after 26/11 23:53. Also [D] P-G3-SAFARI (real Apple device), P-74/75/76/16/19.
- Leader-owned open items: P-CLS-FONT (header font-swap CLS 0.004, shell); the D5.1 palette gallery A/B for Daniel (a token card, after the Início chain).
RETOMAR-OK 25/11 D5 SWITCH
- 25/11 new session local-f3911d24 (religar 10/10 ok, coordinator t_cf13dc22). Rule t_6ce37403 in force: an R1 Opus-served APPROVE with guarda-r2 INTEGRABLE=yes integrates locally; R2 waits for GPT; after 26/11 23:53 GPT does one pass over each R1 SHA integrated during the outage (F8-4 8f537f63, F7a-1 9f99dace).
- 25/11 F8-4 t_9bfc99a0 INTEGRATED by ff: LOCAL int/refazer 1946209a -> 8f537f638e87b60481ea099142563a732ebedbe1 (RECIBO 3140). F7a-1 t_bb5e9dfd: merge 5071d814e8a99b03ac1b68430b623fc0614823ea INTEGRATED (full check exit 0, 5110 passed; RECIBO 3142; logs INTQ/F7a-1/). LOCAL int/refazer = 5071d814e8a99b03ac1b68430b623fc0614823ea. The card worktrees/branches of F8-4 and F7a-1 are KEPT until the GPT re-review pass. Preview :4790 rebuild at 5071d814 was started.
- 25/11 STAGE t_4401a4f4 requested review at ab3e653b (stacked on WIDTH bfe132b0; under t_6ce37403 it integrates only after WIDTH has integrated, and only on its own R1 guard). SECOND-HALF t_bb3048d4 RELEASED, stacked on ab3e653b (WIDTH/STAGE parents unlinked; the 6.2 block plus a STACKED note; band 7 uses the "today" column). Humanized alts: DIRECAO_FABLE_F5_20261125/COPY_HUMANIZER_SECOND_HALF.md. Note: the WIDTH/STAGE/SECOND-HALF stack sits on 1946209a, so it now integrates by merge, not by ff.
- 25/11 STAGE t_4401a4f4 REVIEW RETURN 1 (Opus fallback; F1 must: the rest-room .ic-estagio matches the stacked [data-troca-palco]:not([data-troca-fixo]) rule, so the marker animates below the gate). Leader comment 3144: class fix + test first, F2 print only (no re-anchor), F3 evidence; round 2/2 is the LAST. SECOND-HALF told (3145) to rebase onto the new STAGE sha when it lands.
- 25/11 SECOND-HALF t_bb3048d4 requested review at 2c31bd5d8f34019cd31173ef4b4dedad7f4a76fb (one commit on STAGE ab3e653b; scope ok, alts verbatim, pre_revisao ok; leader note 3148). IMG-RES stays held until SECOND-HALF integrates (AVALIACAO 6.3).
- 25/11 F8-1 t_4d190740 was blocked on TS6133 (ACAO_CRIAR_CONTA unused after the 4 deletions). Leader decision 3149: deletion-only of the const, CAMINHO_CRIAR_CONTA and the ROTULO import if they are unused; zero + lines; legal tests untouched. Unblocked to ready.
- 25/11 STAGE round 2 (LAST) requested review at e15f26c022a8e19f7a8b45b11888637681d85c9e (one commit on ab3e653b: troca.css + vez.test.tsx; pre_revisao ok). SECOND-HALF NOT rebased (comment 3150 overrides 3145): at integration, stack it on the integrated STAGE and prove its 12 files byte-identical to 2c31bd5d.
- 25/11 SECOND-HALF REVIEW RETURN 1 (F1 the clip frames do not clip: min-height auto; F2 the band 5 rules never sign at 390 because the 1425 px band misses the 0.6 threshold). Leader comment 3152: class fixes plus height tests, M11 sizes fixed in this round, width vars accepted plus a PEDIDO for WIDTH-2; round 2/2 is the LAST; a new commit on 2c31bd5d, no rebase.
- 25/11 STAGE t_4401a4f4 APPROVED (R1 round 2, Opus fallback) at e15f26c022a8e19f7a8b45b11888637681d85c9e. HELD for integration until WIDTH integrates (stacked; comment 3156). Order: WIDTH bfe132b0 -> STAGE e15f26c0 -> SECOND-HALF (after its round 2), each by merge onto LOCAL int with guard + full check.
- 25/11 WIDTH t_3e461a68 was stuck in review 06:37-10:42 (respawn_guarded blocker_auth from a stale rate-limit error). Reset by assign away and back; stray executor run 1898 reclaimed after 33 s with no writes; reviewer run 1899 is live (comment 3155). Infra bug sent to the coordinator (t_be815144).
- [~] P-MEDIR-G11 (t_69c0b54b, released 25/11 on da28944f; meter-only, tests first with negative controls): medir-dom G11/TEMPO fail on the STAGE HEAD only in the meter (real pixels 5.25:1 and 11.47:1, per the reviewer of e15f26c0). Fix the meter after the Início chain integrates.
- 25/11 F8-1 t_4d190740 requested review at 490539d504f26ceef294505842e0d50fe32714d0 (base 1946209a; legal guard holds: 0 + lines in publicas-texto.ts; casca.test.tsx one-line route swap accepted as ESCOPO_AMPLIADO, comment 3157; R1). On APPROVE: merge onto LOCAL int (5071d814), full check, RECIBO.
- 25/11 SECOND-HALF round 2 (LAST) requested review at 04b3f291687f47a41625f4c4e8cc23f30544bcbb (one commit on 2c31bd5d; 4 files in scope; pre_revisao ok). Integrate after WIDTH and STAGE; prove its files byte-identical to 04b3f291.
- 25/11 WIDTH t_3e461a68 APPROVED (run 1899, R1). Integrating by merge onto 5071d814 in .worktrees/_int_WIDTH; the full check is running (INTEGRANDO 3159).
- 25/11 STAGE e15f26c0: guarda-r2 says R2 "payments" only because of assinatura.tsx (the signature motion primitive) -> INTEGRABLE=no. False positive sent to the coordinator (t_2e2d5753). HELD: integrate it only on a coordinator fix/override or a GPT approval of e15f26c0 after 26/11 23:53. SECOND-HALF waits with it. WIDTH-2 t_083e9f7b stays blocked until STAGE integrates.
- 25/11 SECOND-HALF t_bb3048d4 APPROVED at 04b3f291687f47a41625f4c4e8cc23f30544bcbb (R1, guard yes). HELD behind STAGE (its base has the STAGE commits). On the STAGE release: merge e15f26c0 onto int, then 04b3f291 on top (the e15f26c0 fix is disjoint from its files), byte-check against 04b3f291, full check, RECIBOs; then release IMG-RES (6.3) and WIDTH-2.
- 25/11 F8-1 REVIEW RETURN 1 (F1: the index marker goes stale after a jump scroll; the IO root starts at the anchor line). Leader comment 3163: class fix, jump tests both ways, one mechanism, no scroll listener; round 2/2 is the LAST; a new commit on 490539d5.
- 25/11 The coordinator fixed guarda-r2 (t_4165b320, equipe 007d442): STAGE e15f26c0 is now R1, INTEGRABLE=yes. Stack being built: M1 WIDTH 443d487e3343e12483c0f6e2fc6b029d0d3ea6ab (check running) -> M2 STAGE (.worktrees/_int_STAGE) -> M3 SECOND-HALF (.worktrees/_int_SH); full checks M2/M3 queued in proc_f206fcced8c1. ff int to M1, M2, M3 in order, each only when green.
- 25/11 WIDTH t_3e461a68 INTEGRATED: LOCAL int/refazer 5071d814 -> 443d487e3343e12483c0f6e2fc6b029d0d3ea6ab (full check 0, 5131 passed; RECIBO 3166; logs INTQ/WIDTH/int_443d487e/).
- 25/11 STAGE t_4401a4f4 (merge f104005a, check 0, 5179 passed, RECIBO 3167) and SECOND-HALF t_bb3048d4 (merge 5a15ab9d, check 0, 5221 passed, RECIBO 3168) INTEGRATED. LOCAL int/refazer = 5a15ab9d0bd34e4d739d07cbbcb68eed0a8215cb. The Início chain WIDTH->STAGE->SECOND-HALF is done; still owed: the GPT pass after 26/11 23:53 on bfe132b0, e15f26c0 and 04b3f291 (plus 8f537f63, 9f99dace).
- 25/11 RELEASED on 5a15ab9d, in parallel (disjoint files): IMG-RES t_c64aa48c (6.3 note as comment 3170; Phase A kept on branch keep/t_c64aa48c-phaseA = ada757d9) and WIDTH-2 t_083e9f7b (SHAs de base 3171). Preview :4790 rebuild at 5a15ab9d started.
- NEXT after IMG-RES: F8-3/5/6 stay NOT released (Daniel). F7a-2 waits for the A40 sprites. The page-level judging of the Início (GPT astra alone, V11) runs after 26/11 23:53 on the integrated tip.
- 25/11 F8-1 round 2 (LAST) requested review at b02075a726947f3628e1433adb8ffc62fdf4eb84 (one commit on 490539d5; IndiceDaPagina.tsx + test; legal guard 0 + lines; leader note 3172). On APPROVE: merge onto 5a15ab9d, full check, RECIBO.
- 25/11 IMG-RES t_c64aa48c blocked (commit bdf8a8be; 4 inicio.test.tsx image assertions pin the old contract; that file belongs to WIDTH-2). Leader decision 3175: IMG-RES may edit only :861-870 (F1 Hoje) and the HOME-SEAMS-G3 block :1132-1240, updated to the new contract with the negative controls kept; it also fixes the cuidado.ts familia sizes in the same round. WIDTH-2 told (3176) to stay out of those parts; the leader merges both cards' hunks at integration. Unblocked (block 1).
- 25/11 WIDTH-2 t_083e9f7b requested review at cd2babbe88743fbc82a3d4dab0cd5cfece207322 (one commit on 5a15ab9d; 4 files in scope; its inicio.test.tsx hunk is appended at :1323, disjoint from the IMG-RES parts; leader note 3177).
- 25/11 IMG-RES t_c64aa48c requested review at da28944f249e91a0c3f448bc11636ae95961052a (base 5a15ab9d; bdf8a8be + da28944f). Leader note 3179: test pins in inicioFaixas and the publicas/*.casa tests accepted as same-class ESCOPO_AMPLIADO; residual M05 phone AVIF ground delta 2. Integration: it and WIDTH-2 both edit inicio.test.tsx in disjoint hunks, so merge one after the other onto 5a15ab9d.
- 25/11 IMG-RES t_c64aa48c INTEGRATED by ff: LOCAL int/refazer 5a15ab9d -> da28944f249e91a0c3f448bc11636ae95961052a (pre_revisao check 0 on the same tree; RECIBO 3181; evidence copied to INTQ/IMG-RES/). WIDTH-2 review was trapped by blocker_auth again; reset by assign none -> reviewer (run 1917 live, comment 3182). WIDTH-2 will integrate by merge onto da28944f.
- 25/11 WIDTH-2 t_083e9f7b APPROVED (cd2babbe, R1). Merge onto da28944f in .worktrees/_int_WIDTH2; the full check is running (proc_9804700222cb; INTEGRANDO 3183). inicio.test.tsx is shared with IMG-RES: check merge == base + both hunks.
- 25/11 WIDTH-2 INTEGRATED: LOCAL int/refazer da28944f -> fe9cece5b012c24307f0dd86bad06aa69340131e (check 0, 5234 passed; inicio.test.tsx = base + both hunks; RECIBO 3184). The Início front (WIDTH, STAGE, SECOND-HALF, IMG-RES, WIDTH-2) is fully integrated LOCALLY. Owed after 26/11 23:53: the GPT pass on bfe132b0, e15f26c0, 04b3f291, da28944f, cd2babbe, 8f537f63, 9f99dace; then the Início page judging (astra alone) on the tip.

## RETOMAR 24/11 ~22h20 D5 SWITCH (old leader session local-263b05484d432f82e51db59c24e446f7c59b018475c2b669614bc44c8bdccabd; coordinator t_6b141654)

ORDERS: ordens-vigentes rev 5 (D10). MANDATO and fronts: the "OBJECTIVE GO 24/11" block right below (it stays valid). Brief GO_BRIEF.md + I_OBJETIVO_APPMAT.md v2. NOT a pause: cards keep running.
- LOCAL int/refazer = 1946209a37c989975d1e860f500ebce578222486 (S1 + F3 285f6ae0 + F0 2f96a3ed + F1 810cfddf + G3 1946209a; all RECIBOs written: 3080, 3089, 3091, 3101). origin/int/refazer 52d42b2a, origin/main 94cac8a0: NO push/CI/Pages/previa/main.
- F0 DONE: LOCAL int/refazer = 2f96a3ed (RECIBO 3089; 3/3 checks green). History: F0 t_eb9146db (approved df26c2f4 run 1802): merge 2f96a3ed6ceb6099f5492c11d52e1d93ec74cce6 (df26c2f4 + 285f6ae0) in .worktrees/_int_F0; 3 full checks in a row running (logs .oc/lider_verif/check1..3.exit). If all 3 are 0: in _int_F0 `git switch int/refazer && git merge --ff-only 2f96a3ed`, RECIBO on t_eb9146db (R2 guard INTEGRABLE=yes R1; owned blobs equal; no rerun), copy lider_verif to INTQ/F0, remove _int_F0 + t_eb9146db worktree + wt branch, refresh LOCAL preview. If any check is not 0: F0 is NOT done (the GO forbids "passed after retries"): read the failing test and decide. If the old session ended before the results, rerun `bash C:/OrchestrationLab/projetos/_staging/appmaternidade/INTQ/tools/g5.sh C:/Projetos/AppMaternidade/.worktrees/_int_F0 int-F0 285f6ae038bb1953a20167ab8d642368018921e3 3`.
- F1 DONE (RECIBO 3091, check 0 first run). History: F1 t_33c77f1e: round 2/2 in review on 2c464356b9281c3616e41e05939679436bd7b5a1 (base a36856f), detached review checkout .worktrees/_rev_t_33c77f1e; on approval: check binding (wt == 2c464356, both trees clean), R2 guard, merge --no-ff onto the tip ("Integra o int/refazer na HOJE-REFLOW-200 aprovada"), owned-blob check, g5.sh N=1, ff, RECIBO. A return on 2/2 = leader takes over (no round 3).
- F2 [x] archived no-code (3062). F3 [x] integrated 285f6ae0 (RECIBO 3080). F6 [x] RESOLVED (t_95aa4b07 archived; residual R2 in OWED AFTER GPT). F5-REA [x] 00_Inicio/REA_ESTADO.md.
- F5b t_e7af037d HOME-SEAMS-G3 (scheduled = OpenCode round parked by the retorno-oc cron): base 285f6ae0, recipe F5A_SEAMS_G2/DISPOSICAO.md. On its review: the leader owes the WebKit AVIF 4:4:4 decode check (acceptance 6; no WebKit on the host: a child with Playwright WebKit, or report). After its integration: archive t_5ae2cd17 (WIP source) once the restored bytes are observed; t_cbcdf887 likewise.
- Next in the F5 chain (children of t_e7af037d, scheduled, void-GPT notes posted): WIDTH t_3e461a68 (+ routed Início hero 1440/200% finding, comment 3070) -> STAGE t_4401a4f4 (+P-S1-F1, Fable direcao) -> SECOND-HALF t_bb3048d4 (Fable direcao; Fable must restate the "exactly #F8F6EB" corner rule as delta <= 1, F5a §5) -> IMG-RES t_c64aa48c. Release each with a leader block (new BASE = LOCAL tip full SHA, what overrides the frozen body).
- Safe review mode: every review reads a leader-made detached checkout .worktrees/_rev_<id> at the candidate SHA; verify binding after the verdict. Attach with the CLI `hermes kanban attach` (native tool writes a stub). Tools: INTQ/tools/{g5.sh,edit_body.py,show.py}.
- LOCAL preview: .worktrees/_local_int at 1946209a (24/11 ~23h25; was 810cfddf 22:28), vite preview on 127.0.0.1:4790 started with persist_on_release (survives the switch; stop it with encerrar_processos or by PID before rebuilding), Orca page 18b7e0b3. Next: rebuild after each integration.
- Open [D]: P-74/75/76/16/19 (Daniel); [D coordenador] infra items below.
- 24/11 ~23h25 (new session local-0afd008dc3): LOCAL int/refazer = 1946209a37c989975d1e860f500ebce578222486 (G3 integrated, RECIBO 3101); WIDTH t_3e461a68 released; STAGE/SECOND-HALF/IMG-RES stay scheduled (one writer on inicio-casa.css) with REA+rules notes 3097-3099; preview :4790 rebuilt at 1946209a (.worktrees/_local_int, vite preview proc persist_on_release PID 321320).
- 24/11 ~23h35 quota: Max 5h session 89% (reset 25/11 01:30), week 38%, Fable week 1%. Contingency (kanban-leader-cycle quotas): keep the critical path (WIDTH t_3e461a68 running); the STAGE t_4401a4f4 Fable direcao child (P-S1-F1 + story gesture) starts after the 01:30 reset, not before.
- 25/11 ~00h COURSE CORRECTION (coordinator t_da040a0c; evaluation C:/OrchestrationLab/exports/Avaliacao_AppMat_20261125/, Fable 5.0@1440 / 4.5@390): motion IN scope (native scroll-driven/sticky, no hijack, reduced-motion still); assets are the main gap (layered/textured art, more scenes, Helo canon; Codex image_gen after 26/11 23:53); Fable directs STAGE/WIDTH/SECOND-HALF before code; executors get reference IMAGES; Home lower half + 7 stamped info heroes in scope. Fable direcao child deleg_5c254176/sa-0-7e81933e running -> _staging/appmaternidade/DIRECAO_FABLE_F5_20261125/DIRECAO.md (brief BRIEF.md; MWG guides scrollytelling/scroll-entry-exit-effects/motion/parallax in mwg/, run by the leader with node npx-cli.js because npx.cmd breaks under git-bash). On DIRECAO: WIDTH amendment comment (if before its request_review), fold STAGE/SECOND-HALF release blocks, new cards F7 ASSETS (art direction, waits GPT 26/11 23:53) and F8 INFO-HEROES (secoes/**), quote MWG guides in bodies.
- 25/11 ~00h10 DANIEL (via coordinator t_32544f8e): Fable direction BEFORE any visual implementation, fed with references + standing rules + FULL REA results; the leader evaluates each FABLE_CRITICA proposal against the product and earlier decisions before adopting (DECIDED lines); motion proportional (not none, not over-animated); own identity (palette too close to Pato Jack); real cast: Fable direction/art/compositions, Opus architecture of the motion/stage system, Sonnet/OpenCode for closed contracts, reviewer on the render; while GPT is out (until 26/11 23:53) advance direction, architecture, prototypes, asset briefs and non-GPT code, never park the site. Applied: Fable child steered (full REA REPORT/SLICES/EVIDENCE/COVERAGE + PRODUCT_DISPOSITION, proportional motion, identity/palette sub-section, per-proposal fit lines, section 8 = questions for an Opus motion/stage architecture pass). Next after DIRECAO: leader evaluation table -> Opus architecture child (architect route) for STAGE -> cards. Coordinator APPLY-LEADER items (PENDENCIAS history move, one current-visual-decisions note) expected.
- 25/11 ~01h40: Max 5h limit hit 23h36-01h30 (Fable child deleg_5c254176 cut after section 1; WIDTH OpenCode round rate_limited, run 1827 resumes it). After reset (session 9%, week 41%, Fable 2%): DIRECAO.md section 1 final -> WIDTH amendment W1 (night column on the floor rule) + W2 (sizes, LUZ_M05 in scope) + W3 (no figure rescale) posted as comment 3105 before its review. Fable continues sections 2-8 in deleg_159e483a/sa-0-83906015 with Daniel's additions. Coordinator t_e7d53264: preparar_oc now has --guia "<query>"|id:<guide> and --ref <images>; use them on every new visual card (STAGE/SECOND-HALF/IMG-RES/F7/F8 releases).
- Next session switch (25/11, leader): read the `kanban-leader-cycle` read list (Retrieve before you decide: Direcao_Visual.md section 0, Retomada_Site.md, this live part), not "PENDENCIAS down to line N"; the history is in PENDENCIAS_HISTORICO.md and is read only on demand.
- 25/11 ~01h57: Fable run 2 (deleg_159e483a) cut by a transient provider admission error after section 2 (STAGE beat table + P-S1-F1 written). Run 3 deleg_f1598546/sa-0-ea36ea09 writes sections 3-8. In parallel, Opus architecture child deleg_51219a70/sa-0-d6332afd -> DIRECAO_FABLE_F5_20261125/ARQUITETURA_STAGE.md (structure, CSS scroll-driven vs Motion, fallbacks, P-S1-F1 mechanism, file split vs WIDTH/SECOND-HALF, tests first). STAGE t_4401a4f4 is released only with both files + leader evaluation, after WIDTH integrates (one writer on inicio-casa.css unless the split says otherwise).
- 25/11 ~01h58: Fable run 3 deleg_f1598546 failed on its 1st call (400 HERMES_MODEL_ADMISSION_CONSUMED, same as the end of run 2; not quota). [D coordenador] infra question sent (t_ef636c7b). Retry once on the next wake; DIRECAO sections 3-8 wait; Opus STAGE architecture and WIDTH keep running.
- 25/11 ~02h25: coordinator t_21a0520d: no Fable block; the cause was an upstream stream drop + the DirectSDK one-request gate refusing the hidden re-send. Fable re-dispatched one section per run, in parallel to separate files: deleg_002207d9 -> SEC3.md (SECOND-HALF), SEC4.md (other pages), SEC5.md (identity, art, assets), SEC8.md (Opus questions). Sections 6 (reference images per card) and 7 (expectation) go after 3-5 return. The leader merges the SEC files into DIRECAO.md. Two failures in a row of the same kind -> tell the coordinator with the delegation ids.
- 25/11 ~02h35: Opus STAGE architecture READY: DIRECAO_FABLE_F5_20261125/ARQUITETURA_STAGE.md, sha 5a300fba, 449 lines, probed at DPR 2.
  - Mechanism: CSS scroll-driven inside @supports + a motion-allowed media query; Motion useScroll stays as the fallback; no polyfill.
  - P-S1-F1: .ic-folha pointer-events:none + an aria-hidden night twin of the label.
  - Tests first: U1-U11 and P1-P11.
  - Split: STAGE owns movimento/troca, the 3 stage components, the new FaixaDaVez.tsx and LuzDaLampada.tsx. SECOND-HALF drops LuzDaLampada and gets a new test file. Integration order: WIDTH -> STAGE -> SECOND-HALF.
  - Frozen-card corrections: the marker step is 58.6 px at 1440; M06 lights in one step until A02; the Page Down landing check becomes "never a broken frame".
  - The Fable question (sheet end stop 0.70 vs 0.60) was sent to SEC8 sa-3-15771731 as a ruling. The split was sent to the SEC3 child.
  - STAGE release block = DIRECAO §2 + ARQUITETURA + SEC8 rulings, after WIDTH integrates.
  - WIDTH is in OpenCode round 4 (measuring W1/W2/item 11).
- 25/11 ~02h50: WIDTH t_3e461a68 IN REVIEW.
  - Candidate: 803c1230d44d564bda9453e59c980e9081a571db, base 1946209a, 1 commit with a Portuguese title. W1/W2/W3 applied.
  - Test files outside the edit list (inicio.test.tsx, inicioCapturas.test.ts) are accepted as old-contract updates (conventions 6, comment 3112).
  - Leader evidencia_pendente, child deleg_5893abb8/sa-0-d9124486 -> .worktrees/t_3e461a68/.oc/lider_verif/REPORT.md: W2 currentSrc, W1(c), table 1.1, scope proof on the 5 pages, CLS/LCP, overflow.
  - New item: P-320-200, 320 px with 200% text has scrollWidth 378 on base and HEAD. Pre-existing; needs its own card after the Início chain.
  - On APPROVE: ff/merge onto local int/refazer 1946209a (the base is the tip, so ff), full check, RECIBO, rebuild the :4790 preview, release STAGE t_4401a4f4 with DIRECAO §2 + ARQUITETURA_STAGE + SEC8 rulings.
- 25/11 ~03h: WIDTH 803c1230 returned (run 1831, round 1/2).
  - F1: the hand-over container threshold fires at 1180-1195 with a classic scrollbar.
  - F2: a collapsing margin leaves an 80 px strip at 200%.
  - Leader comment 3114: class fixes plus probes first.
  - S1 decided: the cqi plate is 890.6 with a scrollbar; intended.
  - N1: keep the old assertion.
  - The evidence child deleg_5893abb8 keeps measuring 803c1230; re-bind its results to the new SHA.
- 25/11 ~06h40: WIDTH round 2 IN REVIEW.
  - Candidate: bfe132b023b45250c6f53c06d30118c3b8dd68b3 (on 803c1230, base 1946209a). F1: threshold below 72.5rem. F2: band spacing.
  - Leader evidence on 803c1230, A-F PASS: INTQ/WIDTH/lider_verif_803c1230/REPORT.md, sha d8535f9c, comment posted.
  - CLS 0.004 is equal to base (header font swap): new item P-CLS-FONT for the shell.
- Fable sections, deleg_002207d9:
  - SEC3.md sha 0b11be11 done: SECOND-HALF, 9 card amendments, 2 PEDIDO_DESIGN, wrong door alt, a third framed capture recorded.
  - SEC4.md sha ebb21579 done: compact head + sticky index. The template lives in publicas-texto/** etc., not secoes/**. Two signed rules are superseded (REP-T2 400 px min, the no-sticky test publicasTexto.test.tsx:730). A-ids A40-A48 to reconcile with SEC5.
  - SEC8.md sha 71540289 done: rulings stop 0.70 / 58.6 / M06 / no broken frame, with amendments; 17 questions for Opus.
  - SEC5 (identity/art/assets) FAILED on the Max 5h limit (reset 06:30); re-dispatched 06:40 as deleg_3c6f601c/sa-0-cd0a2238.
  - Sections 6-7 come after SEC5.
- Preview :4790 was observed served by PID 328080 (earlier 321320). Re-check the SHA it serves before the next rebuild.
- 25/11 ~06h55: SEC5.md is done (sha 6676563f, 330 lines).
  - 5.1: the 'blue hour' palette, 12 tokens role for role, AA pairs marked expected.
  - 5.2: style v3 and the Helo canon.
  - 5.3: assets A01-A07, A40-A48, S0/S1 and optional A49-A51 (A05/A41/A42/A43 are script-only, about 50 generation calls).
  - 5.4: the production order.
  - SEC67 (reference images per card + expectation) is running: deleg_19faef43/sa-0-bdd2f220.
  - D5.4 (Helo, a real child: 2nd outfit + age variants) escalated to Daniel via coordinator t_2ae5dbad, with the recommendation: outfit yes, age variants no (fallback).
  - Next: the leader evaluation table of all SEC files -> merge into DIRECAO.md -> release blocks (STAGE after WIDTH integrates; SECOND-HALF; F7 assets/scripts, starting with A05/A43 script work now; F8 other pages with PEDIDO amendments).
- 25/11 ~07h10: Fable direction COMPLETE.
  - SEC67.md (sha 53018903): reference images for 24 cards (paths checked to exist) and the expectation: Início ~6.0-6.5@1440 / 5.5-6.0@390 on today's art, ~7.0-7.5 / 6.5-7.0 with the new assets.
  - The leader merged sections 1-8 into DIRECAO.md (sha 0a29f287, 150 kB; the pre-merge copy is DIRECAO_s12.md).
  - Opus child deleg_076d75ba/sa-0-6af23571 -> AVALIACAO_LIDER.md: the evaluation table of every proposal (ADOPT/CHANGE/REJECT/DANIEL), the STAGE and SECOND-HALF release blocks, an IMG-RES note, and new card drafts F7a (script-only assets A05/A41/A42/A43) and F8 (other pages per §4.9). The leader reviews it and creates the cards.
- 25/11 ~07h35: the WIDTH round-2 review is not dispatched: respawn_guarded blocker_auth every minute (the GPT reviewer cannot authenticate, presumably the quota until 26/11 23:53). Asked the coordinator whether the Opus fallback may review R1. Default: wait for GPT and fill the queue with F7a/F8 implementation from AVALIACAO_LIDER.md.
- 25/11 ~07h55: AVALIACAO_LIDER.md is done (sha ace75c86, 1222 lines; 184 rows: 133 ADOPT, 48 ADOPT-WITH-CHANGE, 0 REJECT, 3 DANIEL). The leader adopts it as written.
  - The 5 NOW cards were created and released, branches at 1946209a, bodies equal and with no mojibake, all running:
    - F7a-1 t_bb5e9dfd (A05 street + A43 door layers, script only);
    - F7a-3 t_e14ba238 ([doc] grain study, no commit; attach the deliverables);
    - F8-1 t_4d190740 (six reading pages: compact head + sticky index, layout only, legal text is Daniel's);
    - F8-2 t_d2e71b1d (mobile menu + the F6 residual; R2 site.css, integrate only after GPT approves the exact SHA);
    - F8-4 t_9bfc99a0 (auth: door strip first below 1024).
  - Waiting drafts in AVALIACAO §6:
    - STAGE 6.1 (after WIDTH integrates);
    - SECOND-HALF 6.2 (after STAGE; copy drafts C-2/C-4/C-5 need a humanizer pass first);
    - IMG-RES 6.3;
    - F7a-2 6.5 (after the A40 sprites, i.e. GPT image_gen);
    - F8-L 6.10;
    - F8-3/5/6 6.11-6.13 (outside the GO fronts; confirm with the coordinator).
  - DANIEL: D5.4 outfit/age (sent t_2ae5dbad), the S0 canon v3 look (likeness), legal text boundary.
  - Review queue: WIDTH waits on the GPT reviewer (blocker_auth), question t_eefaa85f.
- 25/11 ~08h: coordinator t_0ec7100a: D5.4 asked to Daniel, no answer yet. Until he answers, Helo's canon stays unchanged (current outfit, three months only), and A47 is planned with the fallback (rows a-b at three months; c-f show only the mat and the object). Nothing waits before generation (26/11 23:53).
- 25/11 ~08h15: coordinator t_c0550a5b: GPT verdicts wait (Opus is the executor's family). Build the Início chain stacked.
  - STAGE t_4401a4f4 released stacked on the WIDTH candidate bfe132b0: release block AVALIACAO 6.1 + STACKED BUILD NOTE, branch wt/t_4401a4f4 at bfe132b0, SHAs de base 3120, running.
  - SECOND-HALF t_bb3048d4: release it stacked on the STAGE candidate as soon as STAGE requests review (block AVALIACAO 6.2, humanizer on C-2/C-4/C-5 first).
  - Opus ADVISORY pre-review of bfe132b0 (never approval): deleg_468238a7 -> INTQ/WIDTH/PRE_REVISAO_OPUS_bfe132b0.md.
  - Running: 6/6 (F7a-1, F7a-3, F8-1, F8-2, F8-4, STAGE).
- 25/11 ~08h30: F8-4 t_9bfc99a0 blocked on polimento.test.tsx:42, which pins the square door. Comment 3121 put it in scope (conventions 6; assert both lg:aspect-square and the strip) and asks for the 16/20/32 root text at 320/390 plus the logged screens via capturar.mjs before review. Unblocked. Local commit f0d9b8c4 is kept.
- 25/11 ~08h45: F7a-3 t_e14ba238 delivered the grain study (review pending on GPT; nothing depends on it). Evidence: attachment 177 + _staging/appmaternidade/F7A3_GRAO/. Leader disposition (comment): grain ON for fabric/props/floor/walls, OFF for skin, hair and whites (blotchy at 3x, greys the white); per-plate caps re-derived from the 197000 B page cap. Apply it to every A-card that uses texturizar.py.
- 25/11 ~09h: [x] F7a-3 t_e14ba238 DONE (no commit). The reviewer approved R1 run 1880; the grao.tar sha 255b8183 matches. Leader disposition 3125 stands. Reviewer model for run 1880 not verified: WIDTH's review is still respawn_guarded blocker_auth at the same time, so it may have been the Opus fallback. Acceptable for a [doc] card with no code. Retained at _staging/appmaternidade/F7A3_GRAO/. Running 5/6: F7a-1, F8-1, F8-2, F8-4, STAGE.
- 25/11 ~09h15: F8-4 t_9bfc99a0 IN REVIEW. Candidate 8f537f638e87b60481ea099142563a732ebedbe1 (base 1946209a, 2 commits, 5 files in acesso/ + tests). 1440 is byte-identical to base; the logged screens were captured via capturar.mjs (10/10). The pre_revisao scope warning is an artifact of re-running preparar_oc (comment if the reviewer asks).
  - Root cause of P-320-200 found: at 320 with root 32 px, the header skip-link A.cm-pular is 371 px wide and pushes the page to 379. It is a shell/header fix (casca/**, site.css R2), for its own card after GPT.
- 25/11 ~09h30: three candidates wait on the GPT reviewer:
  - F7a-1 t_bb5e9dfd: 9f99daceeba09c8248cd4b6c1f1bb0b645d9d4a5, base 1946209a, 19 files (adds only: A05/A43 layers, exportar_camadas.py, ativosCamadas.test.mjs, PROVENANCE).
  - F8-2 t_d2e71b1d: d3b9d257, base 1946209a, 5 files in casca/ + site.css. Guard: INTEGRABLE=no tier=R2, so it integrates only after a GPT approval on the exact SHA.
  - F8-4 t_9bfc99a0 (above).
- P-320-200 card t_b15d884e created todo, parent F8-2 (it also edits site.css): the skip link .cm-pular at 320/32 px. It waits for my 'SHAs de base' comment after F8-2 integrates.
- Running: F8-1 t_4d190740, STAGE t_4401a4f4. Opus pre-review of WIDTH: deleg_468238a7.
- 25/11 ~09h45 OWED GPT RE-REVIEW: the reviewer falls back to Opus (same family) while GPT is out.
  - F8-4 t_9bfc99a0 run 1882 'approved' 8f537f63, but session_model_usage shows gpt 1 call/0 tokens and opus 18 calls. Not integrated, advisory only (comment 3128). After 26/11 23:53: `hermes kanban --board appmaternidade reopen-review t_9bfc99a0`; integrate only on a GPT verdict. Keep wt/t_9bfc99a0.
  - F8-2 t_d2e71b1d d3b9d2571566780488bbabeeb1ad7dbf4ef10725: same (Opus fallback, R2, INTEGRABLE=no); child P-320-200 t_b15d884e scheduled until the GPT review + integration.
  - F7a-1 t_bb5e9dfd 9f99daceeba09c8248cd4b6c1f1bb0b645d9d4a5: same (Opus approval, advisory; reopen-review after 26/11 23:53; keep wt/t_bb5e9dfd).
  - Same check for every review completed during the GPT outage (F7a-3 run 1880 accepted as a [doc] with a leader disposition).
  - Coordinator asked (t_d7082161) whether to disable the reviewer's Opus fallback.
- 25/11 ~10h: Opus ADVISORY pre-review of WIDTH bfe132b0 (INTQ/WIDTH/PRE_REVISAO_OPUS_bfe132b0.md, sha b9dac21d).
  - F1/F2/item 11/W1/tests/scope all PASS.
  - M1 (pre-existing on base): the lede overflows at enlarged text on wide windows.
  - S1: the day frame shows in the 200% hand-over.
  - Both routed to the new card WIDTH-2 t_083e9f7b (blocked; release with SHAs de base after WIDTH+STAGE integrate; one writer on inicio-casa.css).
  - Reviewer notes: comments 3133 and 3134.
- 25/11 ~10h10: coordinator t_0fb33aa4 (Daniel has not answered yet).
  - Do NOT release F8-3/F8-5/F8-6: the 24/11 GO covers the logged screens, C5 and the Início chain, not new pages. The 5 released cards stay.
  - Keep the current canon for every face: no v3 redraw of Juliana, Ícaro or Heloísa; Helo O1 at three months.
  - The S0 v3 proof sheet is only a DRAFT for Daniel to look at, generated after 26/11 23:53 (Codex image_gen), never wired into the site.
  - Assets with faces (A01-A04, A44-A51) wait for his answer. Script-only assets and code continue.
RETOMAR-OK 24/11 D5 SWITCH

## OBJECTIVE GO 24/11 ~22h (D10; prevails over every block below)

ORDERS: ordens-vigentes rev 5 (D10). Brief: C:/OrchestrationLab/exports/GO_AppMaternidade_20261124/GO_BRIEF.md; objective: C:/OrchestrationLab/exports/Preparacao_Final_20261124/I_OBJETIVO_APPMAT.md v2 (coordinator [resposta] t_60218433).
MANDATO: *** Close the 200% text debt of the logged Hoje/Lixeira screens, remove the C5 flake with a confirmed root cause, then unblock the Início chain SEAMS-G2 -> WIDTH -> STAGE(+P-S1-F1) -> SECOND-HALF -> IMG-RES, carrying the REA S3 improvements | LIMITS: fronts F0, F1, F2, F3, F5a-f, F6 triage; F4 waits; P-74/75/76/16/19 stay Daniel's; LOCAL integration on int/refazer only, no push/CI/Pages/previa/main; up to 6 cards running; max 2 correction rounds per card; R2 only with another-family approval on the exact SHA | GO 24/11 via coordinator
### Daniel standing visual rules 11-24/11 (carry into every visual card; detail: skill appmaternidade-delivery references/visual-process.md and references/harmonia-medida.md)
- Fuse the essence of Pato Jack (warm illustrated world, labelled choices with real feedback) and Good Inside (calm editorial clarity, early purpose). Never copy code, art, text, colour+type pairs or identity from either.
- Spacing and type harmony are measured on one system (tokens, clamp, container units): no per-page or per-width px polishing.
- Look at the render while coding (390x844 and 1440x900, real DPR 2). A green build, tests or a11y run is not visual quality.
- No page may feel empty: no 400-800 px empty slabs and no grey spacer bands. Every band carries content or art with a purpose.
- Fluid, calm, purposeful motion (transform/opacity, a reduced-motion still) where the story gains from it; never frantic, never decorative loops (Daniel 19/11, 25/11).
- Look at broader award references (REA corpus, REA_ESTADO.md section 1), not one site. Avoid the AI look: no generic gradients, blobs, glow, card soup or filler copy (unslop subtraction).
- 24/11: card counts and integrations are not progress. Progress is what changed on the rendered page, judged by the two blind judges at page level (ordens-vigentes D4).
- One fluid responsive design; never tuned per width (Daniel 19/11).
- Fable 5.2 is the creative director. Page gate and judge independence: `02_Experiencia/Direcao_Visual.md` V11 (Daniel 25/11: each judge at its own CAL-AW median; a model that directed a page does not gate it).
- Daniel's rule list lives in `02_Experiencia/Direcao_Visual.md` section 0; this block carries only what every card must restate.
ESTADO: ATIVO (objective GO). Done when (I_OBJETIVO §1): F0 integrated + 3 full checks green in a row with no rerun; F1 and F3 approved and integrated; F2 and F6 dispositions recorded; G2 disposed and at least WIDTH integrated, STAGE/SECOND-HALF/IMG-RES integrated or with the block explained; RECIBO on every card; final tip full check exit 0; LOCAL preview evaluated by Daniel.
- [x] F0 2f96a3ed6ceb6099f5492c11d52e1d93ec74cce6 (t_eb9146db approved df26c2f4, 3 full checks in a row exit 0 no rerun, RECIBO 3089) C5 flake (comunidade/telas.test.tsx:576-588): confirmed mechanism + deterministic repro + fix + proof under the same repro; first integration. Cast: impl + revisao.
- [x] F1 810cfddfc7a613d8cac85e410b2851233bcb9a6f (t_33c77f1e approved 2c464356 run 1804, stacked on F0, check 0, RECIBO 3091) Hoje Últimos/bar at 200% (t_33c77f1e, candidate 604c2b6): first review, then merge onto the tip. Cast: revisao.
- [x] F2 Hoje CTA (t_a5a367ff archived, disposition 3062): no-code supersession, fix 0f264779 in the tip, attachments 166/167; was: leader disposition, likely no-code supersession (0f26477 already contains the fix; 12 cases no overflow); retain .oc/HANDOFF.md + baseline ZIP as attachments. Cast: produto.
- [x] F3 285f6ae038bb1953a20167ab8d642368018921e3 (t_e7c27ac5 approved 372bab33 run 1798, merge on 38a4ef6a, full check 0 first run, RECIBO 3080) Lixeira focus after restore retry (t_e7c27ac5, untracked RED test in its worktree): RED -> fix -> review. Cast: impl + revisao.
- [x] F5a disposition DISPOSICAO.md sha 1b18352a (Opus child, 37 min): AVIF 4:4:4 from masters meets every limit; no Daniel decision. SEAMS-G2 image format/size boundary: architecture child (Opus, architect route), read-only, disposition note. Cast: arquitetura.
- [D] P-G3-SAFARI (needs a real Apple device, none on the host; Daniel or the publish RC; bell t_5d9ae9ad 25/11) (publish-RC item, not a LOCAL gate): decode the G3 AVIF 4:4:4 (AV1 High) plates in a real Safari/iOS; Playwright WebKit on Windows has no AVIF decoder (control 4:2:0 also fails) and <picture> falls back to WebP there. Evidence INTQ/G3/lider_verif/REPORT.md (sha f613adca), comment 3100.
- [x] F5b 1946209a37c989975d1e860f500ebce578222486 (t_e7af037d approved 4e21d533 run 1807 R1; re-titled 63bef620; merge on 810cfddf; check 0 first run 231 files; RECIBO 3101; evidence INTQ/G3). F5c WIDTH t_3e461a68 RELEASED 24/11 ~23h25 (release block in body, branch wt/t_3e461a68 at 1946209a, SHAs de base 3102). Earlier: IN REVIEW 24/11 ~23h: candidate 4e21d533f969d19d48374b04957afe681a03ef4e (78eada57 English title, re-title at integration). Leader evidencia_pendente (comment 3094) via child deleg_ac2ee7d1/sa-0-8e9892fe -> .worktrees/t_e7af037d/.oc/lider_verif/REPORT.md (WebKit AVIF decode, build base grep, S5/meter/overflow). M05_390 delta 4 routed to IMG-RES t_c64aa48c (comment 3095). On APPROVE: copy lider_verif to INTQ/G3, re-title 78eada57, ff onto local int/refazer 810cfddf (merge needed: base 285f6ae0), full check, RECIBO, release WIDTH t_3e461a68 with a leader block. Was: (G3, base 285f6ae0, released) G2 successor of t_5ae2cd17 on the tip (WIP 1acba2cd, 6 files + 2 PNG) -> F5c WIDTH t_3e461a68 -> F5d STAGE t_4401a4f4 + P-S1-F1 (Fable direcao) -> F5e SECOND-HALF t_bb3048d4 (Fable direcao, dominio) -> F5f IMG-RES t_c64aa48c (phase A ada757d9). One writer at a time on inicio-casa.css. Released only after the REA inventory note.
- [x] F5-REA note 00_Inicio/REA_ESTADO.md (sha 7f946d45, 106 lines) REA state inventory (research child, Sonnet, read-only) -> vault note 04_Pesquisa or 00_Inicio/REA_ESTADO.md, cited by G3 t_e7af037d, STAGE/SECOND-HALF/IMG-RES (comments 3097-3099, 3106-3108) and WIDTH (release block).
- [x] F6 RESOLVED on 38a4ef6a (t_95aa4b07 archived, disposition comment; TRIAGEM.md sha ffc8c6fc). Side finding: Início hero broken at 1440/200% -> routed to WIDTH t_3e461a68. Was: header at 200% (t_95aa4b07): read-only triage against the tip (HEADER-200 t_35117e11 integrated, 58a803c5 ancestor of 38a4ef6a); any residual fix is R2 -> after GPT.
- [ ] F4 RF-14 two modes (t_41d4c4b0): OUT of this objective, waits for its own authorization.
- [~] LOCAL preview at 1946209a (24/11 ~23h25; was 810cfddf 22:28, http://127.0.0.1:4790, Orca page 18b7e0b3; comment on t_33c77f1e): .worktrees/_local_int, build without BASE_SITE, vite preview 127.0.0.1:4790, Orca tab "AppMaternidade — LOCAL int/refazer <sha12> (NÃO publicado)" after each integration (no VITE_SUPABASE_*: not valid for Supabase flows).
- Review mode while GPT is out: revisor-appmaternidade on its Claude fallback (toolsets off, deny rules, WRITE_SAFE_ROOT); the leader binds each review to the exact SHA (detached review checkout; after the verdict, branch head == SHA and clean tree, else the verdict is void).

- 24/11 wave 1 dispatched: F0 t_eb9146db, F1 t_33c77f1e, F3 t_e7c27ac5, F2 closed, children F5a/F5-REA/F6. Void-GPT notes on t_3e461a68/t_4401a4f4/t_bb3048d4/t_c64aa48c (scheduled until F5a + REA).

- [D coordenador] 24/11 infra: executor SOUL.md:8 skips pre_revisao.py (contradicts I_OBJETIVO 1a); native kanban_attach stub (t_eb9146db att 168). Sent with avisar_sessao (avisar_coordenador.py exit 3: coordinator session not in abas.json).

- [x] (fixed by coordinator t_f59d6b4f: scope = opencode.json globs + card ## Scope) 24/11 infra: pre_revisao.py takes the Scope from the current round's opencode.json, so a correction round flags the earlier commits' files as out of scope (t_33c77f1e, pre_revisao_487c2175).

### OWED AFTER GPT (26/11 23:53)
- S1 t_9f68d5be (38a4ef6a): GPT independent review (approved on the Opus fallback).
- Every card approved on the Claude fallback in this objective (listed here as each one integrates).
- F3 t_e7c27ac5 372bab33 (Opus fallback run 1798).
- F0 t_eb9146db df26c2f4 (Opus fallback run 1802).
- F1 t_33c77f1e 2c464356 (Opus fallback run 1804).
- Any R2 diff (F6 residual fix): GPT approval on the exact SHA before integration.
- F6 residual (R2): open menu at 390/200% breaks "Desenvolvimento" mid-word; likely web/src/styles/site.css:74-76 overflow-wrap:anywhere on .cm-menu-link. Card only after GPT returns.
- Início page judging at page-done under V11: Fable directed the Início, so its score guides refinement only; independent gate = GPT astra alone at 6.08/6.12 after 26/11 23:53 (t_0f9dbce9); Fable and Sonnet scores advisory (Sonnet built it via the executor). Scores never replace looking at the render at 390/1440. [D] second non-Claude judge family (Daniel, account/cost).

## RESUME 24/11 S1-only (summary; the block moved to PENDENCIAS_HISTORICO.md)

S1 DONE 24/11: t_9f68d5be approved (run 1789, Opus fallback) and integrated ff on LOCAL int/refazer 8fa992ec -> 38a4ef6aa412f202415aa7675a17cad6a2361004 (RECIBO 3058); history in PENDENCIAS_HISTORICO.md section RESUME 24/11 S1-only.

## OPEN FOR DANIEL (carried verbatim from the history, 25/11; undecided, none blocks the LOCAL work)

- [ ] P-74 [decisor: Daniel] RF-12 (compartilhar resumo da rotina na Comunidade, ação consciente com prévia) não existe no site. Pergunta feita em 13/11 ~20h, sem resposta em 60 min. Padrão do líder pelo MANDATO (RF-01 a RF-14): fazer; spec em `_staging/appmaternidade/RF12/SPEC_RF12.md`
- [ ] P-75 [decisor: Daniel] RF-14 (notificações entre cuidadores e lembretes) dependia de Web Push, e Daniel decidiu "sem PWA" em 11/11. Opções: aviso dentro do site ligável na Conta, sem lembretes (recomendado); tirar o RF-14; ou Web Push. Sem resposta; nada começa sem ele
- [ ] P-76 [decisor: Daniel] QA-07: conteúdos de Desenvolvimento dizem "Revisão profissional: pendente". Padrão do líder: manter (é verdade; dados fictícios)
- [D] P-16 MAT-37g t_1757260d "Entrar com Google" | espera Daniel decidir o Google OAuth; até lá o site mostra "a definir"
- [D] P-16 continua "a definir" (Entrar com Google), sem bloquear a publicação.
- [D] P-19 MAT-48 publicação | espera só o "pode" de Daniel, depois de P-55 a P-58. Checklist pronto:
- (P-19 five-step publish checklist: PENDENCIAS_HISTORICO.md, section `## Fechamento`, right under the P-19 line.)
- [ ] P-57 Veredito de prontidão para lançar | skill `omh-production-audit`
- [ ] P-58 Prova de que cada item está feito antes do merge na main | skill `omh-verification-gate`
- [ ] P-59 Na publicação: corte da versão e acompanhamento depois do deploy | skills `omh-release-cut` e `omh-deploy-and-monitor` (sem tag nem release sem pedido de Daniel)
- [D] Daniel: protected F4 on /privacidade and /termos (TF.dadosFicticios, TF.regiaoDosDados, "a definir", footer notice): amend the text or accept the FAIL; "Confirm email" ON in Supabase before publishing (leader recommends ON); manual Google sign-in test on localhost:5173 after MAT-37g2.
- [~] P-S1-F1 (IN scope since the 24/11 objective GO: part of F5d STAGE; should, reviewer t_9f68d5be comment 3056): on the pinned stage >=1024, after the night sheet crosses the day frame (1440 scrollY ~1261 on), the sheet floor `ic-folha-piso` paints over the "Explorar a tela" label + cue, so the still-operable control is unlabeled for the rest of the pin. Fix needs FolhaDaNoite / the night twin (label twin, or keep the row above the sheet). NOT dispatched (S1-only); natural owner: the Início chain (HOME-STAGE t_4401a4f4 or a small card after SEAMS-G2). Verify: 1440x900 and 1280x800 captures mid- and post-pin.

## DECIDED FOR DANIEL (current)
- DECIDED FOR DANIEL: 25/11 ~15h05 | C4C5 t_d359f4c2: paper grain 0.70 on every drawn Início layer and the first-fold byte cap raised 197000 -> 208000 B (+5.6%) | 0.55 grain is too faint to be seen, and the visible material is the point of C5 (VISUAL_GAP C5); per-file 2.5x-flat gate kept | undo: revert the C5 commit and the cap line in the byte-cap test.

- DECIDED FOR DANIEL: 24/11 | Início plate art is judged against the lossless master (IMG-RES contract), not "identical to today's lossy WebP" (2857 strict reading); plates move to AVIF 4:4:4 + WebP fallback | F5a proves the strict reading incompatible with the 27400/38600/197000 B caps, and the master-referenced AVIF is sharper (45 vs 39-40 dB) with ground delta <= 1 | undo: keep the current WebP and raise the caps (that would be Daniel's sharpness/weight call).
- NOTE F5e: Fable-signed SLOT_SHEET rule "M04 corner exactly #F8F6EB" is impossible in any 8-bit lossy format (F5a §2/§5); SECOND-HALF must take it back to the creative director (Fable) as delta <= 1 before its code card runs.
- DECIDED FOR DANIEL: 24/11 | F3 integrates before F0 | F0 went back for a witness fix (round 1/2) and F3 was approved; the GO says F0 must not serialize independent fronts; order between fronts is the leader's under D10 | undo: none needed, F0 integrates on top next.
- DECIDED FOR DANIEL: 24/11 | S1 no longer waits on HOME-SECOND-HALF t_bb3048d4 (successor t_9f68d5be created with no parent) | the only link was the shared inicio-casa.css and the whole Home chain is frozen behind HOME-SEAMS-G2 t_5ae2cd17 in triage; the unstarted Home cards will start from the newer tip | undo: kanban_link t_bb3048d4 -> t_9f68d5be before it is claimed.
- DECIDED FOR DANIEL: 24/11 | t_00971372 replaced by successor t_9f68d5be (key rea-history-affordance:impl:g2, max_runtime 7200, current contract executor + OpenCode) and archived | the old body carried the void direct-GPT path and could not take max_runtime/skills changes | undo: unarchive t_00971372 and archive t_9f68d5be before claim.
- DECIDED FOR DANIEL: 24/11 | no direcao (Fable) child for S1 | point fix inside the approved composition: the frozen spec already fixes the label text and placement (page interface outside the screenshot); trigger "new screen / composition change" does not fit; the reviewer render at 390/1440 checks it | undo: ask the Fable child at review if the reviewer flags placement.
- DECIDED FOR DANIEL: 25/11 ~06h55 | Fable SEC5 D5.1 'blue hour' palette adopted as the candidate identity, shown to Daniel as a gallery A/B before it reaches /previa/ | Daniel 25/11 asked for an own identity (the palette is too close to Pato Jack) and approves by looking (V12) | undo: keep today's tokens (SEC5 fallback column).
- DECIDED FOR DANIEL: 25/11 ~06h55 | D5.3 shirt colours (Juliana barro, Ícaro petroleo) and D5.5 Literata optical-size font file (+57.6 kB, OFL) adopted | art details on approved characters and a licensed font file are not Daniel's (D2) | undo: olive shirts and the weight-only font file.
- DECIDED FOR DANIEL: 25/11 ~01h40 | Fable DIRECAO §1 adopted on WIDTH (W1 floor-anchored night column, W2 honest sizes incl. LUZ_M05, W3 no figure rescale; withdrawn: CTA on the h1 baseline) | measured lede/lamp 3 px collision and stretched light layer; same anchor as the stage; inside WIDTH's files | undo: comment on t_3e461a68 dropping W1/W2 before its review.
- DECIDED FOR DANIEL: 25/11 ~00h | WIDTH t_3e461a68 keeps running while Fable directs (coordinator item 3 asked Fable before WIDTH code) | WIDTH implements the Fable-signed 19/11 width rule (one fluid system), a prerequisite for any hero rescale; stopping it idles the only code slot and burns its round; Fable's WIDTH addendum goes in as a bounded amendment before its review or as a follow-up card | undo: comment 'stop, commit WIP, HANDOFF' on t_3e461a68.
- DECIDED FOR DANIEL: 24/11 ~22h40 | G3 t_e7af037d (candidate 78eada57) unblocked with comment 3093: baseDoSite.test.tsx in scope (GERADA also accepts /src/assets/, with a negative control); M05 900w k4 2 px at Δ2 accepted as seam-band edge rounding ([902,918)@1672 -> [485,496)@900); M04 700w k6-10 report-only (F5a §4 item 3) | the ceiling was reached and both misses are the ones F5a §46 predicted | undo: return the card with those two lines as gates
- DECIDED FOR DANIEL: 24/11 | t_9f68d5be scope widened (comment 3053): 3 copy constants in conteudo/inicio.ts, ProdutoEmMoldura takes them as props, FaixaNoite/PalcoTroca change only the rolavel prop line | REPH-I-02 requires every Início text to come from conteudo/inicio.ts; secoes components never import page copy | undo: revert those 3 files in the candidate before review.

## History pointer

- Earlier decisions: PENDENCIAS_HISTORICO.md section `## DECIDED FOR DANIEL` (18/11).
- Everything else older (PAUSA 20/11 and below, RESUME 24/11 S1-only): PENDENCIAS_HISTORICO.md.
