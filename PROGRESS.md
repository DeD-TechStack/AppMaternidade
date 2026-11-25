# PROGRESS: Início reference composition (fable/home-composicao)

Stopped 25/11/2026 for the gateway restart, about 25 minutes into the work. Base b20c4a98.
Nothing of the page itself is written yet: the work so far is reading, the design decisions below and the image pipeline.

## Done

- `cd web && npm.cmd ci` ran in this worktree (own node_modules, 0 vulnerabilities).
- Read once: ORDEM.md, VISUAL_GAP.md, REA_ESTADO.md, CARD_C1 colour map, Daniel's standing visual rules, `conteudo/inicio.ts`, `paginas/Inicio.tsx`, `inicio-casa/midia.ts`, tokens.css, tema.css.
- Skills opened: frontend-design, claude-design, make-interfaces-feel-better, modern-web-guidance, omh-visual-qa.
- modern-web-guidance: searched "scroll driven animation", retrieved guides `scrollytelling` and `scroll-entry-exit-effects` (saved in `.oc/composicao/trabalho/mwg.txt`).
- Looked at the current site sheet (`SHEET_home_1440.png`) and at a contact sheet of every existing plate (`.oc/composicao/trabalho/ativos.png`).
- Wrote `web/scripts/composicao/exportar_recortes.py` (Pillow only; this machine has no numpy).
  - It exports each plate as a cut-out: the flat wall and floor become transparent, so the page CSS draws them with tokens and one composition serves both palettes with no seam.
  - It adds paper grain inside the drawn shapes only.
  - It recolours palette B by the CARD_C1 colour map (shirts: Juliana barro, Ícaro petroleo; skin and hair untouched).
- Ran it for `m05` and `m06` only (29 s). Output is in `web/public/composicao/{a,b}/m05.webp` and `m06.webp`, plus `medidas.json`.
  - **These four files have not been looked at yet.** The recolour and the grain are unverified.

## Remaining (nothing below is started)

1. Look at the m05 and m06 cut-outs in A and B at 100 %. Check the grain strength, the shirt colours, the edges and that the hair did not turn transparent. Fix the script if needed.
2. Run the script for the rest: `m05m`, `m04`, `rua`, `porta`, `historico`, `hoje-n`, `notas`, `familia`. Read `medidas.json` for the floor-line and seam fractions.
3. Palette switch:
   - `html[data-paleta="hora-azul"]` block in `styles/tokens.css` overriding the `--color-*` values (papel→cal F5F0E6, areia→ladrilho DDDAE4, cacau/noite→anil 211E40, noite-cartao→anil-2 2F2B58, texto-2→sereno 5B5884, noite-2→nevoa C3C1DD, mel→lume F5BA4D, mel-claro→FECA65, oliva→petroleo 2D6268, oliva-tinta→22494E).
   - `main.tsx` reads `?paleta=hora-azul` (keep it in sessionStorage).
   - A small store or hook so the page picks `/composicao/a/` or `/composicao/b/`.
4. Write the new `paginas/Inicio.tsx` and one new stylesheet (`componentes/inicio-composicao/`). Strings stay in `conteudo/inicio.ts`; add only the hour markers 16:00, 17:30 and 20:30, which are substrings of existing captions.
5. Build, serve on 4795, capture 1440×900 and 390×844 at DPR 2 for both palettes, including frames during scroll. Look and iterate.
6. `COMPOSICAO_README.md`, `.oc/composicao/GALERIA.html`, final commits, `web/dist` built, no server running.

## Decisions taken (the composition)

Thread: **the light, by the hour**. Everything stands on one floor line: people, lamp, phone and headline. Night always enters from the right (where Ícaro arrives); day enters from the left (the window side).

| # | Scene | Composition |
|---|---|---|
| 1 | 16:00, hero, day room | h1 in two lines, lede and CTAs on the day wall at left. M05 large, bleeding off the right and bottom edges (about 1040 px wide at 1440, against 900 today). Its floor continues edge to edge. Caption "16:00, mamada, anotada por Ju" on the floor in the hour voice (Literata 800 tabular hour, Literata 600 name, no underline). |
| 2 | 17:30, "Agora é comigo." | M06 on the same floor line. The lamp light comes on with the scroll. The Histórico capture large (about 380 to 400 px wide) in a CSS bezel. |
| 3 | 20:30, "Dormiu às 20:30." | Same night wall, no seam with scene 2. Headline standing on the floor line, the Hoje madrugada capture large. **Slot awaits art: A03 crib.** |
| 4 | "E quando sou só eu?" | Day wipes in from the left. M04 large and full-bleed at left; the Família capture. |
| 5 | "Ninguém dá nota para o seu dia." | The M04 mat becomes this band's floor (kept from today, it is the best seam on the page). Four facts and the Notas capture large. |
| 6 | Perguntas | Night wipes in from the right. Four questions open, the door plate. **Slot awaits art: A06 full-height door.** |
| 7 | Fecho | A05 street full-bleed on the footer line; the windows light with the scroll. h2 and CTA. |

- **Scenes 1 to 3 at 1440**: one pinned horizontal strip. Native vertical scroll drives a `translateX` through a CSS view timeline, so the camera walks from the day room into the night room.
  - Pinned only at `(min-width: 69em)` and landscape, and only inside `@supports ((animation-timeline: view()) and (animation-range: entry))` and `prefers-reduced-motion: no-preference`.
  - Otherwise, and at 390, the three scenes stack and the night wipes in from the right.
  - No focusable element in the panned panels 2 and 3. So the "Explorar a tela" toggle (S1) is dropped in this composition; list it in the README.
- **Phone frames in CSS** (bezel in a token colour) instead of the PNG frames: sharp at any size, and they follow the palette.
- **Palette A/B**: one composition, token layer swapped by `data-paleta` on `<html>`. Art comes from `/composicao/a|b/`.
- **Type**: import `@fontsource-variable/literata/opsz.css` (the file exists in node_modules) for the display cut.
- **REA techniques to cite in the README** (observed technique, original use):
  - Good Inside: real UI shown large.
  - Sweet Tape and Pato Jack: one material on every drawn layer (the grain).
  - Sweet Tape: one meaningful gesture (the wall that slides with the hour).
  - Mosaic and Les Intranquilles: a product object beside the point.
  - Extrafazant and Later: differentiated bands, contrasting close.
  - Maxima: one coherent drawn world.
- **Known limit**: the M05 master is 1672 px wide. At about 1040 CSS px and DPR 2 it is below 2×. List it in the README as "awaits a better master".

## Files touched

- `web/scripts/composicao/exportar_recortes.py` (new)
- `web/public/composicao/a/{m05,m06}.webp`, `web/public/composicao/b/{m05,m06}.webp`, `web/public/composicao/medidas.json` (new, generated)
- `PROGRESS.md` (this file)
- Not committed: `.oc/composicao/trabalho/` (contact sheet, probes, mwg.txt)

## Captures so far

None of the new composition. Only `.oc/composicao/trabalho/ativos.png`, the contact sheet of the existing plates.

## Tests

No source file of the site has changed, so no test is broken yet. The rewrite of `Inicio.tsx` will break `paginas/inicio.test.tsx`, `paginas/inicioFaixas.test.tsx` and probably `teste/inicioCapturas.test.ts`.

## Exact next step

From `web/`: open `public/composicao/a/m05.webp` and `public/composicao/b/m05.webp` over a wall colour and look at them. Then run `python scripts/composicao/exportar_recortes.py m05m m04 rua porta historico hoje-n notas familia`. Then step 3 above.
