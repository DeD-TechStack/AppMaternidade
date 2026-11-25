---
tipo: design-doc
status: current
responsavel: lider-appmaternidade
revisado_em: 2026-11-25
tarefa: MAT-32
adr: ADR-009
fontes_principais:
  - 02_Experiencia/Fluxos_e_Telas.md
  - 02_Experiencia/Site_Mapa_e_Paginas.md
  - 07_Roadmap/Decisoes_para_Daniel.md (D11)
  - OMH records of the coordinator (ids in section 0)
  - 00_Inicio/PENDENCIAS.md
---

# Site visual direction

How the complete site's visual design will be defined and which gates every site task must pass. The direction itself (palette, typography, components for each screen) comes from MAT-34; this note establishes the process and rules.

## 0. Daniel's current visual decisions (25/11/2026)

Single owner of the visual decisions. A line marked SUPERSEDED is kept only as trace. Source ids are the coordinator's OMH records (`mem_<8 hex>`); dates are Daniel's.

### Current
| # | Since | Decision | Source |
|---|---|---|---|
| V1 | 11/11 | Fuse the essence of Pato Jack (warm illustrated world, labelled choices with real feedback) and Good Inside (calm editorial clarity, early purpose). Replicate features with replica skills, never copy code, art, text, colour+type pairs or identity. | mem_8b2add6c |
| V2 | 18/11 | The two references are a start, not a limit: look at more award-level sites (REA corpus, `REA_ESTADO.md` section 1), also sites of similar purpose with award-level visuals; extract material and behaviour with REA, not by eye. | mem_ff10dc9f, mem_aee6bd56, mem_76c121f2 |
| V3 | 12/11, 18/11, 19/11 | Spacing and type harmony come from one system (tokens, clamp, container units), no per-page or per-width px polish. One fluid responsive design for any viewport; 390 and 1440 are only test and judging points. | mem_42800267, mem_6130f887, mem_b71b34ef |
| V4 | 14/11, 24/11 | Look at the render while coding (390x844 and 1440x900, real DPR 2); use the design skills. A green build, tests or a11y run is not visual quality; card counts and integrations are not progress. | mem_54aac9c4, mem_fed21e1e, mem_429f494a |
| V5 | 17/11 | No page may feel empty or basic: unique and beautiful, impressive at first sight, rich and sharp images and copy; the site must also work as the face of the app (port soon). The marketing pages read as a marketing site, not as the app. | mem_c4568880, mem_444ff2e2, mem_ba1189a5 |
| V6 | 17/11 | Fable 5.2 is the creative director (concept, briefs, art direction, gallery), not the leader's Opus. Concept is free ("everything that adds"). The coordinator starts no solo-Fable build or direction change (18/11). Daniel gets a non-blocking gallery. | mem_06e79bf0, mem_840e89ed, mem_d195bb26 |
| V7 | 17/11, 18/11 | Images: own illustration with a fixed character family in 8-12 real moments (Headspace style), agent-made; no human illustrator; quality through Fable defect passes. Generated and curated images are accepted on the published site. Canonical colours stay (e.g. Helo's tone). | mem_840e89ed, mem_3735e505, mem_7c1399fb, mem_a635e556 |
| V8 | 19/11 | The site adapts to the visitor's local time of day as a real feature; cozy and beautiful at first entry. | mem_29b71299 |
| V9 | 18/11, 19/11, 25/11 | Motion: fluid but never frantic; a reduced-motion still always; purposeful, not decorative loops. 25/11: proportional, calm, not none and not excessive. | mem_a635e556, mem_eb2fa6a6, mem_5186b471 |
| V10 | 18/11 | Avoid the AI look: no generic gradients, blobs, glow, card soup or filler copy. Use modern libraries, Modern Web Guidance on every visual or motion card. | mem_58812c20, mem_c1b00f1f, mem_c4a82fef |
| V11 | 18/11, decided 25/11 | Page gate (replaces every earlier number): scored per public page, after its cards integrate and at the publish RC, at 390x844 and 1440x900, plus reviewer approval and a green full check. Each judge, ON ITS OWN, reaches its calibrated CAL-AW award median at both widths with no blocking defect: Fable 6.62 @1440 / 6.95 @390; astra 6.08 @1440 / 6.12 @390. The mean of the judges is reported only, never a gate, and never compensates a judge below its median. Independence: a model that took part in a page's concept, creative direction or implementation does not judge that page. Where Fable directed a page, Fable's score guides refinement only, never the gate; the gate needs two judges from two different families that took no part in that page; no 0.5 tolerance as a substitute. Judge independence also covers implementation: the executor driver is Claude Sonnet 5.5, so Sonnet took part in every page built through the executor and does not gate those pages (Daniel 25/11, t_0f9dbce9; replaces t_52e809f4). Sonnet's score (its own CAL-AW median 5.38 @1440 / 5.38 @390, mean of two blind sessions A and B; `C:/OrchestrationLab/exports/Juizes_Calibracao_20261118/RESULTADO_SONNET.md`) is ADVISORY there, like Fable's on pages Fable directed. Independent gate on Fable-directed, Sonnet-built pages (the Início included) = GPT gpt-6-astra alone at its own median (6.08/6.12), after GPT returns 26/11 23:53; no Claude model counts toward it. Whether a second non-Claude family is added is Daniel's call (account/cost); nothing waits on it. All judge scores are auxiliary: they never replace looking at the rendered page at 390 and 1440 against this section. While GPT is unavailable development continues; only approvals that truly need GPT wait. Site of the Day (mean >= 7.2) and Daniel's "at least 8" (19/11) are aspirations, reported, not gates. Sources: `nucleo/rubrica_visual.md` section 4; ordens-vigentes D4 (equipe 00a6394); CAL-AW anchors `C:/OrchestrationLab/exports/Juizes_Calibracao_20261118/RESULTADO.md`; procedure skill `appmaternidade-delivery` `references/visual-process.md`. | mem_eeb35e5d, mem_f55ee95f, mem_9182b38e, mem_d183b688, mem_e1e55022; coordinator t_9b2ef5d8 (Daniel 25/11) |
| V12 | 18/11 | Daniel approves the direction by looking at the pilot home or gallery; once approved it is the fixed target for the other pages. | mem_eeb35e5d |
| V13 | 25/11 19h | Palette: Daniel rejected 'hora azul' as is (too strong). Base stays Casa (warm, cozy, delicate, family); softer hora-azul hues only where they clearly help. No new palette round; C1 retired/rewritten. | coordinator t_fae5203d |
| V14 | 25/11 19h | Início scroll: at 1440 the scenes co-p1..co-p3 move sideways under normal vertical scroll (pinned strip, as in Fable build f6574597), then the page continues vertically; fluid, no jank, no big empty gaps, no jumps, never manual sideways scroll. At 390 natural vertical scroll. | coordinator t_fae5203d |

### Superseded (do not apply)
| Since | Said | Replaced by |
|---|---|---|
| 06/11 | G6 "minimum 8,0 from MAT-44"; MAT-34 "7,0"; "both judges >= 7.5 at 390 and 1440" (17/11, 18/11 12h, D54-GATE) | V11 |
| 17/11 | Judges GPT + Opus; Fable score alone as gate (mem_c2d5baa3) | V11 (Fable + astra, Opus out) |
| 11/11 | The MAT-44d ban on images, shadows and gradients | V7, V10 (lifted by Daniel, mem_7c1399fb) |
| 17/11 | Time-of-day idea conditional on proof | V8 (19/11 real feature) |
| 18/11 | "Lots of animation" | V9 (25/11 calm, proportional) |
| 11/11 | Fusion of only Pato Jack and Good Inside | V1 + V2 |
| 06/11 | Google login with e-mail and password | 17/11 e-mail and password only, Google later (mem_a2333947) |
| 18/11 | Fable solo one-pass pilot home (`pilot/fasthome`) as a candidate | rejected by Daniel 18/11 ~20h40 (mem_65f7c5bf): proved one-writer speed, not quality |
| 18/11-24/11 | Floor = mean of both judges (6.6 @1440 / 6.7 @390); "Fable counts only when astra is within 0.5"; Fable judging pages it directed | V11 (Daniel 25/11: each judge at its own median, mean reported only, independence rule) |
| 25/11 | Sonnet 5.5 as the second gate judge (t_52e809f4) | V11 (t_0f9dbce9: Sonnet drives the executor, so it is advisory on pages it built) |

### Daniel's rejections (calibration negatives and why)
11/11 four screenshots rejected ("visual trash", unpolished UI, rough images; mem_568ece2f); 12/11 gallery: right base, missing the Pato Jack/Good Inside essence, spacing not pleasant; 17/11 empty, plain, basic; 18/11 Fable one-pass pilot basic, not award-level; 24/11 still visually weak, green tests are not quality. They are the negatives of the judges' calibration (`visual-process.md`).

## 1. Process

1. The visual direction is developed with the `claude-design` skill.
2. The `popular-web-designs` skill is used only as a comparison reference. None of its design systems is adopted in full.
3. Tokens (colors, typography, spacing, radii, shadows) are generated and validated with the `design-md` skill, in `DESIGN.md` format.
4. The `DESIGN.md` will be at `web/DESIGN.md`, created in MAT-34.

The principles in [Flows and screens](Fluxos_e_Telas.md), section 1, still apply to the site: recording in up to 2 taps, one-handed use, a low-brightness dark theme for late-night use, reversible errors, pressure-free language, community marked as public and text enlarged up to 200%. The pages are those in the [site map](Site_Mapa_e_Paginas.md).

## 2. Clean room

The external visual reference (MAT-33) does not enter the site. An analyst studies it with REA and delivers an abstract specification. The site receives only this specification, without code, images, branding or text from the reference.

The decision is D11 (MAT-31), made on 03/11/2026, with a reduced and explicitly disclosed clean room ([Decisions for Daniel](../07_Roadmap/Decisoes_para_Daniel.md)):

- REA runs through the CLI (`rea-agents@6.8.0`);
- the analyst is the leader, with network access only to the reference;
- the reconstructor receives only the filtered specification;
- the verifier (revisor-appmaternidade) only reports;
- the limitation is disclosed: it is the same Windows account, and isolation is through instructions and permissions.

**REA** is the reverse-engineering tool the analyst uses in MAT-33. This note does not give the reference's name or address. The reviewer checks its absence against the MAT-33 specification's prohibited list.

## 3. Components

- Only components from the `bibliotecas-ui-react-tailwind.md` list in the `skill-scouting` skill are admitted.
- Each component is admitted with its exact version and its license read at the source library's commit.
- Provenance is recorded in `web/PROVENANCE.md`, created alongside the first component.

## 4. Common site gates

These apply to every task that changes the site (MAT-27). The roadmap and tasks refer to them by number.

- **G1 Tests:** the slice's unit and component tests pass (command pinned in the foundation), exit 0.
- **G2 Types and lint:** typecheck and lint, exit 0.
- **G3 Accessibility** (`ui-ux-pro-max-local-web`):
  - axe reports no serious or critical violations on the slice's screens;
  - keyboard navigation and visible focus;
  - WCAG 2.2 AA contrast;
  - text at 200% without loss;
  - `prefers-reduced-motion` respected.
- **G4 No AI-generated look in code or on screen:** `omh-ai-slop-cleaner` has no open findings in the slice's diff.
- **G5 Visual quality:** `omh-design-quality-gate` approved on the slice's screens.
- **G6 Award bar:** `omh-award-bar-score` recorded per screen; the page score gate is section 0, V11.
- **G7 Text:** all interface and page text goes through `humanizer` and `marketing-copy-editing`.
- **G8 Components:** only from the `bibliotecas-ui-react-tailwind.md` list (`skill-scouting` skill), with an exact version, license read at the commit used and a record in `PROVENANCE.md`.
- **G9 Clean room:** nothing copied from the visual reference (no code, image, brand or text), checked by searching the diff against the visual specification's prohibited list.
- **G10 Commits:**
  - author Daniel Macedo;
  - each commit contains a real, verifiable change and a clear message;
  - empty, formatting-only or artificially split commits are prohibited;
  - ceiling of 800 per day, a consequence of work and never a target;
  - checked by the policy script over the base..HEAD range.
- **G11 Review:** APPROVED verdict from `revisor-appmaternidade` (another family) on the exact SHA; integration only with `git merge --ff-only` of that SHA.
- **G12 Data:** only fictional test data; no real family data.

Page score gate (per public page, two blind judges, 0 failing gates): section 0, V11. This replaces the number of G6.

The G10 commit policy is in [Commit policy](../00_Inicio/Politica_de_Commits.md).

## Open questions

1. ~~Gate form: each judge at its own median vs the mean floor, and the Fable/astra veto.~~ Resolved by Daniel 25/11 (section 0, V11). Independent gate for Fable-directed, Sonnet-built pages: GPT astra alone; Sonnet and Fable advisory (Daniel 25/11, t_0f9dbce9). Open with Daniel: a second non-Claude family (account/cost).

## History

Text replaced on 25/11/2026 by section 0, kept verbatim for trace; none of it is a current rule.

Frontmatter of 03/11 (old values): `status: under review`, `revisado_em: 2026-11-03`.

Old G6 line (06/11):

```
- **G6 Award bar:** `omh-award-bar-score` recorded per screen, with the minimum score defined in the visual direction (MAT-34).
```

Old paragraph after G12 (24/11, before it was folded into V11):

```
Single current score gate (D54-GATE as amended by ordens-vigentes D4, rev 18/11/2026; this replaces G6's number): it is scored per public page, after that page's cards integrate and again at the publish RC, at 390x844 and 1440x900. Both blind judges, Fable 5.2 and GPT gpt-6-astra, must score at or above their own median on the CAL-AW award anchors (`C:/OrchestrationLab/exports/Juizes_Calibracao_20261118/RESULTADO.md`), with 0 failing gates. The reviewer's approval and a green full check are also required. Procedure: skill `appmaternidade-delivery`, `references/visual-process.md`. History, no longer a gate: G6 8,0 from MAT-44 on and MAT-34's 7,0; Daniel's "at least 8/10" (19/11) is a page-level aspiration, not a threshold.
```

Old open questions (resolved in MAT-34):

```
## Open questions

1. ~~G6 minimum score: comes from MAT-34.~~: resolved in MAT-34, see web/DESIGN.md
2. ~~Palette, typography and late-night dark theme: come from MAT-34, with tokens in `web/DESIGN.md`.~~: resolved in MAT-34, see web/DESIGN.md
```
