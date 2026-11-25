# Provenance: web/public/cenas/nao-encontrada/

Plates are read-only sources under DIRECAO_FABLE (sha256 asserted by the script), snapped whole, cropped, downscaled with LANCZOS, never upscaled, no retouching, no generated pixels.

Columns: file | source + sha256 | script + sha256 | crop | scale | encoder/quality | output sha256 | bytes | size

m11-janela-340w.webp | DIRECAO_FABLE/6_scenes1/M11_street_v3.png sha256:f1d73820c10eb3ee264321c8e6538887e57af61ba8a330eaac5241eb4653f492 | .oc/ativos/preparar_placas.py sha256:cd37214997b29d2d0d9331a49c32d5986e0bc1d73f75592ef88d849987d21b6e; snap whole plate to prep.py table (M11 four-region snap, walls #3A302B), crop, downscale | crop 1130,520,1672,941 (542x421) | LANCZOS to 340x264 from 542x421 | WebP q82 method 6, Pillow 12.3.0 | sha256:fb8c29963ee417670c75af040b048de16c2a48f07974780019f3cfaeba390cf7 | 1316 B | 340x264 | alt: Uma rua vazia à noite. Ao longe, uma janela acesa.
m11-janela-361w.webp | DIRECAO_FABLE/6_scenes1/M11_street_v3.png sha256:f1d73820c10eb3ee264321c8e6538887e57af61ba8a330eaac5241eb4653f492 | .oc/ativos/preparar_placas.py sha256:cd37214997b29d2d0d9331a49c32d5986e0bc1d73f75592ef88d849987d21b6e; snap whole plate to prep.py table (M11 four-region snap, walls #3A302B), crop, downscale | crop 1130,520,1672,941 (542x421) | LANCZOS to 361x280 from 542x421 | WebP q82 method 6, Pillow 12.3.0 | sha256:f68049ef3b4831465e8feed5f5ca9c4602118372ece29d65c7335e51015a03f0 | 1270 B | 361x280 | alt: Uma rua vazia à noite. Ao longe, uma janela acesa.
m11-janela-542w.webp | DIRECAO_FABLE/6_scenes1/M11_street_v3.png sha256:f1d73820c10eb3ee264321c8e6538887e57af61ba8a330eaac5241eb4653f492 | .oc/ativos/preparar_placas.py sha256:cd37214997b29d2d0d9331a49c32d5986e0bc1d73f75592ef88d849987d21b6e; snap whole plate to prep.py table (M11 four-region snap, walls #3A302B), crop, downscale | crop 1130,520,1672,941 (542x421) | none (1:1) to 542x421 from 542x421 | WebP q82 method 6, Pillow 12.3.0 | sha256:f7efadc2db1c10fe1a96d346d50640b169bfb9dc30507d80c43816ab95d1d5a4 | 1984 B | 542x421 | alt: Uma rua vazia à noite. Ao longe, uma janela acesa.

## C1 hora azul (c1-hora-azul-v1)

Recoloured by web/scripts/ativos/recolorir.py (c1-hora-azul-v1), one row per changed file; the older rows of the same name above describe the file before C1.

| file | sha256 | bytes | WxH | source | script (name + sha256) | operation | date |
|---|---|---|---|---|---|---|---|
| m11-janela-542w.webp | bdc36c3ec6bb8684ddcef5a2659ec28dc4d1b5a4f3651f9f855009a9f2ad74b1 | 2628 | 542x421 | served file m11-janela-542w.webp sha256:f7efadc2db1c10fe1a96d346d50640b169bfb9dc30507d80c43816ab95d1d5a4 (1984 B), recoloured from the served file (no lossless master in this card) | web/scripts/ativos/recolorir.py sha256 09d7442d1ef34dded10f2f40c0a550256d0d4444e680e7aca92ab6edc7f8fae3 | c1-hora-azul-v1 colour map (ground tokens papel F8F6EB->F5F0E6, areia EADDC5->DDDAE4, cacau 2B2320->211E40, noite-cartao 3A302B->2F2B58, texto-2 6E6560->5B5884, noite-2 B9C09F->C3C1DD; olive->petroleo 2D6268); 194996 ground px (85.5%), 2119 edge px re-mixed, 1 olive px; encoder WebP lossy q82; 1:1 scale, same WxH as before; calibration {"passes": 1, "escolhido": 0, "max_dev": 1, "qualidade": 82, "sem_perda": false} | 2026-11-25 |
