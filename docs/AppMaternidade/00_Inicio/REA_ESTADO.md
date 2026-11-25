---
tipo: research
status: in progress
responsavel: lider-appmaternidade
revisado_em: 2026-11-25
fontes_principais: Kanban t_e77b7d39 (REA study); STG/REA_*; EXP/Implantacao_Base_20261124; git int/refazer
---

# REA state: references, decisions and real implementation state (24/11/2026)

Inventory only: no research repeated, no scope added. Written by F5-REA (research child, read-only); cited by t_e7af037d and, since 25/11 (comments 3097-3099 and 3106-3108), by STAGE t_4401a4f4, SECOND-HALF t_bb3048d4 and IMG-RES t_c64aa48c; WIDTH t_3e461a68 through its release block. Paths: `ATT` = `C:/Users/danie.DESKTOP-AUUT84P/AppData/Local/hermes/kanban/boards/appmaternidade/attachments/t_e77b7d39/`; `STG` = `C:/OrchestrationLab/projetos/_staging/appmaternidade/`; `EXP` = `C:/OrchestrationLab/exports/`. Git facts: LOCAL `int/refazer` = `38a4ef6aa412f202415aa7675a17cad6a2361004`; `origin/int/refazer` = `52d42b2a` (2 commits behind; 38a4ef6a and 8fa992ec are not pushed). "Ancestor" below is `git merge-base --is-ancestor <sha> int/refazer`, run today.

## 1. References studied (source: `ATT/REPORT.md` table, `ATT/COVERAGE.json` entries)
Corpus: 20 entries (15 award sites: 8 SOTD + 7 HM; 2 established references; 2 Pato subroutes; LadoMe reused). 19 new REA routes, 38 normal + 38 reduced-motion cases at 1440x900 and 390x844, DPR 2. Status: 16 OBSERVED_SAMPLE, 3 PARTIAL, 1 REUSED. Samples, not full-site passes. Comparison SHA `0bddf52b` (ancestor: yes). Tool: rea-agents 6.8.0 (`STG/REA_SETUP_20261119/REPORT.md`).

