# AppMaternidade site design system, final (v1, 11/11/2026)

Approved direction: **F1 "Campo de mel"** plus, from F2, the comparison table, the seal marquee and the testimonials, and, from F3, the night mode ("Madrugada") of the app screens. Daniel picked it in `DIRECOES_20261111/GALERIA2.html` on 11/11/2026 at 09:03 (record: `DIRECOES_20261111/GOSTO_DANIEL.md`). Author: lider-appmaternidade. The author of this file never judges the result.

Approved compositions (ours, may be shown to OpenCode): `rodada2/comps/F1_home.png`, `F1_hoje.png`, `F1_publica.png`; `F2_publica.png` (table, testimonials only); `F3_hoje.png` (night mode only). The screens drawn inside devices in those images are invented: the site uses real captures of our own screens.

Daniel's standing decisions (11/11): raster images, shadows and gradients are allowed **only through the tokens below**; generated images may go on the published site, curated, with `web/PROVENANCE.md`; no real person's face; nothing from the reference sites (assets, text, code). No PWA.

## 1. Palette (roles; Tailwind theme names in brackets)

| Role | Hex | Use |
|---|---|---|
| paper [`papel`] | `#F8F6EB` | page background |
| honey [`mel`] | `#F2C14E` | saturated media field panels, circle behind scenes, highlighted app card |
| honey light [`mel-claro`] | `#F7D684` | only inside the `luz-estudio` gradient |
| olive [`oliva`] | `#697255` | pedestals in scenes, secondary field, seals, comparison table background |
| olive ink [`oliva-tinta`] | `#4F5740` | olive as text or link on paper |
| cocoa [`cacau`] | `#2B2320` | ink, primary button, dark band, footer text |
| sand [`areia`] | `#EADDC5` | rest field between panels, testimonial section |
| muted [`texto-2`] | `#6E6560` | secondary text on paper |
| white | `#FFFFFF` | app cards |
| night [`noite`] | `#2B2320` (= cocoa) | Madrugada background |
| night card [`noite-cartao`] | `#3A302B` | cards in Madrugada |
| night muted [`noite-2`] | `#B9C09F` | secondary text in Madrugada |

Measured contrast (WCAG 2.x): cocoa/paper 14.20; paper on cocoa 14.20; cocoa/honey 9.17; muted/paper 5.25; olive ink/paper 6.99; white on olive 5.07; paper on olive 4.68; cocoa/sand 11.47; honey on cocoa 9.17; paper on night card 11.83; night muted on cocoa 8.14. Every text pair is AA. Rule: one accent family (honey); olive is a material and a secondary field, never a second accent for buttons on paper.

## 2. Type (2 open families, @fontsource, exact version pinned)

- **Literata** (OFL; `@fontsource-variable/literata`): headings, big numbers, quotes. Weight 600 for headings. Headline emphasis = a whole second line in italic (`font-style: italic`), never a single italic or coloured word.
  Scale 1440: h1 84/88, h2 56/62, h3 36/42, h4 24/30. Scale 390: h1 42/46, h2 32/38, h3 24/30, h4 20/26.
- **Outfit** (OFL; `@fontsource-variable/outfit`): body and UI. Site body 18/27, app body 17/25, small 15/22, label 14/20 (sentence case, never all caps). Tabular numerals (`font-variant-numeric: tabular-nums`) on times and timers.
- Remove Fraunces, Instrument Sans, Instrument Serif and Zilla Slab from the site and from `package.json`.

## 3. Space, grid, shape, depth

