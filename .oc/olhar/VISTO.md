# VISTO: Início, claro, 1440x900 and 390x844 (look-only, 11/11/2026)

Session: look only, no product file edited. I did not re-run the capture. I used the conductor's captures.

Images read (20): `.oc/contrato/F1_home.png`; `web/public/cenas/inicio/heroi@2x.webp`, `faixa-cacau@2x.webp`, `tabela@2x.webp`; `.oc/olhar/cortes/inicio_claro_1440_01..07.png`; `.oc/olhar/cortes/inicio_claro_390_01..09.png`. I did not open the full-page PNGs because the strips cover them.

All pixel sizes below are estimates read off the captures (about 1:1). Nothing was measured in the DOM.

## 1. The three composed scenes

### heroi@2x.webp (hero panel, 1440 strip 01 and 390 strip 01)
- **Green key:** not visible on any of the three phones.
- **Repeated screen in the scene:** none. Left phone: numbers + seals + top of "Quem chega no turno". Centre phone: "Desde que você saiu" card + "De madrugada" band. Right phone: FAQ + closing "Sua família inteira".
- **"Protótipo" or debug text:** none.
- **Cut or blurry:**
  - Left phone: the bottom line "Quem chega / no turno" is cut in half by the bottom edge of the screen.
  - Centre phone: at the top, under the header, there is a thin honey strip with a cut fragment of the hands drawing above the "Desde que você saiu" card. It looks like a crop artefact.
  - Centre phone: the bottom of the screen shows a cut-off miniature of the cocoa-band tablet scene (an image inside the image).
  - At 1440 the screen text is small but legible. The left phone is slightly softer than the other two.
  - At 390 the three screens are too small to read. They are not blurry, but nothing on them can be read.
- **App or site:** all three screens show pages of the site at 390, not the app. F1 shows the app "Hoje" screen.

### faixa-cacau@2x.webp (cocoa band, 1440 strips 02–03 and 390 strips 03–04)
- **Green key:** not visible.
- **Repeated screen in the scene:** none. Left tablet: comparison table. Right tablet: closing panel + footer.
- **Across scenes:** the closing panel "Sua família inteira / Começar grátis" also appears on the right phone of the hero.
- **"Protótipo" or debug text:** none.
- **Cut or misplaced (DEFECT):**
  - The right tablet's screen spills past its own left bezel onto the left tablet. In the header you see "A", then the bezel, then "aternidade". The top-left of the hands drawing also shows outside the bezel.
  - The left tablet's third column header is cut: "Caderno e / mensagen…". The last column of checks is half hidden.
  - This shows in the 2x source and in both captures.
- **Seam (DEFECT):** the scene image background is a darker, redder brown than the panel's cocoa (`#2B2320`).
  - At 1440 there is a visible vertical seam at about x=645 where the image starts inside the band.
  - At 390 there is a visible horizontal seam between the text block and the image (390 strip 04, about y=95).
- At 390 the tablet screens are too small to read.

### tabela@2x.webp (next to the comparison table, 1440 strips 03–04 and 390 strip 05)
- **Green key:** not visible.
- **Repeated screen:** no. It is one phone with the three testimonials.
- **"Protótipo" or debug text:** none.
- **Off-centre or cut:**
  - The capture inside the phone is not centred. A wide sand band shows on the left, and on the right the cards run almost to the screen edge (third card "preciso no").
  - The capture looks cropped on the right.
  - The text is sharp at 1440 but unreadable at 390.

## 2. First fold

### 1440x900 (strip 01)
- h1 "A rotina do bebê, / *dividida com carinho.*": present, second line italic.
- Value line: present, 3 lines.
- "Começar grátis": present as a cocoa pill button. "Ver como funciona" is an underlined text link and looks clickable.
- Header: wordmark, 4 links, "Entrar", "Criar conta" (button).
- Numbers row: fully inside the fold (about y 760–843). No half-cut row. The seal row starts just below the fold.

### 390x844 (strip 01)
- h1: present, 3 lines ("A rotina do bebê, / *dividida com* / *carinho.*").
- Value line, "Começar grátis" button and the "Ver como funciona" link (underlined, clickable look): all present.
- Hero scene: shown in full.
- End of the fold: only the numbers' top rule shows at about y=815. No half row of text is cut.

## 3. Empty areas, overlaps, small text, links, scroll

### Primary button height
At both sizes, "Começar grátis" (hero and closing panel) and "Criar conta" read about 44 px tall. DESIGN §4 asks for 56 px for the `primario` site button.

### Empty areas
- **1440 hero:** under the buttons, the left column is empty from about y 600 to 697 beside the panel. The gap between the text column and the scene is about 95 px. Both are mild.
- **1440 FAQ (strip 05):** the left column under "Perguntas / de quem chega agora." is empty for about 170 px next to the accordion. Mild.
- No other empty block next to a panel stood out.

### Floating card "Desde que você saiu"
- 1440: overlaps the panel's bottom edge by about 42 px, which is inside the 24–48 rule.
- 390: overlaps by about 45 px.
- At both sizes the card covers the bottom of the hands drawing (the lower palm and right sleeve disappear under the card's top edge).

### Baba-tapete drawing
- At both sizes it straddles the closing panel's top edge: the top half is on paper, the legs on honey.
- The overlap is about 45 px at 1440 (strip 06) and about 40 px at 390 (strip 07).
- The legs' honey fill merges into the panel.
- It overlaps the panel edge, as asked to check.

### Text under 14 px
- "Relatos ilustrativos" (above the testimonials) looks about 13 px at both sizes, smaller than the role lines under it. To be measured.
- Footer column titles (Produto, Ajuda, Legal), the demo notice, the quote author line and the floating-card names (Juliana, Bruno, Carla) all read about 14 px. Borderline, not clearly below.
- Text inside the scene images is far below 14 px. They are images with alt text.

### Secondary links
"Ver como funciona" is underlined. The footer links are plain text on honey with no underline, but they sit in clearly labelled columns.

### Horizontal scroll
No sign in the captures: nothing sticks out past the right margin at 390 or 1440. Not measured (`scrollWidth`).

### Other at 390
In the footer, the Ajuda column ("Regras da / comunidade") wraps, so its rows no longer line up with the Produto rows.

## 4. Differences from F1_home.png

- **Screens:** F1's phones show the app "Hoje" screen (Soneca 38 min, Última mamada 02:40, tab bar). The built hero phones show site pages at 390 (numbers and seals, the "Desde que você saiu" + madrugada band, FAQ + closing). None shows an app screen.
- **Panel size:** the F1 hero panel is much larger, about 55% of the width, close to the h1 and taller than the text column. The built panel is about 553×553 (about 38% of the width), with more paper between text and panel. The phones are smaller inside more honey.
- **Light:** F1 has diagonal window light on the honey. The built hero scene has a flat honey background.
- **Header:** the built header adds "Entrar". F1 has no "Entrar".
- **Value line:** the copy differs. F1: "Mamadas, sonecas e fraldas em dois toques. Quem chega no turno já sabe o que houve." Built: "Registre mamada, sono e fralda em dois toques. Na troca de turno, quem chega já vê o que aconteceu."
- **Buttons:** F1's "Começar grátis" is larger (about 56+ px tall at comp scale). Built is about 44 px.
- **Numbers:** F1 sets numbers and labels in one sans line. Built uses large Literata digits with Outfit labels, as DESIGN §4 asks. This is not a defect.
- **h1:** the built h1 looks somewhat smaller relative to the column than F1's (about 72 px line step at 1440 against the 84/88 spec). Not measured.
