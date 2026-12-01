# Procedência de recursos de terceiros

Cada recurso de terceiros que vai no site tem uma linha aqui: pacote, versão exata, licença e caminho da cópia da licença no repositório. Os pacotes vêm de `registry.npmjs.org`, com o `integrity` fixado em `web/package-lock.json`.

## Fontes

| Família | Pacote | Versão | Licença | Cópia da licença | sha256 da licença |
|---|---|---|---|---|---|
| Fraunces | `@fontsource/fraunces` | 5.3.0 | SIL Open Font License 1.1 (`OFL-1.1`) | `web/licencas/fontsource-fraunces.txt` | `cd3384cafac6f2bddc3955273958a2e029f97027c8037ac539ef5744a77b579e` |
| Instrument Sans | `@fontsource/instrument-sans` | 5.3.0 | SIL Open Font License 1.1 (`OFL-1.1`) | `web/licencas/fontsource-instrument-sans.txt` | `c27a3c53c3beed7f5c26853afa15991478ff7145d3754a36b0382f84e10c0d03` |

A cópia da licença é o arquivo `LICENSE` do próprio pacote, sem alteração (mesmo sha256).

## Ícones

| Pacote | Versão | Licença | Cópia da licença | sha256 da licença | Uso |
|---|---|---|---|---|---|
| `lucide-react` | 1.69.0 | ISC | `web/licencas/lucide-react-LICENSE.txt` | `b495047bd93a9b06913511076f504daba17d5bbeb3e0650f3bb53a4220329c57` | Ícones da área logada (navegação inferior e botões rápidos de Hoje e Sessão), importados um a um, sempre ao lado de um rótulo visível. Entrou na MAT-44, pela lista "Usar" da `skill-scouting`. |

A cópia da licença é o arquivo `LICENSE` do pacote instalado do `registry.npmjs.org`, sem alteração (mesmo sha256).

## Ferramentas de desenvolvimento

| Ferramenta | Pacote | Versão | Licença | Uso |
|---|---|---|---|---|
| CLI do DESIGN.md | `@google/design.md` | 0.4.0 | Apache-2.0 | `npx designmd lint DESIGN.md` e `npx designmd export --format css-tailwind DESIGN.md`, rodados em `web/`. Não vai para o bundle. |

## Ilustrações

As ilustrações do site são SVG desenhados para o projeto, sem acervo de terceiros.

## Movimento

| Pacote | Versão | Licença | Cópia da licença | sha256 da licença | Uso |
|---|---|---|---|---|---|
| `motion` | 12.43.0 | MIT | `web/licencas/motion-LICENSE.md` | `1bf0dc3f7727723e5a032ed12164a47cf92c05204cb1a3485f123c24e2833ed1` | Animações do Início (MAT-44c-2), importadas só de `motion/react` e só em `web/src/movimento/`, `web/src/componentes/terceiros/`, `web/src/componentes/vitrine/` e `web/src/paginas/Inicio.tsx`. Traz o `framer-motion` 12.43.0 como dependência dele, não do site. |

Escolha da versão (MAT-44c-2a, 06/11/2026): `npm view motion@12 version --json` listou até `12.43.0`, a maior da major 12 (D-2 da MAT-44c). Instalado com `npm --prefix web i --save-exact motion@12.43.0`. A cópia da licença é o `LICENSE.md` do pacote instalado, sem alteração (mesmo sha256).

## Componentes

Os componentes do site são próprios, feitos com Tailwind. Os de movimento ficam em `web/src/movimento/`, também próprios. Os únicos de terceiros estão em `web/src/componentes/terceiros/`:

| Componente | Origem (arquivo no commit) | sha256 do original | Licença | Linha do MOVIMENTO | Adaptação |
|---|---|---|---|---|---|
| `EntradaSuave.tsx` | Magic UI, `magicuidesign/magicui@efe76fc5755eca1142dd4f74c1d6f0ace2887e3c`, `apps/www/registry/magicui/blur-fade.tsx` | `99a8e83aa8817f48e26d921e959ff9abefb5c2f1f0b72b166ed95e88e015949f` | MIT, `web/licencas/magicui-LICENSE.md` | M4 (linhas que sobem com opacidade, uma depois da outra), usada por `movimento/LinhasEscalonadas.tsx` | sem filtro de desfoque (só opacidade e deslocamento); parâmetros do catálogo `movimento/catalogo.ts`; `useInView` com `once: false`; sem `AnimatePresence`; estático com movimento reduzido |
| `TextoAnimado.tsx` | Magic UI, mesmo commit, `apps/www/registry/magicui/text-animate.tsx` | `0ebece79c412661f57bc0489416b55a376e9f006e0f558162bb6e91f814a99a6` | MIT, `web/licencas/magicui-LICENSE.md` | M5 (título dividido por linha) | só a divisão por linha e a subida com opacidade; saíram as variantes que desfocam ou escalam e as divisões por palavra e letra; texto inteiro num `sr-only` e linhas com `aria-hidden`; parâmetros do catálogo; estático com movimento reduzido |
| `cn.ts` | próprio | — | — | — | junta classes, no lugar do `cn` do Magic UI (`clsx` e `tailwind-merge` não entram) |

