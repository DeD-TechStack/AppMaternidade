# PROVENANCE of the composed scene (11/11/2026)

| file | source | model | date | prompt id |
|---|---|---|---|---|
| trio-mel@1x.webp, trio-mel@2x.webp | `brutos/S1_trio_mel.png` (sha256 1fb08107bd0b7ec6368f528325cd98a0efaf4db582c0859bbcc0587ca3d91d53), green-key scene composited by `DIRECOES_20261111/ferramentas/compor.py` with three real captures of this site at 390x844, scale 2 (`/sistema` top, `/sistema` scrolled 1500 px, `/` scrolled 600 px) | Codex image_gen (ChatGPT plan) for the scene; the screens are our own captures | 2026-11-11 | S1_trio_mel |

Output sha256: `trio-mel@1x.webp` 6c9e6bf00d5f21c19ae67536e8ff8bbc6070f60fcf1bbd70b97e251590fb70d5, `trio-mel@2x.webp` bb468c06352a8f3acd55b772cce0e085df61b155f69fc70baf01b9fede916385. `compor.py` reported `verde_restante: 0`. The captures are stand-ins until MAT-49b/49c; the scene is recomposed by the card that owns the real screens.

## C1 hora azul (c1-hora-azul-v1)

Recoloured by web/scripts/ativos/recolorir.py (c1-hora-azul-v1), one row per changed file; the older rows of the same name above describe the file before C1.

| file | sha256 | bytes | WxH | source | script (name + sha256) | operation | date |
|---|---|---|---|---|---|---|---|
| trio-mel@1x.webp | 06ec134e6e94c4c1cd58b8307ca399a48202647ff34a1c630efb619374e812cb | 23064 | 768x512 | served file trio-mel@1x.webp sha256:6c9e6bf00d5f21c19ae67536e8ff8bbc6070f60fcf1bbd70b97e251590fb70d5 (23856 B), recoloured from the served file (no lossless master in this card) | web/scripts/ativos/recolorir.py sha256 09d7442d1ef34dded10f2f40c0a550256d0d4444e680e7aca92ab6edc7f8fae3 | c1-hora-azul-v1 colour map (ground tokens papel F8F6EB->F5F0E6, areia EADDC5->DDDAE4, cacau 2B2320->211E40, noite-cartao 3A302B->2F2B58, texto-2 6E6560->5B5884, noite-2 B9C09F->C3C1DD; olive->petroleo 2D6268); 19500 ground px (5.0%), 1522 edge px re-mixed, 50584 olive px; encoder WebP lossy q86; 1:1 scale, same WxH as before; calibration {"passes": 1, "escolhido": 0, "max_dev": 1, "qualidade": 86, "sem_perda": false} | 2026-11-25 |
| trio-mel@2x.webp | 7eb9a0d3490b5bcaed41672118e49cf9a0a2c7b1edafbde4e3b9ab9e1c1720eb | 86586 | 1536x1024 | served file trio-mel@2x.webp sha256:bb468c06352a8f3acd55b772cce0e085df61b155f69fc70baf01b9fede916385 (76014 B), recoloured from the served file (no lossless master in this card) | web/scripts/ativos/recolorir.py sha256 09d7442d1ef34dded10f2f40c0a550256d0d4444e680e7aca92ab6edc7f8fae3 | c1-hora-azul-v1 colour map (ground tokens papel F8F6EB->F5F0E6, areia EADDC5->DDDAE4, cacau 2B2320->211E40, noite-cartao 3A302B->2F2B58, texto-2 6E6560->5B5884, noite-2 B9C09F->C3C1DD; olive->petroleo 2D6268); 133758 ground px (8.5%), 7156 edge px re-mixed, 204535 olive px; encoder WebP lossy q92; 1:1 scale, same WxH as before; calibration {"passes": 1, "escolhido": 0, "max_dev": 1, "qualidade": 92, "sem_perda": false} | 2026-11-25 |