- Spacing base 8: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Grid 1440: 12 columns, margin 64, gutter 24, content max 1312. 390: margin 20, gutter 16.
- **Field panel** (`PainelCampo`): full content width minus 32 px each side at 1440 (12 px at 390), radius 24, background honey (or olive / sand / cocoa variants), inner padding 64 (1440) / 24 (390).
- Radius: panel 24, card 20, button and seal 999 (pill), input 14.
- Shadow tokens (only these two): `--sombra-flutuante: 0 2px 4px rgb(43 35 32 / .08), 0 18px 40px rgb(43 35 32 / .16)` for floating UI cards over a panel; `--sombra-cartao: 0 1px 2px rgb(43 35 32 / .06), 0 8px 24px rgb(43 35 32 / .06)` for app cards. Studio shadows live baked inside the scene images.
- Gradient tokens (only these two): `--luz-estudio: radial-gradient(120% 90% at 15% 10%, #F7D684 0%, #F2C14E 60%)` on honey panels that hold a scene; `--brilho-mel: radial-gradient(closest-side, rgb(242 193 78 / .22), transparent)` behind devices on cocoa.
- Blur: none. Any other shadow, gradient or blur outside these tokens fails the style test.

## 4. Components (one spec each; states include hover, focus-visible 2 px ring with ≥ 3:1 contrast, disabled)

- **Botao**: variants `primario` (cocoa pill, paper text, 56 h site / 48 h app), `mel` (honey pill, cocoa text, used on cocoa), `contorno` (1.5 px cocoa outline pill), `texto` (underlined on hover). Hover of `primario`: inverts to paper with cocoa outline, instant. No double outline anywhere.
- **Cabecalho**: sticky, paper, wordmark "AppMaternidade" in Literata 600 24 px, links Como funciona, Cuidado compartilhado, Desenvolvimento, Comunidade, link Entrar, `primario` "Criar conta". 390: wordmark + menu button opening a full-height panel.
- **Rodape**: honey field panel with the wordmark in Literata at display size (max 160 px at 1440), link columns (Produto, Ajuda, Legal), demo notice in one honest line.
- **PainelCampo**: section 3.
- **CenaEstudio**: `<picture>` AVIF+WebP at 1× and 2×, explicit width/height, `alt` describing our screen; sits inside a honey `PainelCampo` with `--luz-estudio`.
- **CartaoFlutuante**: real HTML card (white, radius 20, `--sombra-flutuante`), fixed rotation from {-4, -2, 2, 4} deg, overlapping a panel edge by 24–48 px.
- **Numeros**: 3 figures in Literata 64/1440 (40/390) with Outfit label, separated by 1 px cocoa/20 % vertical rules (stacked with horizontal rules at 390). Content: 7 tipos de registro · 2 toques · 0 metas ou comparações (shown as three items, not a dotted string).
- **Ilustracao**: black line drawing (from `web/public/ilustracoes/`), on paper or honey only, never on cocoa.
- **Citacao**: Literata italic 48/56 (1440), 30/36 (390), cocoa, with author line in Outfit.
- **FaixaCacau**: cocoa band, paper text, used for numbers or a tablet scene with `--brilho-mel`.
- **FaixaSelos** (from F2): marquee of pill seals (olive background, paper text, lucide icon): Sem metas, Sem comparações, Dados só da família, Funciona de madrugada, Avó, pai e babá juntos. 60 s per loop, pauses on hover and focus, static row with `prefers-reduced-motion`. Magic UI `Marquee` (approved list) or a CSS animation.
- **TabelaComparacao** (from F2): real `<table>` in an olive panel, paper text, columns "O que você precisa", "AppMaternidade", "Caderno e mensagens"; check and dash icons with text alternatives.
- **Depoimento** (from F2): sand section, white cards radius 20, quote in Literata italic 22, name + role in Outfit. Copy is marked "Relatos ilustrativos" in one line above the group until real ones exist.
- **Acordeao**: FAQ rows with 1 px rules, Radix/shadcn Accordion.
- **App screens**: `CartaoSessao` (honey card, Literata timer, cocoa pill "Encerrar"), list "Desde que você saiu" with round avatars, `BarraRegistrar` fixed bottom bar with 4 large buttons (Sono, Mamada, Fralda, Mais), each ≥ 56 px tall.
- **Madrugada** (from F3): toggle with a moon in the app header; switches `data-tema="madrugada"`: background night, cards night card, accent honey, big round honey button "Iniciar mamada" in the lower half at 390.