| Reference | Taken (abstract only) | Rejected |
|---|---|---|
| Pato Jack (home, about, contact) | Labelled choice with visible selected state and real action feedback -> S1. Shared material language across pages | Commerce tabs, autoplay, identity, contact redesign |
| Good Inside | Named stage destinations, early CTA -> S2 | Audience segmentation, coaching claims, quiz |
| Sweet Tape | One material across the story, one meaningful gesture | Loader spectacle, reveal-dependent reading, loud repeated effects |
| Money in Check | Material coherence | Financial imagery, animation machinery |
| Les Intranquilles | Real product capture as evidence beside a point | New carousel, copied layout |
| Grounded | Ground own art in the approved scene | Very tall mobile hero, pointer claims |
| Bulletproof | Hierarchy and material discipline | Agency showreel, autonomous video |
| Extrafazant | Distinct content bands, contrasting close | Looping and stimulus accumulation, sparse delayed reading |
| Impasto Forno Antico | Material consistency | Large empty opening area, full-screen video |
| Mosaic | One product object beside sequential headings | 3D device, privacy claims, scroll machinery |
| Maxima Therapy | Coherent own illustrated world | Perpetual motion because it won |
| COCOON (PARTIAL) | Nothing new (mobile view unobserved) | Promotion overlay over the care task |
| ESR Bespoke | One clear scene | Ambient autoplay |
| Grail | Explicit purpose and sequence | Floating objects, gamification |
| Later "Made You Look" | Differentiated second half beats identical bands | Marketing and conversion claims |
| Santal | Restraint is not hiding the product or adding empty scroll. Tier corrected to SOTD 15/11 (old input said nominee) | Empty scroll distance |
| Delta Cafés (PARTIAL) | Material continuity from the desktop sample only. SOTD 13/11 | Any mobile recommendation (cookie UI hid it) |
| LadoMe (reused, Daniel's reference) | Narrative/material continuity -> STAGE; `STG/REF_LADOME_20261119/ESPEC_VISUAL.md` sha256 705f0354...cabceb3 | Decorative pointer response: deferred |

Seven NONE controls excluded, not promoted: fwa-wire, aj-bury, guidely, revert-ai, tiltoootilt, peregrine-2, tomoro-sugawara-design-profile (`COVERAGE.json` excluded_controls). Award-corpus reconciliation 15/15 (map `EXP/Criterio_Juizes_20261118/chave/MAPA_v4_1440_A.json` sha256 94eb12a3...f6cb5): card t_e77b7d39 comment 2810; PENDENCIAS P-REA-CORPUS-CLARIFICATION.

## 2. Research outputs (card t_e77b7d39: approved run 1720, RECIBO comment 2806; P-REA-STUDY closed)
| File (under `ATT/`) | sha256 |
|---|---|
| REPORT.md | `c5438aeeff14acc3bf28f15c59e78f164a9111067ffe904b6ac64b249a5a4fa7` |
| ESPEC_VISUAL.md (only clean-room implementer input) | `f7b939734b6b5d84fbef362d995ad5b6161555418d545de8a49ec2899d49a300` |
| IMPLEMENTATION_SLICES.md (routing, not authority) | `b0f962ea285990f4ea19d42514d3a82b59ac5378e915d03f953c89cf5d9c4077` |
| COVERAGE.json | `058a04a967c4c606a6a0a46283258e3ad5bed85f3f6b4ba6a47b8f8daab63f6b` |

- Also in `ATT/`: EVIDENCE_INDEX.md, HANDOFF.md, ARCHIVES.json, VALIDATION.json, SHA256SUMS, and 14 evidence zips `REA-reference-evidence-01..14.zip` (listed, not extracted; 23 files, 248,518,020 B, readback in `STG/REA_REFERENCES_AWARDS_20261119/attachment-readback.json`). Raw reference material is analyst-only: implementers get ESPEC_VISUAL.md only.
- Specs: study `STG/REA_REFERENCES_AWARDS_20261119/TAREFA.md` 416c5832...dbba9; S1 `STG/REA_HISTORY_AFFORDANCE_20261119/TAREFA.md` e19643dc...e635abe; S2 `STG/REA_PHASE_SHORTCUTS_20261119/TAREFA.md` 899a0769...c34d69b. Disposition: `STG/REA_REFERENCES_AWARDS_20261119/PRODUCT_DISPOSITION.md` sha256 `93de87f61195c647c5e4ebe3f8e380b722eec345ed6c56c9ed65c82d19caeb53`.
- `STG/REA_SAME_PURPOSE_20261119/` is preliminary discovery, not reviewed research (its SCOPE_NOTE.md). Ignore it.

## 3. Decisions that bind
Product (PRODUCT_DISPOSITION.md; card comment "REA-PRODUCT-DISPOSITION-20261119"; PENDENCIAS 19/11 MANDATE ADDENDUM and DECIDED FOR DANIEL lines):
- Mandate (Daniel, 19/11): carry useful REA findings into the real site, keep identity, accessibility, mobile and performance. Research alone is not delivery. P-REA-APPLY stays `[~]` until S1 and S3 are on `/previa/`.
- Selected: S1 History preview cue, S2 Development phase index, S3 reinforcement of existing cards. Every named proposal has a disposition. The study is bounded, so it does not prove all useful external features were found.
- Rejected: scroll-hidden text, full-screen/autoplay video, hijacked or inertial scroll, looping marquees, 3D objects, collapsing the open FAQ, copying fonts/colours/identity/photos/testimonials/health claims, global pointer effects, new animation or scroll libraries, tabs/accordions/quiz for phases.
- Deferred: decorative pointer response (no care-task benefit shown; not in S1 or STAGE).
- Claim ceiling: no user-confusion, award-score, performance or whole-site PASS claim (REPORT "Not checked").

Creative direction still in force:
- Fable 5.2 is creative director; judges are GPT (Codex gpt-6-astra high) plus Opus 5.5; Fable never judges its own work (`EXP/Visual_AppMat_20261117/DECISAO_FABLE_CRIATIVO.md`). Reopening a frozen gate needs Fable with a written reason and an A/B; reopening the concept needs Daniel's words (`EXP/Plano_Mestre_AppMat_20261118/PLANO_MESTRE.md` section 11). CAL-AW judging runs only at page-done (RETOMADA section 1).
- `STG/CARDS_D514/DIRECAO_FABLE_INICIO/SLOT_SHEET.md` (Fable-signed 19/11) rules for every slot: animate transform/opacity/registered colour only, nothing hidden at load, reduced motion gives the base still, no fade-up, parallax, loop, blur, 3D, gradient or shadow, 0 kB new JS, no new visible pt-BR string except the SLOT_SHEET alts.
- Leader decisions 19/11 ~15h05 (bodies of t_3e461a68, t_4401a4f4, t_bb3048d4): M11 no upscale (slot capped at 542 px, 720 only after a regenerated asset); door plate floor strip #3D312C cropped so bands 6 and 7 meet in one night colour; FREEZE 13.2-A item 8 outranks 13.8 on the Início only.
- ESPEC_VISUAL "unchanged direction": own-family art, real captures, current tokens, native scroll. No new UI library, renderer, fake controls, score or gate.
- Execution path 24/11 (leader notes on the S3 cards): the 20/11 "direct-GPT, /previa/-only" lines are VOID. Code goes through OpenCode `oc_run.py` with a receipt, review through `revisor-appmaternidade`, integration LOCAL on `int/refazer` only (no push, CI or previa). Cards stay `scheduled` until F5a and this note.

## 4. Improvement state (checked today against `int/refazer` 38a4ef6a)
| Improvement | Slice | State | Evidence |
|---|---|---|---|
| History preview: visible "Explorar a tela" + "Vista inicial"/"Mais detalhes", one toggle, position = `aria-pressed` (hover/focus override removed), reduced motion immediate | S1 | **implemented+integrated** `38a4ef6aa412f202415aa7675a17cad6a2361004`, ancestor **yes**; LOCAL only, not on origin or `/previa/` | t_9f68d5be (successor of t_00971372, archived, 0 runs); review run 1789 APPROVE comment 3056 (Opus fallback; GPT review owed after 26/11 23:53); RECIBO 3058; `EXP/Implantacao_Base_20261124/S1_RESULTADO.md`. Leader check: run 1 exit 1 (unrelated C5 flake), run 2 exit 0 |
| S1 follow-up P-S1-F1: night sheet `ic-folha-piso` paints over the label at >=1024 after crossing | S1 | **not started**, owner HOME-STAGE t_4401a4f4 (in scope since 24/11 GO) | PENDENCIAS line 44; reviewer finding F1 (should) |
| Public Development phase index "Escolha a fase do bebê" (6 native anchors, all content visible) | S2 | **implemented+integrated** `3b6d968b71393b1fbe103271dae3d2e0e637fe96` (source `4c4da564`), ancestor **yes**; on `/previa/` | MAT-51 t_580ba570 review 1729, RECIBO 2898, CI 44686648208, Pages 44688272637. `Fases.tsx` on int/refazer has the `<nav>` index (git show) |
| Transfer-of-care story: marker 16:00 -> 17:30 plus lamp, one gesture, still for reduced motion | S3 | **not started** (scheduled, no commit), HOME-STAGE-STORY t_4401a4f4 | Waits on SEAMS-G2. Routed comment 2811 |
| Note example emphasis, real Notas capture, three rooms, L-shaped night | S3 | **not started** (scheduled), HOME-SECOND-HALF t_bb3048d4 | Routed comment 2812 |
| Width drives the hero (page container, quadro, k terms), Início only | S3 | **not started** (scheduled), HOME-WIDTH t_3e461a68 | Fable table SLOT_SHEET section 1 |
| Native-resolution images, no upscaling | S3 | **candidate** HOME IMG-RES t_c64aa48c: Phase A (assets only, 33 files / 23 native records) `ada757d9771fbe3c169b60f23b3d4a05d61ee87f`, ancestor **no**, unwired. Phase B wiring not started | Comments 18, 20-22 on the card; needs SEAMS-G2 |
| Precondition, not an REA item: HOME-SEAMS-G2 bounded image formats (M05/M04 grounds) | prerequisite | **candidate** (WIP on base `1acba2cd`, 6 files + 2 PNG preserved, no own commit); card in `triage`, needs_input x2; single fixed-lossless M04 was 179,578 B vs the 27,400 B cap | t_5ae2cd17 comments 2857, 2925 (VP8 dispositions), 24/11 note |
| Decorative pointer response | other | **deferred** | PRODUCT_DISPOSITION.md |
| Scroll-hidden text, video, hijacked scroll, marquee, 3D, FAQ collapse, identity copy | other | **rejected** (section 3) | PRODUCT_DISPOSITION.md |

Other implemented ancestors the S3 cards depend on: ASSETS-2 t_d7af38b3 `0bddf52b` (yes), COMO t_a9bc02f4 `eac1f09e` (yes), CUIDADO t_6bbb1c96 `1acba2cd` (yes).

## 5. S3 ownership in the chain SEAMS-G2 -> WIDTH -> STAGE -> SECOND-HALF -> IMG-RES
Graph edges (read from the cards): SEAMS-G2 is parent of the other four; WIDTH and STAGE are parents of SECOND-HALF (so they can run in parallel, but only one may write `inicio-casa.css` at a time per PENDENCIAS F5); IMG-RES also has parents CUIDADO and COMO (both integrated). The 24/11 leader order lists IMG-RES last (F5f). Carry-over source is `ESPEC_VISUAL.md` section C; sections A (S1) and B (S2) are not S3 scope.

| Card | S3 item it owns | What it must carry from ESPEC_VISUAL |
|---|---|---|
| SEAMS-G2 t_5ae2cd17 | Gate only, no S3 item | Section C bullet 3 as a limit: keep approved art and physical resolution within 197,000 B / delta <=1. Do not mask low resolution with blur or shadow |
| WIDTH t_3e461a68 | Fluid composition | Section C bullet 4: calm native scroll, existing responsive system, no cursor response. IMPLEMENTATION_SLICES S3: no duplicate research-derived fix, keep its Início-only rule (a later card extends it to the other five pages) |
| STAGE t_4401a4f4 | Care-transfer gesture and lamp; plus P-S1-F1 | Bullet 1: the transfer emphasis is the one story gesture; text and actions stay stable, marker and lamp explain who takes over; readable at rest and in reduced motion; no pointer effect, no extra beat. Section A: keep S1's label and cue readable on day and night surfaces (P-S1-F1) without changing marker, lamp, rasters, phone size or pan distance |
| SECOND-HALF t_bb3048d4 | Differentiated bands 4-7 | Bullet 2: emphasis on the existing note example (`li2` in `titulo-4`), a real product capture supporting it, the night field continuing across its seam, no identical text-row bands. Bullet 3: M11 stays at 542 px (no upscale). May not touch `secoes/**` |
| IMG-RES t_c64aa48c | Native-resolution imagery | Bullet 3: preserve the asset-resolution work; no blur, heavy shadow, bigger blank margins or copied illustration to hide low resolution; sources without pixels go to `SEM_FONTE.md`, not fake upscales. Reference screenshots are not sharpness measurements |

## 6. Not in current objective (listed, not added to scope; sizes are my rough estimates)
- Decorative pointer response on one decorative layer (LadoMe, E-P): fine-pointer only, returns to rest, nothing depends on it. Adds tangibility to the art. Size S (one component plus CSS plus a test); needs a Fable direcao ruling first.
- Extend the WIDTH fluid rule to the five other `[data-casa]` pages after the Início rescores (t_3e461a68 body). Fixes the same floating-in-margins defect. Size M (CSS per page plus captures).
- Extend the "real capture beside a point" and differentiated-band approach (Later, Extrafazant, Les Intranquilles rows) to Como funciona, Cuidado compartilhado, Desenvolvimento, Privacidade, Sobre. This is my inference from the REPORT table; no card exists. Size M to L; page owners and Fable direcao.
- Same phase index for logged-in Development (excluded by S2; NEW-D t_94fe120b has an obsolete broad scope). Size S to M.
- Audits REPORT lists as not checked: contrast and 200% on references, Lighthouse/INP/CLS, Safari and physical phone. Size S per audit; they would verify the product, not add features.
- REA 6.8.0 -> 6.10.1 (untested; leader's call, RETOMADA section 1). Size S.

## 7. Open gaps
- PARTIAL: Pato Jack, focused normal-mobile scenario timed out (`Page.goto` 8000 ms, NOT_RUN; reduced-mobile tap and desktop passed). COCOON: promotion overlay hid the mobile story (scroll stayed 0). Delta Cafés: cookie UI filled the 390 viewport; tier refreshed to SOTD 13/11 (REPORT conditions 1-3).
- NONE: seven controls excluded, not winners (section 1).
- Other limits (REPORT condition 4-5 and Not checked): cookie panels overlapped Good Inside, Bulletproof, Extrafazant, Later; Sweet Tape's desktop top is a loader frame; "end" captures are not footers; no exhaustive traversal, no full a11y/contrast/performance, no Safari or real phone, no forms or checkout.
- Delivery gaps: S1 is not pushed, so `/previa/` still shows the old image-only toggle; GPT review of S1 owed after 26/11 23:53; P-S1-F1 open; S3 not started (four cards `scheduled`, SEAMS-G2 `triage`); P-REA-APPLY `[~]`.
- ESPEC_VISUAL section A said no consumer edits. S1 did edit `FaixaNoite.tsx`, `PalcoTroca.tsx` and `conteudo/inicio.ts` (leader decision, comment 3053: REPH-I-02 pins page copy). Later cards must grep the page-copy tests before adding text.
