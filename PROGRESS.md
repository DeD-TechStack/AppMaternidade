# PROGRESS: Início reference composition (fable/home-composicao)

State on 25/11/2026, third run (the first two were cut by a gateway restart and by the Claude limit). Base b20c4a98.
**The composition is built, captured in both palettes and documented.** What is left is polish and the two art slots.

## Delivered

- Page: `web/src/paginas/Inicio.tsx` and `web/src/componentes/inicio-composicao/composicao.css` (seven scenes, one floor line).
- Palette switch: `html[data-paleta="hora-azul"]` in `web/src/styles/tokens.css`, read from `?paleta=` in `web/src/main.tsx`.
- Copy: `web/src/conteudo/inicio.ts` gained `INI_HORAS` and `INI_REF` only.
- Art: `web/public/composicao/{a,b}/` (cut-outs and recoloured captures) from `web/scripts/composicao/exportar_recortes.py`.
- `COMPOSICAO_README.md` (pt-BR, one page: what changed, sequence, REA techniques, motion, slots, palette, broken tests).
- `.oc/composicao/GALERIA.html` and `.oc/composicao/capturas/` (41 PNGs, DPR 2; `.oc/` is git-excluded, so these are on disk only).
- `web/dist` built from the last commit.

## Commits of this run

- `fc9e37ee` scenes 1 to 3 adjusted; scene 2 stacks on a phone.
- `ace9db07` stacked scene 2 and the lone-carer band tuned.
- The commit that carries this file and the README.

## What this run changed in the page

- The hour rail no longer covers the phone (the phone is shorter in scenes 2 and 3).
- M05 ends at the panel edge, so no sliver of scene 1 shows in scene 2 at rest.
- The Histórico is cropped at its last rows (16:00 by Juliana, 17:30 by Ícaro), which is what the alt text says; with motion it rolls there from the top.
- At 390, scene 2 is phone first and then Ícaro under the lamp (before, the phone covered him).
- `display: flow-root` on `.co-p3` and `.co-dentro`: a negative margin was collapsing out and the phones painted over the next band.
- The street shows whole at 1440 (it was half off screen).

## Checked

- `npm.cmd run build` green; `tsc -b --noEmit` exit 0; `eslint` exit 0 on `Inicio.tsx`, `main.tsx`, `conteudo/inicio.ts`.
- `scrollWidth = clientWidth` at 320, 390, 720 and 1440.
- Every capture in the gallery was looked at, palettes A and B.

## Not checked, or failing

- `stylelint`: 70 `harmonia/valores-soltos` errors in `composicao.css`.
- Full suite run once in this state (`vitest run`, 566 s): 8 files fail, 86 tests of 5274. `src/paginas/inicio.test.tsx` (55), `src/paginas/inicioFaixas.test.tsx` (13), `src/movimento/troca/vez.test.tsx` (12), `src/teste/estilo.test.ts` (2), `src/teste/rotasPublicas.test.tsx` (1), `src/teste/harmonia.test.ts` (1), `src/rotas.test.tsx` (1), `src/exportacoes.test.ts` (1). The suite was not run on the base, and the messages of the last five were not read, so they are not attributed.
- Not checked: contrast by tool, screen reader, focus walked by hand, text-only zoom at 200 %, Safari, Firefox, a real device.
- `capturas/a-720-zoom200-inteira.png` is a tiled capture artefact (page taller than the headless texture limit at DPR 2). It is not in the gallery.

## Open

- **Awaits art:** A03 crib (scene 3) and A06 full-height door (scene 6). Both show as dashed, labelled slots.
- **Awaits a better master:** the street (A05/M11, soft at 1:1 per the audit) and the M06 light layer (`m06-luz-792w.png`, ratio 0.88 at 448 CSS px).
- The palette B product screens are the real captures recoloured by the script, not captures of a product in palette B.
- The "Explorar a tela" toggle is dropped; the Família screen has `alt=""` (no deck string for it).
- Scene 3 at 1440 has a wide empty wall and an empty floor until the crib arrives.
- "16:00" appears three times in the first screen (wall, rail, caption). Consider dropping the rail label or the wall hour.

## Serve

From `web/`: `node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4795 --strictPort`. Palette B: `?paleta=hora-azul`; back: `?paleta=casa`.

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
- **As built, where it differs from the table above**: M05 is 903 px wide at 1440 and ends at the panel edge (it stays inside its master, ratio 0.93, so it is not on the "better master" list); the phones are about 300 px wide in scenes 2 and 3; the street is right-aligned at its master size, not full-bleed, and a dark ground line carries it edge to edge.

## Capture tooling (not committed, in `.oc/composicao/trabalho/`)

`capturar.mjs <casos.json> <outDir>`: headless Chrome through CDP at DPR 2, walks the page to load lazy images, scrolls to a pixel, a selector or a fraction of the pinned strip. `final.json` is the case list of the gallery.

## Exact next step

Nothing is half-done. If the work goes on: drop in A03 and A06 when the art exists (the slots are `.co-p3-vaga` and `.co-porta-vaga`), then decide the three "16:00" of the first screen.
