# PROVENANCE of the composed scenes of the public pages (11/11/2026)

| file | source | model | date | prompt id |
|---|---|---|---|---|
| desenvolvimento@1x.webp, desenvolvimento@2x.webp | `brutos/S3_tablets_cacau.png` (sha256 8d72fa3432647217545f9387bacfa310ce167c7592ec6a1554ed6521ea3d261d), same compositor with two real captures of this site at 390x844, scale 2 (`/desenvolvimento` scrolled 1100 px and 2600 px) | Codex image_gen (ChatGPT plan) for the scene; the screens are our own captures | 2026-11-11 | S3_tablets_cacau |

Output sha256: `desenvolvimento@1x.webp` 0df7d94fc5bb0c3aef7ae8e9542dfdbf80b20fd145b57acc30c53f49ab9b383c, `desenvolvimento@2x.webp` b1c092365c2098579c7101b11ed9f405cb82d9d2403f447d784f2b7f934d9db9. `compor.py` reported `verde_restante: 0` for both. The captures carry no "Protótipo" or "dados de exemplo" text (checked on the visible DOM text of each capture). The files keep these fixed names; card MAT-49d recomposes them later with the new app screens, with no code change.

## Recomposed by MAT-49d (2026-11-11)

Same scene sources and compositor (`compor.py`, `verde_restante: 0`); the screens are now window captures (not full-page) of the new app screens, deviceScaleFactor 2, reduced motion, from the MAT-49d worktree on base a8cad7d. Each capture height matches the aspect of its green screen, so the top of the screen is shown with no crop distortion. No "Protótipo" or "dados de exemplo" in the visible text of any capture.

- desenvolvimento@1x.webp: scene `brutos/S4_celular_linho.png`; captures: Sessão (day) 390x850; one-device fallback, no tablet overlap; 2026-11-11; sha256 039718906c68c1356ca178051da38898b1fda0e2f24d749e4fc34a40615c3cd1
- desenvolvimento@2x.webp: scene `brutos/S4_celular_linho.png`; captures: Sessão (day) 390x850; one-device fallback, no tablet overlap; 2026-11-11; sha256 6c097b1ec9194e684e39ccee43cff831a5d800eb749910f4e81fc09a226e1c24

## Recomposed by POL-DES (2026-11-11)

Same scene sources and compositor (`compor.py`, `verde_restante: 0` for both). The screens are window captures 390 px wide, deviceScaleFactor 2 (780 px wide, at least as wide as the green key: 299 px for S2 and 594 px for S4 in the @2x output), reduced motion, demo notices hidden, from the POL-DES worktree on base e731af5. No "Protótipo" or "dados de exemplo" in the visible text of either capture (checked on the DOM text).

- desenvolvimento@1x.webp, desenvolvimento@2x.webp: scene `brutos/S4_celular_linho.png`; capture: tummy time session screen (`/app/sessao` after starting tummy time in Hoje) 390x850, sha256 ee0e7c2115b99bd323432317781e0c5872e96ccdfa51e92d27cdfe61d6d76bdb; output sha256 @1x 87cee3ba8758acd0dda3b8c25d94dc64cbedb77f80df77d7b9dcf48997bfd351, @2x a54d1a3d55644002ab2e3c3c9998aba5a4f70f09e09e8e77b005e903abe50153; 2026-11-11; prompt id S4_celular_linho

## Recomposed by POL-DES v2 (2026-11-12)

Same scene sources and compositor (`compor.py`, `verde_restante: 0` for both), base 93517e4. The screens are window captures 390 px wide at deviceScaleFactor 3 (1170 px wide, more than 1.3 times the green key box: 311 px for S2 and 598 px for S4 in the master), reduced motion, demo notices hidden, with a fictional demonstration login. No "Protótipo" or "dados de exemplo" in the visible text of either capture. The master (1024x1536 and 1536x1024) is cut to the object so the device fills the panel; `@2x` is the cut, `@1x` is the cut halved.

- desenvolvimento@1x.webp, desenvolvimento@2x.webp: scene `brutos/S4_celular_linho.png` (sha256 569aeaa94ec46e63c08640f4476cb12da6ff93e133c822c870fdf76691844b60); capture: tummy time session with the timer at 04:26, 1170x2550, sha256 f843c3a4737d709c49e723bd52d006066ad4e4716577346e18bc9fd0d979b621; cut 800x880 (@2x), 400x440 (@1x); output sha256 @1x 73af535da4e34dde471ae4319da679b4c91c12189d35f41d9ea14ab911be116f, @2x a0948d49f9dd1aa34336574e8da217ef035addbf5db09ed49c08282426a48bbb; 2026-11-12; prompt id S4_celular_linho

## C1 hora azul (c1-hora-azul-v1)

Recoloured by web/scripts/ativos/recolorir.py (c1-hora-azul-v1), one row per changed file; the older rows of the same name above describe the file before C1.

| file | sha256 | bytes | WxH | source | script (name + sha256) | operation | date |
|---|---|---|---|---|---|---|---|
| desenvolvimento@1x.webp | cfc16864bdbb5773af10cc10b7eaa50860b798ff5c8246e19c1fe1cb2621f378 | 51870 | 400x440 | served file desenvolvimento@1x.webp sha256:73af535da4e34dde471ae4319da679b4c91c12189d35f41d9ea14ab911be116f (47006 B), recoloured from the served file (no lossless master in this card) | web/scripts/ativos/recolorir.py sha256 09d7442d1ef34dded10f2f40c0a550256d0d4444e680e7aca92ab6edc7f8fae3 | c1-hora-azul-v1 colour map (ground tokens papel F8F6EB->F5F0E6, areia EADDC5->DDDAE4, cacau 2B2320->211E40, noite-cartao 3A302B->2F2B58, texto-2 6E6560->5B5884, noite-2 B9C09F->C3C1DD; olive->petroleo 2D6268); 25467 ground px (14.5%), 3565 edge px re-mixed, 89 olive px; encoder WebP lossy q92; 1:1 scale, same WxH as before; calibration {"passes": 1, "escolhido": 0, "max_dev": 1, "qualidade": 92, "sem_perda": false} | 2026-11-25 |
| desenvolvimento@2x.webp | 66358a1e67a585611ceedd69bd43bd347036b1af41772742d1e73fe626f91a88 | 124778 | 800x880 | served file desenvolvimento@2x.webp sha256:a0948d49f9dd1aa34336574e8da217ef035addbf5db09ed49c08282426a48bbb (134072 B), recoloured from the served file (no lossless master in this card) | web/scripts/ativos/recolorir.py sha256 09d7442d1ef34dded10f2f40c0a550256d0d4444e680e7aca92ab6edc7f8fae3 | c1-hora-azul-v1 colour map (ground tokens papel F8F6EB->F5F0E6, areia EADDC5->DDDAE4, cacau 2B2320->211E40, noite-cartao 3A302B->2F2B58, texto-2 6E6560->5B5884, noite-2 B9C09F->C3C1DD; olive->petroleo 2D6268); 139674 ground px (19.8%), 6421 edge px re-mixed, 122 olive px; encoder WebP lossy q86; 1:1 scale, same WxH as before; calibration {"passes": 1, "escolhido": 0, "max_dev": 1, "qualidade": 86, "sem_perda": false} | 2026-11-25 |
