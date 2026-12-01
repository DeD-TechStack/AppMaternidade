# VISTO (sessão de correção das seis páginas públicas de texto)

Três rodadas de captura (o limite): 1 antes de editar, 2 depois da grade nova, 3 depois do ajuste da coluna e do painel.
Depois da 3ª rodada houve duas edições que NÃO foram capturadas (ver "Sem captura").

## Imagens lidas (cortes em `.oc/olhar/cortes/`)

Rodada 1 (antes): `regras_claro_1440_01`, `regras_claro_390_01`.
Rodada 2: `regras_claro_1440_01`, `privacidade_claro_1440_01`, `termos_claro_1440_01`, `exclusao_claro_1440_01`,
`regras_claro_390_01`, `privacidade_claro_390_01`.
Rodada 3 (final): `regras_claro_1440_01`, `regras_claro_1440_02`, `privacidade_claro_1440_01`, `termos_claro_1440_01`,
`exclusao_claro_1440_01`, `contato_claro_1440_01`, `sobre_claro_1440_01`, e os `_390_01` de regras, termos, exclusão,
contato, sobre e privacidade. (Também li `F1_publica.png` e `F2_publica.png` do contrato.)

## O que vi, por página (rodada 3, a última capturada)

- **Regras 1440:** título numa linha ("Regras da comunidade") e a segunda linha em itálico, as duas na largura toda. Lide em 3 linhas,
  coluna de texto estreita (~580 px), painel de areia à direita com o desenho grande. Fim da dobra: o título "As sete regras"
  aparece sozinho na base, sem o parágrafo; o índice do painel cortado no meio do 4º item.
  `_02`: a lista das sete regras mostra os números 1. a 7.; a lista de oito motivos mostra bolinhas. Abaixo do painel, vazio (a rolagem real
  mantém o painel fixo, a captura não rola).
- **Regras 390:** título em 4 linhas, painel com o desenho e "Nesta página" recolhido (seta), depois o lide e o título "Antes de publicar"
  já na primeira tela. O texto aparece.
- **Privacidade 1440:** aviso de dados fictícios na coluna da esquerda, painel com a mãe e o bebê; lista com bolinhas visível; dobra termina
  numa linha de lista inteira, mas o índice fica cortado no meio do 4º item.
- **Privacidade 390:** painel recolhido, aviso e título "Quem responde pelos dados" na primeira tela.
- **Termos 1440:** parágrafo de 5 linhas e o título "Quem pode usar" colado na base da dobra; o painel (pai-colo) é estreito e alto.
  **Termos 390:** painel recolhido, aviso, texto na primeira tela. Segunda linha do título terminava em "de" (corrigido depois, ver abaixo).
- **Exclusão 1440:** dobra corta o item de lista ao meio ("os posts e as respostas…"). Desenho da avó com carrinho alto e estreito, ~290 px.
  **Exclusão 390:** painel recolhido, texto na primeira tela.
- **Contato 1440:** e-mail em destaque, urgência e "Para que serve este canal" na primeira tela; painel mais alto que o texto.
  **Contato 390:** painel recolhido, e-mail e texto na primeira tela.
- **Sobre 1440:** lide em 4 linhas, "Para quem é" e "O que ele faz" com o "Rotina" cortado ao meio na base. Desenho do bebê enche a largura do painel.
  **Sobre 390:** painel recolhido, lide e "Para quem é" na primeira tela. Segunda linha "Quem faz e / para quem." terminava em "e" (corrigido depois).

## O que corrigi

1. Marcadores: `ol.pt-lista` com `decimal`, `ul.pt-lista` com `disc`, recuo de 2 rem, marcador em cacau (o reset do Tailwind os tinha apagado).
2. Corpo: Outfit 18/28 na coluna de leitura (`.pt-leitura`; já era 18/28 nos blocos de texto, o valor está no CSS e nenhuma outra regra o altera).
   Medida: ver "Divergência" abaixo.
3. Dobra: em 390, o índice virou `<details>` fechado com `<summary>` "Nesta página" (48 px, seta, alvo de toque, teclado nativo; os links
   ainda levam o foco ao título). Em 1440 o índice continua inteiro (lista aberta, sem `details`). O painel tem altura de desenho de 290 px,
   de modo que o 4º item do índice termina em y=901 com o painel a 352 px do topo (ajuste não capturado).
4. Vazio à direita: o painel de areia segue `position: sticky` (≥1100 px e ≥820 px de altura) dentro da célula da leitura, então para no fim
   da grade e não passa por cima do rodapé. Desenho a 100 % da largura do painel, 290 px de altura (antes 200 px).
5. Título: ocupa a largura toda (`grid-column: 1 / -1`) em 1440 e continua com `text-wrap: balance`; palavras de até 2 letras ("de", "e", "o", "a",
   "do") são coladas à seguinte com um trecho `white-space: nowrap` (o texto não muda), para a linha não acabar nelas.

## Divergência: 70ch × 68–72 letras por linha

`max-inline-size: 70ch` mede o "0" do Outfit (~11,8 px a 18 px), e a letra média do texto corrido tem ~8,1 px, então 70 ch davam cerca de 100 letras
por linha (o defeito visto na captura 1). Usei `49ch` (~580 px) para chegar a 68–72 letras por linha. Contei na captura 3 de Regras: "Antes da primeira publicação, cada pessoa vai
aceitar estas regras. A" tem 69 caracteres em ~552 px, e "Nada da rotina do bebê vai para lá por conta própria. Se a pessoa quiser" tem 71. Se o gate exigir
literalmente `70ch`, a medida volta a ~100 letras por linha.

## Sem captura (edições depois da 3ª rodada)

- Altura do desenho de 312 para 290 px (para a dobra terminar no 4º item do índice).
- Palavras curtas coladas no título (para "de"/"e" não ficarem no fim da linha em 390).
Ambas passam em `npm run check` (569 testes), mas não vi o resultado renderizado.

## Defeitos que restam

- A dobra de 1440 ainda corta a coluna de texto da esquerda no meio de bloco em Exclusão (item de lista), Termos (título na base) e Sobre
  ("Rotina") e deixa o título "As sete regras" sozinho na base em Regras. A posição depende do conteúdo de cada página; não há ajuste de espaçamento
  que acerte as seis páginas.
- Vão de ~250 px entre a coluna de texto (580 px) e o painel em 1440.
- O comportamento fixo (sticky) do painel não aparece na captura (ela não rola); só conferi o CSS: a regra `position: sticky` vence a `relative` do `.cm-painel` e uma busca nos `.css` não achou `overflow` em ancestral da `main`.