## 5. Motion (motion 12.43.0, `motion/react`; everything off with `prefers-reduced-motion: reduce`)

| Where | Motion | Reduced |
|---|---|---|
| First load | column curtain: 6 columns at 1440 / 4 at 390, cocoa layer then honey layer, each `y 0 → -100%`, 0.5 s, ease `[0.16,1,0.3,1]`, stagger 0.09 s, honey +0.12 s. No splash screen | page shows directly |
| Hero | scene scales 0.94 → 1 and fades in, 0.8 s, after the curtain | static |
| Numbers, headings of sections | lines rise 48 px and fade, 1.25 s ease `[0.165,0.84,0.44,1]`, stagger 0.25 s, on entering view | opacity only, 150 ms |
| Field panels with media | media scales 0.9 → 1 tied to the first 360 px of scroll, spring (stiffness 120, damping 30); floating card arrives 120 ms later | static |
| Cocoa band, footer | revealed from below: content `y -50% → 0` (band) and `-30% → 0` (footer) tied to scroll | static |
| Hover | primary button inverts instantly; media card shows a cocoa layer with summary in 0.1 s, also on `:focus-visible` | same, no movement |
| Seals | marquee 60 s | static row |

The existing `web/src/movimento/` components (Cortina, RevelaNaRolagem, LinhasEscalonadas, RevelacaoPorBaixo, CamadaHover) already implement these recipes: reuse them.

## 6. Images and assets

Source folder (leader-curated, generated with Codex `image_gen` on Daniel's ChatGPT plan; prompts, dates and sha256 in `FINAL/ativos/PROVENANCE.md`): `C:/OrchestrationLab/projetos/_staging/appmaternidade/DIRECOES_20261111/FINAL/ativos/`.

- `S1_trio_mel` three phones on olive pedestals over honey (Início hero).
- `S2_unico_mel` one phone on an olive pedestal over honey (Entrar / Criar conta side panel, Cuidado compartilhado).
- `S3_tablets_cacau` two floating tablets over cocoa with a honey circle (Desenvolvimento, cocoa band of Início).
- `S4_celular_linho` phone on sand linen (comparison table section).
- `I_traco_1..6` black line drawings (grandmother with stroller, father holding baby, tummy time, two hands passing a phone, nanny playing on the floor, mother rocking at night).

Device screens in S1–S4 are pure green keys. **Compositing** (real screen into the key) is done offline by `DIRECOES_20261111/ferramentas/compor.py` (Pillow; it finds the green quad and warps a 2× capture of our own screen into it, keeping the baked light). The card that owns a scene runs it on captures of our real screens taken at 2× from its own worktree, and commits only the composed AVIF/WebP outputs plus a `web/PROVENANCE.md` line. Never ship a scene with the green key visible, and never draw a device with CSS faces, `perspective` or `rotateX`.

## 7. Do / do not

Do: one honey panel per fold with something real inside (scene or real UI); paper breathing room between panels; the primary CTA always a button; whole second line in italic for emphasis.

Do not: cream + serif without a saturated panel in the same fold; more than 2 font families; all-caps labels; "A · B · C" strings; arrows appended to button text; numbered markers unless the content is a real sequence; pastel panels without a role; "Protótipo" or "dados de exemplo" inside any showcase image or capture; SVG illustrations drawn by the agent; CSS 3D devices.

## 8. Deterministic gates (the style test must check these)

- At most 2 `font-family` values in built CSS (plus `monospace` fallback forbidden in UI).
- Every colour in `web/src/**` comes from the tokens (no loose hex outside `styles/tokens.css`).
- `box-shadow`, gradients and `filter` only through the token variables above.
- No `perspective`, `rotateX`, `rotateY` or `preserve-3d` in site code.
- No horizontal scroll at 390, 768, 1024, 1440 and at 200% zoom; AA contrast; visible focus; targets ≥ 44 px (≥ 56 px in BarraRegistrar); `prefers-reduced-motion` honoured.
