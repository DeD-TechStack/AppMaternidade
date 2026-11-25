# Provenance: phone frames (molduras)

## IMG-RES vector-geometry exports (2026-11-19)

The original FREEZE frame geometry (`DIRECAO_FABLE/5_freeze/studies/_work/prep.py`, `frame`) is rasterized again, not enlarged from a PNG: outer 678x1423 radius 75, inset 19, screen 640x1385 radius 56. The alpha mask is drawn at 8x original coordinates then BOX-downsampled to 1356x2846; same flat body colors and hole. The original small tiers stay byte-identical. New-tier byte cap: 26,000 B.

| file | SHA256 | bytes | dimensions |
|---|---|---|---|
| moldura-dia-1356w.png | 8be1c06865829b93238b672c36c83f4f2504d70bd86dcec1d44bb2ca1a6a1068 | 24905 | 1356x2846 |
| moldura-noite-1356w.png | 532948ad8213b60975e0302e10c9bd91ad3283f823764c0292d86239e6e036ca | 24820 | 1356x2846 |

Phone frames drawn by `gerar_ativos.py` (`desenhar_moldura`): outer rounded rectangle minus the screen hole, 4x supersampled alpha mask downsampled with BOX, flat body colour, no shadow or gloss.

| file | sha256 | bytes | WxH | source | script (name + sha256) | operation | date |
|---|---|---|---|---|---|---|---|
| moldura-dia.png | 8a8ba75a6e73a9f6c4d5c6c66da9c431043d10163055836cc278eb0b33f2cacc | 8332 | 678x1423 | none (drawn by gerar_ativos.py desenhar_moldura) | gerar_ativos.py sha256 8485a4e01cd8f989db7340d77d502f4da907c993941f3b3b68ca94eb8b5ae7d6 | PNG optimize RGBA 8-bit | 2026-11-18 |
| moldura-noite.png | 5b874012642666da1ae78c950b0d57d767d8b5aab500ce53ab5888dd0432d94f | 8298 | 678x1423 | none (drawn by gerar_ativos.py desenhar_moldura) | gerar_ativos.py sha256 8485a4e01cd8f989db7340d77d502f4da907c993941f3b3b68ca94eb8b5ae7d6 | PNG optimize RGBA 8-bit | 2026-11-18 |

## C1 hora azul (c1-hora-azul-v1)

Recoloured by web/scripts/ativos/recolorir.py (c1-hora-azul-v1), one row per changed file; the older rows of the same name above describe the file before C1.

| file | sha256 | bytes | WxH | source | script (name + sha256) | operation | date |
|---|---|---|---|---|---|---|---|
| moldura-dia-1356w.png | edd6101e726c844c1135be99b61cb3d1a33208a8f0d2c980f8354f0efecc6f50 | 25814 | 1356x2846 | served file moldura-dia-1356w.png sha256:8be1c06865829b93238b672c36c83f4f2504d70bd86dcec1d44bb2ca1a6a1068 (24905 B), recoloured from the served file (no lossless master in this card) | web/scripts/ativos/recolorir.py sha256 09d7442d1ef34dded10f2f40c0a550256d0d4444e680e7aca92ab6edc7f8fae3 | c1-hora-azul-v1 colour map (ground tokens papel F8F6EB->F5F0E6, areia EADDC5->DDDAE4, cacau 2B2320->211E40, noite-cartao 3A302B->2F2B58, texto-2 6E6560->5B5884, noite-2 B9C09F->C3C1DD; olive->petroleo 2D6268); 305740 ground px (7.9%), 0 edge px re-mixed, 0 olive px; encoder PNG; 1:1 scale, same WxH as before; calibration {"passes": 1, "max_dev": null, "qualidade": null, "sem_perda": true} | 2026-11-25 |
| moldura-dia.png | 5475b252e18675052c9a0e6da77043714a6958463f11babc637c7670f25603a5 | 8698 | 678x1423 | served file moldura-dia.png sha256:8a8ba75a6e73a9f6c4d5c6c66da9c431043d10163055836cc278eb0b33f2cacc (8332 B), recoloured from the served file (no lossless master in this card) | web/scripts/ativos/recolorir.py sha256 09d7442d1ef34dded10f2f40c0a550256d0d4444e680e7aca92ab6edc7f8fae3 | c1-hora-azul-v1 colour map (ground tokens papel F8F6EB->F5F0E6, areia EADDC5->DDDAE4, cacau 2B2320->211E40, noite-cartao 3A302B->2F2B58, texto-2 6E6560->5B5884, noite-2 B9C09F->C3C1DD; olive->petroleo 2D6268); 76614 ground px (7.9%), 0 edge px re-mixed, 0 olive px; encoder PNG; 1:1 scale, same WxH as before; calibration {"passes": 1, "max_dev": null, "qualidade": null, "sem_perda": true} | 2026-11-25 |
| moldura-noite-1356w.png | 9e738ab5e800957a11796f8b95bf3a53ce8fb3c4e6b9ab5fbbebbac389ddb76e | 25775 | 1356x2846 | served file moldura-noite-1356w.png sha256:532948ad8213b60975e0302e10c9bd91ad3283f823764c0292d86239e6e036ca (24820 B), recoloured from the served file (no lossless master in this card) | web/scripts/ativos/recolorir.py sha256 09d7442d1ef34dded10f2f40c0a550256d0d4444e680e7aca92ab6edc7f8fae3 | c1-hora-azul-v1 colour map (ground tokens papel F8F6EB->F5F0E6, areia EADDC5->DDDAE4, cacau 2B2320->211E40, noite-cartao 3A302B->2F2B58, texto-2 6E6560->5B5884, noite-2 B9C09F->C3C1DD; olive->petroleo 2D6268); 305740 ground px (7.9%), 0 edge px re-mixed, 0 olive px; encoder PNG; 1:1 scale, same WxH as before; calibration {"passes": 1, "max_dev": null, "qualidade": null, "sem_perda": true} | 2026-11-25 |
| moldura-noite.png | 78efec88ea77c37dab73a91a3cfd56b96874021c262778b63dbd25c8115e50dc | 8757 | 678x1423 | served file moldura-noite.png sha256:5b874012642666da1ae78c950b0d57d767d8b5aab500ce53ab5888dd0432d94f (8298 B), recoloured from the served file (no lossless master in this card) | web/scripts/ativos/recolorir.py sha256 09d7442d1ef34dded10f2f40c0a550256d0d4444e680e7aca92ab6edc7f8fae3 | c1-hora-azul-v1 colour map (ground tokens papel F8F6EB->F5F0E6, areia EADDC5->DDDAE4, cacau 2B2320->211E40, noite-cartao 3A302B->2F2B58, texto-2 6E6560->5B5884, noite-2 B9C09F->C3C1DD; olive->petroleo 2D6268); 76614 ground px (7.9%), 0 edge px re-mixed, 0 olive px; encoder PNG; 1:1 scale, same WxH as before; calibration {"passes": 1, "max_dev": null, "qualidade": null, "sem_perda": true} | 2026-11-25 |

## cap_open

- moldura-dia.png: 8332 bytes over the 1,000 B cap (measured minimum lossless encoding; leader ruled to keep the frame, 18/11)
- moldura-noite.png: 8298 bytes over the 1,000 B cap (measured minimum lossless encoding; leader ruled to keep the frame, 18/11)