A licença do Magic UI é o `LICENSE.md` da raiz do repositório no mesmo commit, sem alteração (sha256 `0147b84235ed916b8b4e89c1f80655351c5afe7d211b629be61f553a227b34ba`). Desvio do `shadcn add`: os dois arquivos foram baixados de `raw.githubusercontent.com` no commit examinado e adaptados à mão, sem `shadcn init` nem `shadcn add`, então não há `components.json`, alias `@/` nem dependência nova além do `motion`.

Histórico (MAT-44, antes desta frente): a lista aprovada (shadcn/ui em `shadcn-ui/ui@ba1503c644` e Magic UI em `magicuidesign/magicui@efe76fc575`) (commit completo `efe76fc5755eca1142dd4f74c1d6f0ace2887e3c`, lido em `apps/www/registry/magicui/`) foi examinada para o salto visual, e nenhum item entrou. Motivo, item a item do que serviria às telas: o `blur-fade` anima `filter: blur(...)` com 400 ms por padrão, acima do limite de movimento do projeto (só opacidade e até 16 px, até 300 ms) e contra a proibição de desfoque; o `marquee` é movimento contínuo (40 s em laço) e o `number-ticker` é um contador animado; as molduras `iphone`, `safari` e `android` mostram a tela por uma imagem (`<img>` ou `<image href>`), e aqui a moldura leva as miniaturas vivas dos componentes de Hoje e Sessão, sem imagem raster, então ela é desenhada à mão em CSS; as primitivas do shadcn/ui (dialog, select, tabs) não têm uso nestas três telas. Por isso não houve download de arquivo-fonte, nem `motion`, nem cópia de licença dessas bibliotecas. Se um cartão futuro adotar um item, o caminho é a cópia do arquivo no commit examinado (sem `shadcn init` nem `shadcn add`, para não criar `components.json` nem alias fora do escopo), com a adaptação registrada aqui.


## Ilustracoes WebP da Rotina e dos Avisos

Origem dos arquivos: commit `0f5b7f4e8b7845b130730371359b2ff0e3315ba2`, conforme `web/public/ilustracoes/PROVENANCE.md` no mesmo commit.
Geracao original em Codex CLI 0.167.0 com image_gen integrado, sem imagem de referencia. Branco removido para alfa, traco recolorido em cacau, recorte e exportacao WebP 1x/2x.

| Arquivos | Fonte original | Modelo | Data | Prompt |
|---|---|---|---|---|
| pai-colo@1x.webp, @2x.webp | brutos/I_traco_2.png sha256 3ee19caa577d4c0ba2005615a261aab1fe2e6ef2d02b602194835bbc6473d2fa | Codex image_gen (ChatGPT plan) | 2026-11-11 09:15 | I_traco subject 2 |
| mae-noite@1x.webp, @2x.webp | brutos/I_traco_6.png sha256 b6cd0024affa120cf13c66c5b24aa5aa2b7740d3e444c3902cf772a7c4f8136e | Codex image_gen (ChatGPT plan) | 2026-11-11 09:15 | I_traco subject 6 |
| maos-celular@1x.webp, @2x.webp | brutos/I_traco_4.png sha256 96849560d68709413d46e31a17940ffa7f61cca36569284acdfb5a6b55aa3778 | Codex image_gen (ChatGPT plan) | 2026-11-11 09:15 | I_traco subject 4 |
| tummy-time@1x.webp, @2x.webp | brutos/I_traco_3.png sha256 bbae339d46cb3c8ea117fda477c22706d983704ca4b41e2cda58a15271c0e398 | Codex image_gen (ChatGPT plan) | 2026-11-11 09:15 | I_traco subject 3 |

Reexportacao @1x em 17/11/2026 (IMG-A, t_0614af41): fonte @2x original e preservada; Pillow LANCZOS sobre RGBA, proporcao preservada, WebP com perdas, quality 80, method 6 e alpha_quality 90.

| Arquivo | Largura x altura | Bytes | SHA-256 |
|---|---|---|---|
| pai-colo@1x.webp | 120x375 | 17504 | de667898b092f5ed2c041afe24646c3b9be895d714a240a5dfdd5c369ccd17cd |
| mae-noite@1x.webp | 288x313 | 34122 | daf54de7ca36c9e53c0c37344a50bc0bdf889a193c3145691504a159bbc67fc7 |
| maos-celular@1x.webp | 456x247 | 21742 | c1a7904ce368657161536178aeda497fd92a1461bdb1de6de43a1863ced60018 |
| tummy-time@1x.webp | 480x318 | 28084 | 22e5abd99ca85efdf3f65c4966d530abe266988f9cf4a140c15c613bfe945b74 |
