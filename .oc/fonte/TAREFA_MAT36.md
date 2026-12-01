# TAREFA MAT-36: páginas públicas do site

Faixa do portão: grande. Sinais: S1 (mais de 3 arquivos), S2 (rotas novas e textos fixos de interface) e S3 (há escolhas de comportamento: título da aba, madrugada ao sair do Hoje, rolagem e foco entre páginas, tempo verbal das páginas e estado das miniaturas). Esta versão decide cada uma delas.

**Estado: APROVADA pelo líder em 06/11/2026, depois de 2 rodadas R-B. Versão 4, 06/11/2026.**
- Rodada 1: Blocker=0, Major=17, Nit=15. Corrigidos na v2.
- Rodada R-B 1 (sobre a v2, sha256 `e1df780d`): Blocker=2, Major=9, Nit=7. Corrigidos na v3.
- Rodada R-B 2 (explique de volta por outra família, sobre a v3, sha256 `5db326af`, parecer em `EXPLIQUE_RB_codex.md`, seção C): Blocker=1, Major=9, Nit=3. Todos corrigidos nesta v4, pelas decisões do líder de 06/11/2026 ("Premissas e decisões", itens 4 a 8) e pela leitura do código da main. A tabela "Mudanças da v3 para a v4" fica no fim.
- A v1 está em `TAREFA_v1.md`, a v2 em `TAREFA_v2.md` e a v3 em `TAREFA_v3.md`.
- A MAT-44 está na main desde `80d6c4f`. Esta spec cita os arquivos dela sem número de linha.
- **Dependência:** só a MAT-44. A MAT-36 não depende da MAT-37, da MAT-48a, da MAT-44b nem da MAT-50; cada uma delas pode estar ou não na main no claim (seção 3, fronteira). No claim, o worker confere que a base contém `80d6c4f` e reconfere a lista "Dependências de nome da MAT-44". Se algo faltar, ele para com `kanban_block` (`kind="dependency"`), sem escrever código.
- **Cartões:** um só, `[impl] MAT-36`. O parecer não mostrou escopo grande demais para um cartão; as frentes paralelas ficam separadas pela fronteira da seção 3.
- A rodada R-B 3 lê esta v4.

## Origem

O roteiro do site completo (`docs/AppMaternidade/00_Inicio/Retomada_Site.md`, seção "Roteiro do site completo") põe a MAT-36 na ordem 3, depois da MAT-44: "páginas públicas: Como funciona, Cuidado compartilhado, Desenvolvimento, Regras, Privacidade, Termos, Exclusão, Contato e Sobre".

## Premissas e decisões

1. **Contato.** Decisão de Daniel em 05/11/2026 sobre o e-mail de contato: "deixa como pendência". Nenhuma página mostra endereço de contato. O texto fixo TF-01 ocupa o lugar (PUB-06).
2. **Login.** As fontes divergem. `Fluxos_e_Telas.md` 4.1 (item 2) e `Privacidade_e_Seguranca.md` 9 (linha Autenticação) dizem "código de uso único por e-mail". A Retomada, "Roteiro do site completo", registra a decisão de Daniel de 05/11/2026: acesso por e-mail e senha. **Vale e-mail e senha.** A decisão de Daniel supera Fluxos 4.1 e Privacidade 9. As páginas falam só em e-mail e senha.
3. **Fontes complementares.** Comunidade, Desenvolvimento, Privacidade, Retomada e Decisões entram como fonte por decisão desta tarefa (seção 2). Sem elas, as páginas de Regras, Desenvolvimento e os rascunhos teriam de inventar conteúdo.
4. **Saúde: conteúdo com selo de rascunho. Decisão do líder (06/11/2026).** O texto educativo ainda não tem revisor (Decisões, D5, aberta). A página Desenvolvimento **não** diz que o conteúdo "só sai depois da revisão". Ela diz que, na área logada, o conteúdo educativo vai aparecer com o selo de rascunho em revisão (TF-14) enquanto não houver revisão de um profissional de saúde. O texto do selo é o mesmo da MAT-39 (`C:/OrchestrationLab/projetos/_staging/appmaternidade/MAT-39/TAREFA.md`, glossário, "Selo"). "Quando procurar um profissional" continua só com a orientação genérica (PUB-04). A pendência de revisão fica na tabela Medida, e o conflito com a frase da D5 fica na tabela "Decisões pendentes do líder".
5. **Onde os dados ficam. Decisão do líder (06/11/2026).** As fontes divergem. O ADR-009 (3), o Mapa (linha Privacidade) e a Privacidade 10 dizem Supabase em São Paulo. A Retomada registra que o projeto de demonstração criado por Daniel em 05/11/2026 (`appmaternidade-demo`, item MAT-48a) está em `us-east-1`, nos Estados Unidos. A Política de privacidade diz que a demonstração roda em `us-east-1` com dados fictícios (TF-15) e que a produção fica em São Paulo, como plano. O texto não diz que o site já grava, lê ou envia dados ao banco: o protótipo não salva nada (PUB-14).
6. **MAT-44 na main. Decisão do líder (06/11/2026).** A MAT-44 está na main desde `80d6c4f`. A spec cita os arquivos dela pelo caminho na main, sem número de linha.
7. **Sem dependência da MAT-37. Decisão do líder (06/11/2026).** A MAT-36 não depende da MAT-37 e não cria nem edita `web/src/rotas/<area>.tsx` (nem nada em `web/src/rotas/`).
8. **Entrar, TF-06 e TF-07 no commit de junção. Decisão do líder (06/11/2026).** Nenhum dos dois cartões (MAT-36 e MAT-37) põe o link "Entrar" nas páginas públicas nem troca o TF-06 e o TF-07. Isso fica para o **commit de junção** do líder (glossário). A MAT-36 escreve o TF-06 e o TF-07 sempre, mesmo que a MAT-37 já esteja na main no claim.
9. **Aviso de demonstração da MAT-48a.** Decisão desta tarefa, pelo escopo da MAT-48a (`C:/OrchestrationLab/projetos/_staging/appmaternidade/MAT-48/TAREFA.md` v2.3: o aviso entra no Início, na Página não encontrada, no Hoje e na Sessão). Se a base tiver a MAT-48a, a Página não encontrada continua com o aviso como primeiro filho do `<main>`, e o Início continua com ele antes do `<header>`. As 9 páginas novas não mostram o aviso: elas não registram nada, e o TF-10 já diz o que ainda não está no ar.

## Glossário

- **Worker:** o perfil `lider-appmaternidade` rodando o cartão no worktree. Ele:
  - reconfere as dependências no claim;
  - lê as fontes e escreve os textos das páginas (G7), com a tabela de fontes;
  - roda `npm --prefix web ci`, as verificações e os portões;
  - divide o diff em commits e faz os commits.

  O worker não escreve código em `web/src`, salvo no fallback.
- **OpenCode:** o executor de código (`claude-agent/sonnet#high`), lançado pelo worker. Escreve todo o código de `web/src`: rotas, títulos da aba, páginas, cabeçalho, rodapé, ilustração nova e testes. Transcreve os textos que o worker passa, sem inventar nenhum.
- **Contrato:** `C:/OrchestrationLab/equipe/nucleo/contrato_cartao.md`, seção "Execução do código".
  - O envelope é `C:/OrchestrationLab/equipe/ferramentas/oc_run.py`.
  - O recibo traz `oc_session` (id da sessão), `oc_receipt` (caminho do `receipt.json`) e `model_check.ok` (modelo e esforço lidos batem com os pedidos).
- **Fallback:** o worker só escreve código ele mesmo em 3 casos:
  - `no-route` depois de `opencode service start`;
  - modelo ou esforço divergente;
  - `oc_run` com exit 4 de setup persistente.

  Qualquer outra falha vira `kanban_block`, sem commit.
- **Base:** a main no claim do cartão. Ela contém `80d6c4f` (conferido com `git merge-base --is-ancestor 80d6c4f HEAD`). No claim, o worker grava o SHA da main no HANDOFF e é contra ele que tudo é validado. "No momento do cartão", nesta spec, quer dizer sempre "na main no claim".
- **Worktree:** `.worktrees/<id>`, na branch `wt/<id>`.
- **HANDOFF:** o `summary` e o `metadata` do `kanban_request_review`, com os detalhes num `kanban_comment` no cartão.
- **SHA final:** o HEAD que o worker entrega no `kanban_request_review`. Toda evidência do HANDOFF é desse SHA (PUB-12, "Evidência do SHA final").
- **Commit de junção:** um commit do líder, fora do cartão, feito na integração da segunda das duas tarefas (MAT-36 e MAT-37) a chegar na main, antes do push. Ele põe o link "Entrar", troca o TF-06 e o TF-07 e ajusta os testes que isso mudar. Não faz parte desta entrega.
- **Teste da variação:** o teste automático que cobre a mesma regra de um achado em outras páginas, larguras ou estados. É escrito antes da correção, falha antes e passa depois.
- **Página pública:** cada uma das 11 rotas da tabela do PUB-01 que não estão marcadas "(não é pública)": o Início (`/`), as 9 páginas novas e a Página não encontrada.
  - **As 9 páginas novas:** Como funciona, Cuidado compartilhado, Desenvolvimento e tummy time, Regras da comunidade, Política de privacidade, Termos de uso, Exclusão de conta, Contato e Sobre.
  - **As 10 páginas da MAT-36:** as 9 páginas novas e a Página não encontrada.
- **Tummy time:** o tempo que o bebê passa de bruços, acordado e com um adulto olhando (Desenvolvimento 2). O nome fica em inglês nos textos fixos, e o texto explica o termo em português na primeira menção (PUB-04).
- **Rascunho jurídico:** as páginas Política de privacidade, Termos de uso e Exclusão de conta.
- **Texto fixo:** o texto entre aspas tipográficas “ ” nas tabelas e listas desta spec. Entra exatamente como está, sem passar pelo G7, e tem precedência sobre ele.
  - Os textos de frase ficam na tabela própria "Textos fixos" do PUB-06, cada um com um código (TF-01 a TF-15). Fora dela, a spec cita esses textos pelo código.
  - Os `h1`, os títulos da aba, os `h2`, os rótulos de link, os `aria-label` e as legendas e cabeçalhos de tabela ficam entre “ ” nas tabelas e listas do PUB-01 ao PUB-05.
  - Aspas retas ("...") no texto corrido só mostram o sentido do que o worker escreve. Não são texto fixo.
  - Crases marcam código: rotas, atributos, comandos, nomes de arquivo e de constante.
- **Fonte de um trecho:** o arquivo e a seção do repositório de onde vem o que o trecho afirma (lista na seção 2).
- **Dentro da composição:** tudo o que está dentro de um `[data-aparelho]`. Esses nós são vitrine, inertes e escondidos do leitor de tela, e **não contam** nas regras de estrutura, de texto e de contagem desta spec, salvo onde a regra os cita. Exemplo: o `CartaoEmAndamento` em miniatura traz um `<section>` com o `h2` “Em andamento”, e o `SessaoInfo` em miniatura traz um `[data-campo]`. Nenhum dos dois conta como seção, `h2` ou campo de cor da página.
- **Seção:** nas 9 páginas novas, cada filho direto `<section>` do `<main>`. O `<main>` dessas páginas só tem `<section>` como filhos diretos.
  - A primeira seção é a **abertura**: tem o `h1` e o que a tabela "Abertura" do PUB-04 lista, e nenhum `h2` fora da composição.
  - Cada outra seção tem exatamente um `h2` fora da composição, e nenhum título vem antes dele dentro da seção. Cada `h2` fora da composição abre exatamente uma seção.
  - **Seção de papel:** seção sem o atributo `data-campo`.
- **Coluna de leitura:** nos 3 rascunhos jurídicos, o próprio `<main>`, com o atributo `data-leitura`.
- **Ao lado:** vale só para as composições de aparelho das páginas novas da MAT-36. Um elemento está ao lado de uma composição quando, pelas caixas de `getBoundingClientRect()`, fica à direita dela em 1440 (borda esquerda do elemento ≥ borda direita da composição, com sobreposição vertical maior que 0) e abaixo dela em 390 (topo do elemento ≥ base da composição). O Início continua medido pelas regras da MAT-44 e fica fora desta definição.
- **Link fora de parágrafo:** todo link que não está dentro de um `<p>`. Link dentro de `<li>` ou de célula de tabela conta como fora de parágrafo.
- **Palavra:** cada trecho do `textContent` separado por espaço em branco (`/\s+/`) que tem pelo menos uma letra ou um algarismo (`/[\p{L}\p{N}]/u`). Hífen não separa: `us-east-1` e “bem-vindo” são uma palavra cada. Pontuação solta, como “—”, não conta.
- **Texto curto e texto longo:** onde o `web/DESIGN.md` diz que "o texto longo nunca fica em cima do campo", vale nas 9 páginas novas esta divisão (o próprio `Inicio.tsx` da base diz que "sobre os campos só há frases curtas"):
  - **texto curto:** em cada `section[data-campo]` filho direto do `<main>`, o texto fora da composição e fora dos títulos (`h1`, `h2`, `h3`) soma **até 60 palavras**, sem `<ul>`, `<ol>` nem `<table>`;
  - **texto longo:** todo texto que passa disso, toda lista e toda tabela. Fica só em seção de papel.
- **Largura de leitura:** nas 9 páginas novas, cada `<p>` do `<main>`, fora da composição, tem linha de até 70ch e até 120 palavras (PUB-07 e PUB-08).
- **Plano e intenção:** as duas formas de escrever o que ainda não é fato (PUB-14).
- **Definições trazidas da TAREFA MAT-44 v4** (valem como lá, só no tema claro, porque as páginas públicas não têm madrugada):
  - **Campo de cor:** um elemento `<section>` com o atributo `data-campo="<token>"`, em que o token é `accent`, `field-1` ou `field-2`. No navegador, o fundo calculado (`getComputedStyle(...).backgroundColor`) é igual ao valor do token. Atributo sem a cor correspondente reprova. Nas páginas novas, só contam os campos filhos diretos do `<main>`.
  - **Ilustração:** componente SVG próprio marcado com `data-ilustracao="<nome>"` e `aria-hidden="true"`. Molduras de aparelho e ícones não contam.
  - **Composição de aparelho:** contêiner `data-aparelho="celular|notebook"`, com `inert` e `aria-hidden="true"`. Nas páginas novas, ela é montada assim:
    - a moldura é o componente `Aparelho` da MAT-44 (`web/src/componentes/Aparelho.tsx`);
    - dentro dela ficam só `CartaoEmAndamento` (o cartão do Hoje) e `SessaoInfo` (a Sessão), em modo miniatura (prop `miniatura`);
    - os dados são os valores fixos da constante `MINIATURAS` de `web/src/conteudo/textos.ts`, os mesmos que o Início usa, com o relógio parado;
    - sem navegação inferior, sem ids e sem efeito no `<html>`.

    As miniaturas internas do Início (as funções locais de `web/src/paginas/Inicio.tsx`) não são reusadas nem exportadas.

## Dependências de nome da MAT-44

Esta spec usa os arquivos e nomes abaixo, todos da MAT-44, na main desde `80d6c4f`. No claim, o worker reconfere cada um contra a base. Se algum não existir, `kanban_block` (`kind="dependency"`).

1. O atributo `data-campo` e os tokens `accent`, `field-1` e `field-2`, em `web/src/styles/tokens.css`.
2. O atributo `data-aparelho`, com os valores `celular` e `notebook`, e o componente `Aparelho` de `web/src/componentes/Aparelho.tsx`.
3. O atributo `data-ilustracao` e os 5 nomes da MAT-44 (`berco`, `colo`, `mamada`, `passeio` e `tapete`), nos componentes `web/src/prototipo/Ilustracao*.tsx`.
4. O par `inert` e `aria-hidden="true"` no contêiner das miniaturas.
5. `CartaoEmAndamento` (`web/src/prototipo/CartaoEmAndamento.tsx`) e `SessaoInfo` (`web/src/prototipo/SessaoInfo.tsx`), com a prop `miniatura`, e a constante `MINIATURAS` de `web/src/conteudo/textos.ts`.
6. O cabeçalho do Início (o `<nav>` “Seções da página”, com links-âncora `#secao-...`, constante `NAVEGACAO`) e o `<footer>` do Início, em `web/src/paginas/Inicio.tsx`.
7. O roteador `web/src/rotas.tsx` (`criarRotas`, com as rotas `index`, `app/hoje`, `app/sessao` e `*` dentro do elemento `<Layout>`) e o layout raiz `web/src/componentes/Layout.tsx`.
8. As variáveis de uso `--cor-*` do `web/src/styles/tema.css` e o token `primary` (a tinta).
9. As constantes de `web/src/conteudo/textos.ts`: `PROMESSA`, `PILARES`, `CHAMADA.link`, `RODAPE` e `FATOS`.
10. `web/src/teste/renderizarRota.tsx`: a função `renderizarRota`, que devolve também o `roteador`.
11. O botão “Modo madrugada” do Hoje, com `aria-pressed`, e a ação `definirMadrugada` do estado do protótipo, que o Início usa ao montar.
12. A seção `## Composição` do `web/DESIGN.md`.
13. Em `web/src/rotas.test.tsx`, o teste "o Início traz os quatro pilares e o link para o Hoje" (PUB-09, mudança 3).
14. Em `web/src/estilo.test.ts`, o teste global "há de 3 a 6 ilustrações distintas (data-ilustracao), todas decorativas", que não muda (PUB-08).
15. Em `web/src/visual.test.tsx`, o teste "encontra as páginas", que compara a lista de `paginas/*.tsx` com uma lista fechada (PUB-09, mudança 4).
16. A classe `alvo-toque` da base, que o teste "G3-1: alvo de toque de 44 px" de `web/src/layout.test.tsx` procura nos links e botões fora de parágrafo do Início e da rota inexistente.

## 1. Objetivo

Publicar no site, com rotas próprias, as 9 páginas públicas que faltam do mapa (`Site_Mapa_e_Paginas.md`, seção "Páginas") e pôr o cabeçalho e o rodapé públicos comuns. A Página não encontrada, que já existe, ganha os dois.

O resultado precisa ter:
- um título de aba certo em todas as rotas, definido num só lugar (PUB-01);
- a madrugada desligada ao entrar numa página pública (PUB-01);
- rolagem e foco com uma regra de precedência única entre páginas (PUB-01);
- conteúdo escrito só a partir das fontes, sem promessa clínica nem número inventado, com o que ainda não existe escrito como plano (PUB-04, PUB-07 e PUB-14);
- os 3 rascunhos jurídicos marcados com o aviso visível (PUB-05);
- as pendências de Daniel à vista, como texto fixo "a definir" (PUB-06);
- a linguagem visual da MAT-44, reaproveitada sem redefinir tokens (PUB-08);
- as 11 páginas públicas capturadas e aprovadas no G3, e G6 de pelo menos 8,0 em cada uma das 4 páginas do G6: Como funciona, Cuidado compartilhado, Desenvolvimento e tummy time e Sobre (PUB-12);
- Hoje e Sessão sem nenhuma mudança além do título da aba (PUB-09).

## 2. Fontes

**O worker lê e cita** (as seções foram conferidas nos arquivos em 05/11/2026):

| Fonte | Seções usadas |
|---|---|
| `docs/AppMaternidade/02_Experiencia/Site_Mapa_e_Paginas.md` | "Páginas", linhas das 10 páginas públicas (na linha Privacidade, "Supabase em São Paulo" só como plano, "Premissas e decisões" 5); "Questões abertas" 2 e 3 |
| `docs/AppMaternidade/02_Experiencia/Direcao_Visual.md` | 1 (processo) e 4 (portões comuns) |
| `docs/AppMaternidade/02_Experiencia/Fluxos_e_Telas.md` | 1 (princípios), 4.1 (menos o login, ver "Premissas e decisões" 2), 4.2, 4.5, 4.7, 4.9, 4.10 e "Questões abertas" 4 |
| `docs/AppMaternidade/01_Produto/Visao_e_Escopo.md` | 1, 2, 3, 5, 6 e 10 |
| `docs/AppMaternidade/01_Produto/Concorrentes_e_Diferenciais.md` | "Diferenciais hipotéticos" (DF-1 a DF-7), só como intenção (PUB-14) |
| `docs/AppMaternidade/08_Referencias/Pesquisa_Privacidade_Legal_e_Lojas.md` | 2.3, 2.4, 2.5, 2.8, 5 (linhas 1.2, 1.5 e 1.6, 5.1.1(i), 5.1.1(v)), 6 (linhas Política de Dados do Usuário, Exclusão de conta, UGC), 7 (linhas Exclusão propagada e Comunidade após excluir a conta), 8 e 10 (decisões 1, 8 e 9) |
| `docs/AppMaternidade/06_ADRs/ADR-006_Comunidade_e_Moderacao.md` | "Recomendação" |
| `docs/AppMaternidade/06_ADRs/ADR-007_Conteudo_Educativo_e_IA.md` | "Recomendação" |
| `docs/AppMaternidade/06_ADRs/ADR-009_Site_Completo_Primeiro.md` | 3 (decisão; a região São Paulo só como plano) |
| `docs/AppMaternidade/03_Arquitetura/Modelo_de_Dados_e_Permissoes.md` | 2, 3, 5 (5.1 e matriz 5.3) e 7 |

**Fontes complementares** (decisão desta tarefa, "Premissas e decisões" 3):

| Fonte | Seções usadas |
|---|---|
| `docs/AppMaternidade/04_Comunidade_Conteudo/Comunidade_e_Moderacao.md` | 6 (regras), 7 (denúncia, bloqueio e silenciar), 9 (tabela de canais oficiais) e 11 |
| `docs/AppMaternidade/04_Comunidade_Conteudo/Desenvolvimento_e_Conteudo.md` | 2, 3.1, a "Consequência para o produto" da 3.2, 7 (só a orientação genérica) e 8 |
| `docs/AppMaternidade/05_Privacidade_Operacao/Privacidade_e_Seguranca.md` | 3, 4, 5, 6, 7, 8 e 10 (a região São Paulo só como plano); a 9 só para registrar o conflito do login |
| `docs/AppMaternidade/00_Inicio/Retomada_Site.md` | "Roteiro do site completo" (acesso por e-mail e senha, dados fictícios, contato pendente) e o item MAT-48a do estado atual (projeto de demonstração `appmaternidade-demo` em `us-east-1`) |
| `docs/AppMaternidade/07_Roadmap/Decisoes_para_Daniel.md` | D4 (idade mínima e público continuam abertos) e D5 (revisor de saúde continua aberto) |

**Para o visual e os padrões de teste:**
- `web/DESIGN.md` da base, inclusive a seção `## Composição` da MAT-44, no alcance do PUB-08;
- `C:/OrchestrationLab/projetos/_staging/appmaternidade/MAT-44/TAREFA.md`, **MAT-44 v4**: glossário, VIS2-02, VIS2-03, VIS2-06, VIS2-07, VIS2-07b e o G9. Toda citação da MAT-44 nesta spec é a v4;
- `C:/OrchestrationLab/projetos/_staging/appmaternidade/MAT-34/TAREFA.md` v2: VIS-06, VIS-08 e VIS-10;
- o código da base em `web/src` (rotas, layout raiz, `conteudo/`, componentes da lista de dependências, testes e `teste/renderizarRota.tsx`).

**Proibido:**
- abrir `C:/OrchestrationLab/projetos/_staging/appmaternidade/MAT-33/analista/`;
- abrir `C:/OrchestrationLab/projetos/_staging/appmaternidade/MAT-44/referencia/` e `MAT-44/trabalho/`;
- buscar a referência visual ou qualquer texto de política de terceiros na internet.

## 3. Escopo

**Pode mexer**, e só nisto:
1. **Arquivos novos da MAT-36:**
   - `web/src/paginas/publicas/`: as 9 páginas, com estes nomes: `ComoFunciona.tsx`, `CuidadoCompartilhado.tsx`, `Desenvolvimento.tsx`, `RegrasDaComunidade.tsx`, `Privacidade.tsx`, `Termos.tsx`, `ExclusaoDeConta.tsx`, `Contato.tsx` e `Sobre.tsx`, mais os testes `*.test.tsx` delas;
   - `web/src/componentes/publicas/`: o cabeçalho, o rodapé, o layout público, o título da aba, a rolagem e o foco, a ilustração nova (se houver) e os testes `*.test.tsx` deles;
   - `web/src/conteudo/publicas.ts`: todos os textos desta tarefa. Motivo: a MAT-48a acrescenta no fim de `textos.ts`, e o teste "os textos movidos são exatamente os aprovados" confere as constantes dele. As páginas não declaram frase em literal (teste A3 de `visual.test.tsx`).
2. **`web/src/rotas.tsx`**, só estes trechos:
   - (a) as linhas de import dos componentes e páginas da MAT-36;
   - (b) no elemento da rota raiz, o componente do título da aba e o da rolagem e foco, montados uma vez ao lado de `<Layout estadoInicial={estadoInicial} />`, sem mudar `Layout.tsx` (PUB-01);
   - (c) a propriedade `handle: { titulo }`, e nada mais, nas rotas que já existem: `index`, `app/hoje`, `app/sessao` e `*`;
   - (d) as 9 rotas novas, dentro do layout público, e a rota `*` dentro do mesmo layout público, para a Página não encontrada ganhar o cabeçalho e o rodapé sem mudar `NaoEncontrada.tsx`.
3. **`web/src/paginas/Inicio.tsx`:** só o `<footer>`, trocado pelo rodapé comum (PUB-03), e o import dele.
4. **`web/src/index.css`:** só um bloco novo no fim, aberto pelo comentário `/* MAT-36: páginas públicas */`, se os utilitários do Tailwind e as classes que já existem não bastarem. Nenhum `@import` novo, porque o teste "importa o Tailwind, os tokens, o tema e só o subconjunto latin das fontes" confere a lista exata.
5. **Testes da base:** só as 4 mudanças do PUB-09, em `web/src/rotas.test.tsx` e `web/src/visual.test.tsx`.

**Fronteira com as tarefas paralelas.** Cada uma pode estar ou não na main no claim. O que estiver lá vale como base. A MAT-36 não mexe nos arquivos que são delas:
- **MAT-37** é dona de `/entrar`, `/criar-conta`, `/recuperar-acesso`, `/redefinir-senha`, `/convite`, `/conta-excluida`, das rotas novas sob `/app/` e de `web/src/rotas/**`, `web/src/dados/**`, `web/src/paginas/conta/**`, `web/src/componentes/conta/**` e `web/src/conteudo/conta.ts`. Se ela estiver na base, as rotas dela trazem `handle.titulo` (a MAT-37 escreve assim), e o mecanismo do título da MAT-36 as atende sem editar nada dela (PUB-01).
- **MAT-48a** é dona do `basename` (`web/src/main.tsx`), do `AvisoDemonstracao`, de `web/src/paginas/NaoEncontrada.tsx`, do fim de `textos.ts`, de `web/src/componentes/ColunaApp.tsx`, de `.github/workflows/pages.yml` e de `web/vite.config.ts`. Com ela na base, vale a premissa 9.
- **MAT-44b** é dona do layout de computador do Hoje e da Sessão, do Voltar na Sessão e da barra inferior (`Hoje.tsx`, `Sessao.tsx`, `ColunaApp.tsx`, `web/src/prototipo/**`). A MAT-36 não mexe nisso e não corrige nada disso.
- **MAT-50** é dona do movimento: a dependência `motion`, os componentes animados e a exceção da VIS-08 da MAT-34. A MAT-36 não importa `motion`, `framer-motion` nem componente animado, e as 10 páginas da MAT-36 não ganham movimento novo. Se a MAT-50 estiver na base, a exceção dela vale só onde ela a pôs, e o Início fica com o movimento que tiver na base. Os testes da base que a MAT-50 tiver mudado valem como estão na base.
- **Arquivos que mais de uma tarefa toca:** `web/src/rotas.tsx` (MAT-36 e MAT-37), `web/src/paginas/Inicio.tsx` (MAT-36 no rodapé, MAT-48a no aviso, talvez a MAT-50), `web/src/index.css` (MAT-36 no bloco do fim, talvez a MAT-50) e `web/src/visual.test.tsx` (MAT-36 na mudança 4 do PUB-09, MAT-37). Cada tarefa toca só o seu trecho, e o líder resolve o conflito textual na integração. A validação desta tarefa é contra a base.
- **Commit de junção** (glossário): o link "Entrar", a troca do TF-06 e do TF-07 e os testes que isso mudar ficam para ele, fora deste cartão (premissa 8).

O worker escreve os textos fora do repositório, em `.oc/textos_MAT-36.md` (a `.oc/` do worktree já está no `.git/info/exclude`), e os passa ao OpenCode. Quem grava os textos em `web/src/conteudo/publicas.ts` é o OpenCode.

**Não pode mexer:**
- o resto do repositório, incluindo `web/index.html` (o `<title>AppMaternidade</title>` fica como está), `web/DESIGN.md`, `web/package.json`, `web/package-lock.json`, `web/PROVENANCE.md`, `docs/`, `scripts/` e `.github/`;
- dentro de `web/src`, tudo o que não está na lista "Pode mexer", em especial `componentes/Layout.tsx`, `paginas/NaoEncontrada.tsx`, `paginas/Hoje.tsx`, `paginas/Sessao.tsx`, `prototipo/**`, `conteudo/textos.ts`, `styles/tokens.css`, `styles/tema.css`, `main.tsx` e `rotas/**`;
- o checkout principal.

**Sem dependência nova** e **nenhum componente de terceiros**. A MAT-36 não importa `lucide-react` (o teste "só NavegacaoInferior.tsx e BotoesRapidos.tsx importam de lucide-react" limita quem importa). O reuso fica limitado a `CartaoEmAndamento`, `SessaoInfo`, aos tokens e aos componentes exportados da MAT-44 (como `Aparelho` e as ilustrações). As miniaturas internas do Início não são reusadas.

**Rede, só pelo worker:**
- `registry.npmjs.org`, só para `npm --prefix web ci`;
- `http://localhost` no navegador de verificação.

O OpenCode não tem rede.

**Proibido:** push, credenciais, link para site externo em qualquer página.

## 4. Critérios de pronto

### PUB-01 Rotas, títulos da aba, transições e estados

As rotas novas ficam no layout público, dentro do layout raiz da base (seção 3, item 2). Cada página pública tem um único `h1`, igual ao texto fixo da tabela.

**Título da aba.** Um único componente da MAT-36, montado uma vez no elemento da rota raiz (seção 3, item 2b), define `document.title` em toda troca de rota. Ele usa o `handle.titulo` da rota casada mais profunda que tem `handle.titulo`; se nenhuma rota casada tem, o título é “AppMaternidade”. O `handle.titulo` guarda o título inteiro da coluna "Título da aba" (por exemplo, “Hoje | AppMaternidade”). A MAT-36 põe o `handle.titulo` em todas as rotas da tabela abaixo; nas rotas `index`, `app/hoje`, `app/sessao` e `*`, que já existem, essa é a única mudança (seção 3, item 2c). Nenhuma página define o título por conta própria. Isso é exceção explícita ao PUB-09: em Início, Hoje e Sessão, o título da aba é a única mudança permitida além do rodapé do Início e da rolagem do PUB-09.

Rotas de outra tarefa que estejam na base (por exemplo, as da MAT-37) ficam com o `handle.titulo` que essa tarefa der; sem ele, com “AppMaternidade”. A MAT-36 não edita essas rotas. Os títulos que faltarem ficam para o commit de junção.

| Página | Rota | `h1` (texto fixo) | Título da aba (texto fixo) |
|---|---|---|---|
| Início | `/` | o da base (constante `PROMESSA`), sem mudança | “AppMaternidade” |
| Como funciona | `/como-funciona` | “Como funciona” | “Como funciona \| AppMaternidade” |
| Cuidado compartilhado | `/cuidado-compartilhado` | “Cuidado compartilhado” | “Cuidado compartilhado \| AppMaternidade” |
| Desenvolvimento e tummy time | `/desenvolvimento` | “Desenvolvimento e tummy time” | “Desenvolvimento e tummy time \| AppMaternidade” |
| Regras da comunidade | `/regras-da-comunidade` | “Regras da comunidade” | “Regras da comunidade \| AppMaternidade” |
| Política de privacidade | `/privacidade` | “Política de privacidade” | “Política de privacidade \| AppMaternidade” |
| Termos de uso | `/termos` | “Termos de uso” | “Termos de uso \| AppMaternidade” |
| Exclusão de conta | `/exclusao-de-conta` | “Exclusão de conta” | “Exclusão de conta \| AppMaternidade” |
| Contato | `/contato` | “Contato” | “Contato \| AppMaternidade” |
| Sobre | `/sobre` | “Sobre o AppMaternidade” | “Sobre \| AppMaternidade” |
| Página não encontrada | qualquer outra rota | “Página não encontrada” (o da base) | “Página não encontrada \| AppMaternidade” |
| Hoje (não é pública) | `/app/hoje` | o da base, sem mudança | “Hoje \| AppMaternidade” |
| Sessão (não é pública) | `/app/sessao` | o da base, sem mudança | “Sessão \| AppMaternidade” |

Nos títulos da aba, a barra vertical é o caractere `|`, com um espaço de cada lado.

**Madrugada.** Ao entrar em qualquer página pública, o estado do protótipo volta a madrugada desligada, pela mesma ação que o Início já usa na base ao montar (Dependências, item 11). Não basta tirar o atributo do `<html>`: ao voltar para o Hoje, o botão “Modo madrugada” está com `aria-pressed="false"` e o `<html>` não tem `data-tema`. Decisão desta tarefa: as páginas públicas não têm modo madrugada.

**Rolagem e foco.** Um único componente da MAT-36, montado uma vez no elemento da rota raiz (seção 3, item 2b), aplica as regras abaixo a toda troca de rota. Os tipos de troca:
- **entrada inicial:** a primeira rota que o roteador mostra;
- **voltar ou avançar:** a troca pelo histórico do navegador (`navigationType` `POP`), depois da entrada inicial. Os links-âncora `<a href="#...">` do cabeçalho do Início, que o navegador trata sozinho, caem aqui;
- **navegação nova:** link ou `navigate` para um caminho (`PUSH` ou `REPLACE`);
- **troca só de âncora:** navegação nova em que só o `#...` muda, na mesma página.

**Precedência:** vale a primeira linha que casar, de cima para baixo. "Âncora válida" é um `#id` que existe na página de destino. `scrollIntoView()` é chamado sem `behavior: 'smooth'` (o teste de estilo da base proíbe rolagem suave). O foco por código usa `focus({ preventScroll: true })`, para não desfazer a rolagem.

| Ordem | Situação | Rolagem | Foco |
|---|---|---|---|
| 1 | Entrada inicial | âncora válida: `scrollIntoView()` no alvo; sem âncora ou âncora inválida: nada | nada |
| 2 | Voltar ou avançar | nada, com ou sem âncora, válida ou não | destino é uma das 10 páginas da MAT-36: o `h1`; outro destino: o da base |
| 3 | Destino é Hoje ou Sessão, de qualquer origem | nada (o da base) | o da base |
| 4 | Troca só de âncora numa página pública | âncora válida: `scrollIntoView()` no alvo; âncora inválida: nada | página da MAT-36 e âncora válida: o `h2` alvo; senão, nada |
| 5 | Navegação nova para uma página pública, de qualquer origem (inclusive Hoje e Sessão) | âncora válida: `scrollIntoView()` no alvo; sem âncora ou âncora inválida: `window.scrollTo(0, 0)` | destino é uma das 10 páginas da MAT-36: o `h2` alvo com âncora válida, o `h1` nos outros casos; destino Início: o da base |

Nas 10 páginas da MAT-36, o `h1` tem `tabindex="-1"`. Nas páginas novas, todo id `secao-...` fica num `h2`, e esse `h2` tem `tabindex="-1"`. O `h1` e os `h2` com `tabindex="-1"` não são alcançáveis por Tab e não ganham contorno visível extra ao receber foco por código.

**Estados.** As 10 páginas da MAT-36 são estáticas: não buscam dados. Estados de carregamento, falha de carregamento, nova tentativa e "sem permissão" não se aplicam. Todas abrem sem login. A rota inexistente mostra a Página não encontrada. Falha técnica global (o site não carregar) fica fora (seção 5).

**Entrar.** A Página não encontrada continua com o link “Voltar ao início” para `/`, e `NaoEncontrada.tsx` não muda. O link para Entrar, previsto no mapa, não entra em nenhuma página desta tarefa: fica para o commit de junção (premissa 8).

### PUB-02 Cabeçalho público

Aparece nas 10 páginas da MAT-36. O Início mantém o cabeçalho da MAT-44, com os links-âncora, sem mudança (decisão desta tarefa, para não mexer no teste 4 da VIS2-06 da MAT-44). Do Início, as páginas novas são alcançadas pelo rodapé. O cabeçalho fica em `web/src/componentes/publicas/` (seção 3).

- Um `<header>` com o nome “AppMaternidade”, que é link para `/`, e um `<nav>` com `aria-label` “Páginas” e estes links, nesta ordem:

| Ordem | Rótulo (texto fixo) | Destino |
|---|---|---|
| 1 | “Como funciona” | `/como-funciona` |
| 2 | “Cuidado compartilhado” | `/cuidado-compartilhado` |
| 3 | “Desenvolvimento e tummy time” | `/desenvolvimento` |
| 4 | “Sobre” | `/sobre` |

- **Página atual:** nas páginas que têm link neste `nav` (Como funciona, Cuidado compartilhado, Desenvolvimento e tummy time e Sobre), esse link, e só ele, tem `aria-current="page"`. Nas outras 6 páginas da MAT-36 (Regras, Privacidade, Termos, Exclusão, Contato e Página não encontrada), nenhum link do cabeçalho tem `aria-current`.
- Em 1440, o cabeçalho tem até 64 px de altura.
- Em 390, os links ficam numa segunda linha e podem quebrar em mais linhas. Cada link tem alvo de pelo menos 44 px nas duas dimensões, com a classe `alvo-toque` da base, sem rolagem horizontal e sem menu recolhível (como a VIS2-02 item 6 da MAT-44).

### PUB-03 Rodapé público

Aparece nas 11 páginas públicas, no lugar do `<footer>` atual do Início. Fica em `web/src/componentes/publicas/` (seção 3). Hoje e Sessão continuam sem rodapé (decisão desta tarefa: a barra fixa da MAT-34 e da MAT-44 não muda; o link para a Privacidade na área logada entra com a MAT-37, na tela Família e conta).

Um `<footer>` com, nesta ordem:
1. um `<nav>` com `aria-label` “Produto” e os links da tabela abaixo;
2. um `<nav>` com `aria-label` “Regras e privacidade” e os links da tabela abaixo;
3. um `<p>` com o TF-13 seguido, dentro do mesmo `<p>`, do `<span data-pendencia="contato">` com o TF-01;
4. a frase da base “Protótipo em construção. Nada aqui é dado real.” (constante `RODAPE`).

| `nav` | Ordem | Rótulo (texto fixo) | Destino |
|---|---|---|---|
| “Produto” | 1 | “Início” | `/` |
| “Produto” | 2 | “Como funciona” | `/como-funciona` |
| “Produto” | 3 | “Cuidado compartilhado” | `/cuidado-compartilhado` |
| “Produto” | 4 | “Desenvolvimento e tummy time” | `/desenvolvimento` |
| “Produto” | 5 | “Sobre” | `/sobre` |
| “Regras e privacidade” | 1 | “Regras da comunidade” | `/regras-da-comunidade` |
| “Regras e privacidade” | 2 | “Privacidade” | `/privacidade` |
| “Regras e privacidade” | 3 | “Termos de uso” | `/termos` |
| “Regras e privacidade” | 4 | “Exclusão de conta” | `/exclusao-de-conta` |
| “Regras e privacidade” | 5 | “Contato” | `/contato` |

**Página atual:** nas 10 páginas que têm link no rodapé (o Início e as 9 novas), esse link, e só ele, tem `aria-current="page"`. Na Página não encontrada, nenhum link do rodapé tem `aria-current`. Em 390, cada link tem alvo de pelo menos 44 px nas duas dimensões, com a classe `alvo-toque`.

O rodapé monta no Início (dentro do contêiner `@container/pagina` dele) e na Página não encontrada (que o teste da base quer sem nenhuma classe com `/pagina`). Por isso o cabeçalho e o rodapé públicos não usam variantes do contêiner `pagina`. Se usarem consulta de contêiner, declaram o próprio contêiner, com outro nome.

### PUB-04 Conteúdo de cada página

Regras para as 9 páginas novas:
- A estrutura segue as definições de "Seção" e "Abertura" do glossário. A página abre com o `h1` e cada seção seguinte com o seu `h2`. As regras do DESIGN.md sobre o topo da página e o campo de aparelhos não valem aqui (PUB-08).
- Os `h2` fora da composição são os textos fixos da tabela da página, nesta ordem, e não há outros `h2` fora da composição. Abaixo de `h2` pode haver `h3`, escritos pelo worker. O `h2` “Em andamento” do `CartaoEmAndamento` em miniatura fica dentro da composição e não conta (glossário, "Dentro da composição").
- Cada `h2` tem pelo menos um parágrafo ou lista escrito pelo worker, que diz o que a coluna "Deve dizer" pede e nada que as fontes da linha não sustentem.
- O tempo verbal e a forma de cada afirmação seguem o PUB-14. Nas tabelas abaixo, tudo é plano, salvo o marcado "(existe)" ou "(vale já)".
- **Tummy time.** No texto do `<main>`, fora dos títulos e dos rótulos de link, a primeira menção de "tummy time" em cada página vem com a explicação em português (glossário: o bebê de bruços, acordado e com um adulto olhando). Na página Desenvolvimento e tummy time, essa explicação fica no parágrafo de apresentação da abertura, que ali é obrigatório.
- As páginas não citam chaves de tarefa (MAT-xx), nomes de decisões (Dx), nomes de arquivo do repositório nem códigos de fonte (F01, [DOC], [HIP]).
- **Tabela de fontes no HANDOFF:** colunas página, lugar, arquivo e seção, uma linha para cada trecho escrito pelo worker. Em "lugar" vai o `h2` da seção; para o texto da abertura (o parágrafo de apresentação, inclusive o de Desenvolvimento), vai “(abertura)”; para o parágrafo ao lado de uma composição, o `h2` da seção seguido de “(composição)”. Os textos fixos do PUB-06 não entram nessa tabela: estão na lista própria do HANDOFF.

**Abertura** (entre o `h1` e o primeiro `h2`, nesta ordem; depois dos itens da tabela, um parágrafo de apresentação escrito pelo worker é opcional, salvo em Desenvolvimento e tummy time):

| Página | Abertura |
|---|---|
| Como funciona | TF-12, logo abaixo do `h1`; depois TF-10 |
| Cuidado compartilhado, Regras da comunidade, Sobre | TF-10 |
| Desenvolvimento e tummy time | TF-10; o parágrafo de apresentação, que explica o termo tummy time |
| Política de privacidade, Termos de uso | o bloco do TF-08; TF-10; TF-09; o `<nav>` “Nesta página” (PUB-05) |
| Exclusão de conta | o bloco do TF-08; TF-10 |
| Contato | o `<span data-pendencia="contato">` com o TF-01, logo abaixo do `h1`; depois TF-10 |

#### Como funciona (`/como-funciona`)

| `h2` | Deve dizer | Fonte |
|---|---|---|
| “Na primeira semana” | o site vai permitir criar a conta, cadastrar o bebê, convidar o outro responsável e fazer os primeiros registros | Visão 5, jornada 1 |
| “De madrugada” | o plano: abrir no escuro, ver a última mamada, iniciar e encerrar com uma mão, com tema escuro de baixo brilho e botões grandes; o protótipo do Hoje já tem o modo madrugada (existe) | Visão 5, jornada 2; Fluxos 1 |
| “Na troca de turno” | o plano: quem chega vai ver os registros desde que saiu, a sessão em andamento e as notas em destaque, sem perguntar | Visão 5, jornada 3; Fluxos 4.7 |
| “Para começar” | o site abre no navegador, sem instalar (existe); o plano: acesso por e-mail e senha, criar a família ou entrar por convite, do bebê só nome ou apelido e data de nascimento, termos e consentimento do bebê em telas separadas. Inclui TF-07 | Fluxos 4.1 e 4.2; Retomada, "Roteiro"; Mapa, linha Entrar; "Premissas e decisões" 2 |
| “Veja as telas do protótipo” | (existe) uma frase e o link com o texto da constante `CHAMADA.link` → `/app/hoje` | Mapa, linha Como funciona |

#### Cuidado compartilhado (`/cuidado-compartilhado`)

| `h2` | Deve dizer | Fonte |
|---|---|---|
| “Cada pessoa com a própria conta” | a intenção: cada adulto vai entrar com a própria conta, sem uma senha da família dividida entre todos | DF-2; Mapa, linha Cuidado compartilhado |
| “Três papéis na família” | a tabela de papéis abaixo; qualquer vínculo vai poder ter validade | Modelo 5.1 |
| “Quem fez cada registro” | cada registro vai mostrar quem fez, e uma sessão vai guardar quem iniciou e quem encerrou; o protótipo já mostra o nome de quem fez (existe) | Modelo 3.2; Fluxos 4.5 |
| “Na passagem de turno” | o plano: notas com destaque para quem chega e a visão "desde que você saiu" | Fluxos 4.7; Visão 6 (RF-07) |
| “Quando alguém para de cuidar” | o plano: o responsável remove o acesso; a pessoa perde o acesso quando o aparelho dela se conectar; o que ela já viu no aparelho sem internet não pode ser apagado na hora; o vínculo com validade vence sozinho | Fluxos 4.10; Modelo 5.1 |

A tabela de papéis é um `<table>` com `<caption>` “Papéis na família”, cabeçalhos de coluna `<th scope="col">` “Papel”, “Para quem é” e “O que vai poder fazer”, e uma linha por papel, com `<th scope="row">` “Responsável”, “Cuidador” e “Observador”. As outras células são do worker, pelo Modelo 5.1. Como é tabela, fica em seção de papel (glossário, "Texto longo").

#### Desenvolvimento e tummy time (`/desenvolvimento`)

| `h2` | Deve dizer | Fonte |
|---|---|---|
| “Tummy time na rotina” | o plano: qualquer cuidador vai poder registrar, com cronômetro ou "fizemos"; (vale já) sempre com o bebê acordado e um adulto olhando | Desenvolvimento 2 e 3.1 |
| “Sem metas e sem comparação” | o site não vai ter meta de minutos, estrelas, sequência de dias nem comparação com outros bebês, e não vai marcar nada como atraso; as fontes de saúde divergem sobre a quantidade, por isso o site não vai fixar número; "ainda não" é resposta neutra | Desenvolvimento 2 e 3.1; consequência da 3.2; DF-3 |
| “De onde vem o conteúdo” | o conteúdo educativo vai ser texto próprio em português; na área logada, cada item vai aparecer com o selo TF-14 enquanto não passar pela revisão de um profissional de saúde; quem vai revisar ainda será definido; cada item vai mostrar a autoria, a revisão pendente, a versão e as fontes; a intenção é não usar IA para responder às famílias | ADR-007, Recomendação; Desenvolvimento 8; Decisões D5; "Premissas e decisões" 4 |
| “Quando procurar um profissional” | só a orientação genérica: em qualquer dúvida ou preocupação com o bebê, procurar o pediatra ou o serviço de saúde. Inclui TF-11. Sem lista de sinais, sem número de telefone e sem nenhuma outra orientação clínica | Desenvolvimento 7 |

O parágrafo de apresentação da abertura explica o termo tummy time (Desenvolvimento 2). A página não mostra quantidade de minutos, atividades por fase nem dado de família, e não tem composição de aparelho. Nenhum texto diz que o conteúdo já foi revisado nem que ele só vai sair depois da revisão (PUB-07, frases proibidas).

#### Regras da comunidade (`/regras-da-comunidade`)

| `h2` | Deve dizer | Fonte |
|---|---|---|
| “Antes de publicar” | o plano: a pessoa vai aceitar as regras antes da primeira publicação; a comunidade vai ser vista só por quem entrou e não vai aparecer em buscadores; nada da rotina do bebê vai para lá sem ação da pessoa e prévia | Comunidade 6; DF-4; Mapa, linha Regras; Visão 6 (RF-12) |
| “As sete regras” | uma frase diz que as regras vão valer quando a comunidade abrir; depois, um `<ol>` com exatamente 7 itens, um para cada regra da seção 6, na mesma ordem e com o mesmo sentido (os itens podem ficar no imperativo) | Comunidade 6 |
| “Denunciar, bloquear e silenciar” | o plano: os 8 motivos de denúncia; o bloqueio vai valer para os dois lados, sem aviso à outra pessoa; vai dar para silenciar pessoa ou palavras | Comunidade 7; Fluxos 4.9 |
| “Como a moderação trabalha” | o plano: ações graduais, aviso ao autor e direito de contestar; quem modera não vai ler dados de família; o horário de atendimento e o prazo de resposta ainda serão publicados | ADR-006, Recomendação; Modelo 2; Fluxos, Questões abertas 4 |
| “Se você precisa de ajuda agora” | (vale já) a comunidade não é atendimento de saúde; a tabela de canais abaixo | Comunidade 6 (último parágrafo) e 9 |
| “Contato para denúncias” | o plano: a denúncia também vai poder chegar por um canal fora da comunidade; o `<span data-pendencia="contato">` com o TF-01 | Pesquisa 5 (linha 1.2); Mapa, linha Regras |

O `h2` “Se você precisa de ajuda agora” tem o id `secao-ajuda-agora`.

A tabela de canais é um `<table>` com `<caption>` “Canais oficiais de ajuda”, cabeçalhos de coluna `<th scope="col">` “Canal”, “Número” e “Quando usar”, e 4 linhas com `<th scope="row">`: CVV (188), SAMU (192), Ligue 180 (180) e Disque 100 (100). O "quando usar" é do worker, pela Comunidade 9. Os números são texto, sem link `tel:`. A página não mostra nenhum post.

#### Política de privacidade (`/privacidade`), rascunho jurídico

| `h2` | Deve dizer | Fonte |
|---|---|---|
| “Quem responde pelos dados” | TF-02; o `<span data-pendencia="encarregado">` com o TF-03; o `<span data-pendencia="contato">` com o TF-01 | Pesquisa 8 (linha Criação de conta) e 2.8; Pesquisa 10, decisões 1 e 8 |
| “Que dados o site vai guardar” | lista por grupo: conta do adulto; família, papéis e convites; bebê (nome ou apelido e data de nascimento); registros de cuidado dos 7 tipos, com horários, notas e autoria; notas de passagem; comunidade (perfil público, tópicos, respostas, denúncias e bloqueios); registros técnicos de acesso; prova de consentimento; token de notificação, só se a pessoa ligar | Modelo 3; Privacidade 3 |
| “O que fica de fora” | a proposta é não pedir CPF, documento nem localização; foto, sexo e peso do bebê ficam fora desta versão | Privacidade 4; Modelo 3.2 |
| “Para que os dados vão servir” | para o cuidado da família e a comunidade funcionarem; a intenção é não vender dados, não ter anúncios, não rastrear entre apps e não usar IA para responder às famílias; análise de uso, se existir um dia, só com consentimento (proposta) | DF-6; Privacidade 4; Pesquisa 2.4 e 8 |
| “Quem vê os dados” | o plano: só quem tem vínculo com a família, conforme o papel; a comunidade não vai ter caminho para a rotina; quem modera não vai ler dados de família | Modelo 2 e 5; Privacidade 5 |
| “Os dados do bebê” | a proposta é tratar o bebê como titular dos dados dele, representado pelo responsável legal; o plano é que só pai, mãe ou responsável legal cadastre o bebê e dê o consentimento, numa tela própria | Pesquisa 2.3 e 2.5; Privacidade 6 |
| “Onde os dados vão ficar” | (existe) TF-15; o plano: na produção, os dados vão ficar no Supabase, na região de São Paulo; alguns serviços podem tratar dados fora do Brasil, e a lista ainda será publicada. Nada nesta seção diz que o site já grava, lê ou envia dados ao banco | Retomada, item MAT-48a e "Roteiro"; ADR-009 3 e Mapa, linha Privacidade, só como plano; Privacidade 10; "Premissas e decisões" 5 |
| “Por quanto tempo” | a proposta é guardar os dados enquanto a família estiver ativa; se a lei exigir guardar algum registro, ele fica pelo prazo legal; os prazos ainda serão definidos | Privacidade 8; Pesquisa 10, decisão 9 |
| “Seus direitos” | o site vai permitir pedir confirmação, acesso, correção e eliminação dos dados e revogar o consentimento; levar os dados para outro serviço ainda está em avaliação, porque depende de regulamentação; o pedido vai ficar na tela Família e conta; link “Exclusão de conta” → `/exclusao-de-conta` | Pesquisa 2.5; Privacidade 7 |
| “Mudanças nesta política” | o plano: mudança de finalidade vai ter aviso destacado e opção de revogar | Pesquisa 8 (linha Mudança de finalidade) |

#### Termos de uso (`/termos`), rascunho jurídico

| `h2` | Deve dizer | Fonte |
|---|---|---|
| “O que é o AppMaternidade” | os quatro pilares, como plano (hoje existe o protótipo de Hoje e Sessão); TF-11 | Visão 2; Fluxos 4.1 |
| “Quem pode usar” | o plano é que só adultos tenham conta, sem conta de criança; TF-04 | Visão 3; Decisões D4 |
| “Sua conta” | o plano: uma conta por pessoa, sem dividir o acesso; acesso por e-mail e senha | DF-2; Retomada, "Roteiro"; "Premissas e decisões" 2 |
| “Família, papéis e convites” | o plano: o responsável convida, muda papel e remove o acesso; só o responsável legal cadastra o bebê | Modelo 5; Privacidade 6 |
| “Comunidade” | o plano: aceitar as regras antes da primeira publicação, com link “Regras da comunidade” → `/regras-da-comunidade`; a moderação vai poder ocultar ou remover; denúncia usada como retaliação também viola as regras | Pesquisa 6 (linha UGC); Comunidade 6 |
| “Excluir a conta” | link “Exclusão de conta” → `/exclusao-de-conta` | Mapa, linha Exclusão |
| “Mudanças nos termos” | só isto: as mudanças nos termos vão ser publicadas nesta página, com a data da mudança. Sem aviso destacado e sem outra regra | decisão desta tarefa (R-B 1, M9) |
| “Contato” | TF-02; o `<span data-pendencia="contato">` com o TF-01 | Pesquisa 5 (linhas 1.5 e 1.6) |

Os Termos não têm lei aplicável, foro nem limite de responsabilidade (seção 5, pendência jurídica).

#### Exclusão de conta (`/exclusao-de-conta`), rascunho jurídico

| `h2` | Deve dizer | Fonte |
|---|---|---|
| “Como pedir” | TF-06 e TF-02; esta página abre sem login (existe); o pedido vai exigir confirmar que a conta é da pessoa, e o jeito de confirmar ainda será definido | Mapa, linha Exclusão e Questões abertas 2; Pesquisa 6 (linha Exclusão de conta) |
| “O que vai ser apagado” | a conta e os dados ligados a ela; posts e respostas da pessoa na comunidade, com "[removido]" nos tópicos de outras pessoas; se for o último responsável, o espaço da família inteiro, depois de oferecer a exportação; se for um cuidador, os dados pessoais saem e a autoria vira um rótulo neutro (proposta, ainda em avaliação) | Comunidade 11; Privacidade 7; Pesquisa 7 |
| “O que pode ficar guardado” | se a lei exigir, alguns registros (de acesso, relatórios de abuso, ordem judicial) podem ficar guardados, separados e com prazo | Comunidade 11; Pesquisa 7 (linha Comunidade após excluir a conta) |
| “Prazo” | TF-05; o plano é que a pessoa receba um comprovante | Mapa, linha Exclusão; Privacidade 7 |
| “Antes de excluir” | o plano: o responsável vai poder exportar os dados da família antes, na tela Família e conta | Visão 6 (RF-13); Privacidade 7 |

#### Contato (`/contato`)

| `h2` | Deve dizer | Fonte |
|---|---|---|
| “Para que serve este canal” | o plano: o canal vai atender suporte, privacidade e denúncia; o TF-01 já está na abertura | Mapa, linha Contato |
| “Em uma urgência” | (vale já) este canal não é atendimento de urgência; SAMU 192 e CVV 188; link “Regras da comunidade” → `/regras-da-comunidade#secao-ajuda-agora` | Comunidade 9 |

#### Sobre o AppMaternidade (`/sobre`)

| `h2` | Deve dizer | Fonte |
|---|---|---|
| “Para quem é” | o plano é começar no Brasil, em português, para mães, pais e outros cuidadores adultos de bebês nos primeiros meses; o público ainda está em avaliação | Visão 3; Decisões D4; DF-7 |
| “O que ele faz” | os quatro pilares (constante `PILARES` da base), cada um em uma frase, como plano; hoje existe o protótipo de Hoje e Sessão | Visão 2; DF-1 |
| “O que ele não faz” | TF-11; a intenção é não ter IA respondendo às famílias, nem anúncios, nem venda de dados | Mapa, linha Sobre; DF-6; Visão 10 |
| “Quem faz” | projeto acadêmico em desenvolvimento (existe); TF-02 | Retomada, "Roteiro"; decisão desta tarefa |

Decisão desta tarefa: nenhuma página publica o nome de uma pessoa como responsável. Isso depende de Daniel (pessoa física ou jurídica, Pesquisa 10, decisão 1) e está na tabela Medida.

### PUB-05 Rascunhos jurídicos

Vale para Política de privacidade, Termos de uso e Exclusão de conta:
- **Aviso.** Logo depois do `h1`, antes do primeiro `h2`, fica um bloco `<div data-aviso="rascunho">` com o TF-08 dentro, e nada mais.
  - O bloco tem borda de pelo menos 1 px na cor da tinta (o token `primary`, pela variável de uso do `tema.css`).
  - O bloco não é campo de cor: não é `<section>` e não tem `data-campo`.
  - O aviso não aparece em nenhuma outra página.
- Na Política de privacidade e nos Termos de uso, depois do aviso vêm TF-10 e TF-09 (Retomada, "Roteiro"), nesta ordem.
- Na Política de privacidade e nos Termos de uso, depois disso, vem um `<nav>` com `aria-label` “Nesta página”, com uma lista de links-âncora, um para cada `h2`, na ordem. Cada `h2` tem id único começando com `secao-` e `tabindex="-1"` (PUB-01, rolagem e foco).
- Sem data de vigência, número de versão ou assinatura: é rascunho.
- **Coluna de leitura.** O `<main>` dos 3 rascunhos tem `data-leitura`. Em 1440, o `max-width` calculado dele fica entre 600 px e 760 px.

### PUB-06 Textos fixos e pendências visíveis

**Textos fixos.** Cada texto entra exatamente como está entre “ ”.

| Código | Texto fixo | Onde aparece | Marcador | Pendência |
|---|---|---|---|---|
| TF-01 | “Canal de contato a definir” | rodapé das 11 páginas públicas; no `<main>` de Contato, Regras (“Contato para denúncias”), Política de privacidade (“Quem responde pelos dados”) e Termos (“Contato”) | `<span data-pendencia="contato">`, com só esse texto | e-mail de contato (Daniel, 05/11: "deixa como pendência") |
| TF-02 | “Responsável pelo AppMaternidade: a definir.” | `<main>` de Política de privacidade, Termos, Exclusão e Sobre | nenhum | quem publica e controla os dados (Pesquisa 10, decisão 1) |
| TF-03 | “Encarregado pelo tratamento de dados: a definir” | `<main>` da Política de privacidade | `<span data-pendencia="encarregado">`, com só esse texto | encarregado (Pesquisa 2.8; Pesquisa 10, decisão 8) |
| TF-04 | “Idade mínima para usar o AppMaternidade: a definir.” | `<main>` dos Termos | nenhum | idade mínima (Decisões, D4) |
| TF-05 | “O prazo da exclusão ainda será definido e publicado nesta página.” | `<main>` da Exclusão | nenhum | prazos de exclusão e retenção (Pesquisa 10, decisão 9) |
| TF-06 | “O pedido de exclusão ainda não pode ser feito por este site. Ele vai ficar na tela Família e conta, para quem entrou na conta.” | `<main>` da Exclusão | nenhum | o pedido real chega com a MAT-37; a troca deste texto é do commit de junção (premissa 8) |
| TF-07 | “Criar conta e entrar ainda não estão disponíveis neste site.” | `<main>` de Como funciona | nenhum | entrar e criar conta chegam com a MAT-37; a troca deste texto é do commit de junção (premissa 8) |
| TF-08 | “Rascunho para avaliação acadêmica; não é documento jurídico final.” | abertura dos 3 rascunhos | `<div data-aviso="rascunho">` (PUB-05) | texto jurídico final |
| TF-09 | “Nesta versão de avaliação, use só dados fictícios.” | abertura da Política de privacidade e dos Termos | nenhum | — |
| TF-10 | “Em construção: algumas funções descritas aqui ainda não estão no ar.” | abertura das 9 páginas novas | `<p data-aviso="construcao">`, com só esse texto | funções ainda não prontas (PUB-14) |
| TF-11 | “O AppMaternidade não faz diagnóstico e não substitui a orientação de um profissional de saúde.” | `<main>` de Desenvolvimento, Termos e Sobre | nenhum | — |
| TF-12 | “As telas mostradas aqui são exemplos com uma família fictícia.” | abertura de Como funciona, logo abaixo do `h1` | nenhum | — |
| TF-13 | “Fale conosco:” | rodapé das 11 páginas públicas, antes do TF-01 | nenhum | — |
| TF-14 | “Rascunho em revisão — não substitui orientação profissional” (com travessão, U+2014) | `<main>` de Desenvolvimento, seção “De onde vem o conteúdo”, como o nome do selo | nenhum | revisor de saúde (Decisões, D5; "Premissas e decisões" 4) |
| TF-15 | “Nesta fase de avaliação, a demonstração roda num projeto Supabase nos Estados Unidos (região us-east-1), só com dados fictícios.” | `<main>` da Política de privacidade, seção “Onde os dados vão ficar” | nenhum | região da produção ("Premissas e decisões" 5) |

Nenhuma página mostra endereço de e-mail, telefone de contato próprio, formulário de contato, link `mailto:` ou `tel:`.

### PUB-07 Limites do texto

"Texto" aqui é o `textContent` de `header`, `main` e `footer`, menos o que está dentro da composição (`[data-aparelho]`). Texto só para leitor de tela conta igual. "Palavra" segue o glossário.
- **Números permitidos (nas 10 páginas da MAT-36):** toda sequência de algarismos é um destes: `3`, `7`, `100`, `180`, `188`, `192`. O `7` é dos tipos de registro (constante `FATOS` da base); o `3` é o de "Lia, 3 meses", se aparecer; os outros são os canais oficiais da Comunidade 9. **Única exceção:** o nome da região `us-east-1`, só dentro do TF-15. Nenhum minuto, horário, prazo, porcentagem, data ou artigo de lei em algarismos. Quantidades por extenso ("sete regras", "oito motivos", "três papéis") não contam como algarismo. Vale também para os parágrafos ao lado das composições.
- **Frases proibidas (nas 10 páginas da MAT-36), sem distinção de maiúsculas:** `comprovad`, `cientificamente`, `clinicamente`, `garantimos`, `melhor app`, `recomendado por`, `revisado por profissional`, `antes de ser publicad`, `só sai depois`.
- **Sem endereço (nas 11 páginas):** nenhum caractere `@` no texto e nenhum `href` que comece com `mailto:` ou `tel:`.
- **Sem link externo (nas 11 páginas):** todo `href` começa com `/` ou `#`.
- **Tamanho do parágrafo (nas 9 páginas novas):** cada `<p>` do `<main>`, fora da composição, tem até 120 palavras.
- **Linguagem sem cobrança:** sem metas, pontos ou rankings como algo que o site faz (Fluxos 1). Conferido no G7 e pelo revisor.

### PUB-08 Linguagem visual (reuso da MAT-44)

- **Tokens:** só os que já existem. Componentes usam só as variáveis de uso do `tema.css` (`--cor-*`). Valem sem exceção os limites da MAT-44 (VIS2-03) e os proibidos de `web/src/estilo.test.ts`: `gradient(`, `blur`, `backdrop-filter`, `shadow-` com desfoque, `scroll-behavior: smooth`, `scroll-snap`, imagem raster; o movimento do VIS-08 da MAT-34 (sem a exceção da MAT-50, seção 3); as fontes da base.
- **Estilo novo:** utilitários do Tailwind e classes que já existem; o que faltar vai no bloco do fim de `web/src/index.css` (seção 3, item 4), sem arquivo de CSS novo.
- **Valem da MAT-44 (VIS2-02):** cada campo de cor ocupa a largura inteira da área de conteúdo, com a margem lateral do layout e nenhuma margem interna extra (item 1); as molduras de aparelho ficam sobre campo de cor (item 2).
- **Alcance do `web/DESIGN.md`, seção `## Composição`:** as regras sobre o campo de aparelhos ("sem texto dentro do campo") e sobre o topo da página ("um campo de aparelhos, sem título grande acima") valem só para o Início. Nas páginas novas, a página abre com o `h1` e cada seção seguinte com o seu `h2` (PUB-04). A regra "o texto longo nunca fica em cima do campo" vale nas páginas novas pela divisão do glossário ("Texto curto e texto longo"): cada campo de cor tem só texto curto (até 60 palavras fora da composição e dos títulos, sem lista nem tabela), e o texto longo fica nas seções de papel. O resto da seção (proporções, ilustrações, ritmo de papel e campo) vale como guia visual, no que não contradiz esta spec.
- **Largura de leitura (glossário):** nas 9 páginas novas, cada `<p>` do `<main>`, fora da composição, tem linha de até 70ch e até 120 palavras (PUB-07).
- **Sequência:** em todas as 9 páginas novas, nunca há mais de 2 campos de cor seguidos sem uma seção de papel entre eles, contando a abertura.
- **Miniaturas:** cada composição de aparelho segue a definição do glossário (moldura `Aparelho`, só `CartaoEmAndamento` e `SessaoInfo` em modo miniatura, dados fixos de `MINIATURAS`), sem nenhuma alteração nesses componentes. O parágrafo ao lado descreve o que a composição mostra sem citar horário nem número fora da lista do PUB-07.
- **Como funciona:** pelo menos 2 campos de cor; pelo menos 2 composições de aparelho, pelo menos uma de celular, com `CartaoEmAndamento` ou `SessaoInfo`; ao lado de cada composição, um `<p>` visível que descreve o que ela mostra; pelo menos 1 ilustração.
- **Cuidado compartilhado:** pelo menos 2 campos de cor; pelo menos 1 composição de aparelho com `CartaoEmAndamento`, na seção do `h2` “Na passagem de turno”, com um `<p>` visível ao lado; pelo menos 1 ilustração.
- **Desenvolvimento e tummy time:** pelo menos 1 campo de cor e pelo menos 1 ilustração; nenhuma composição de aparelho.
- **Sobre:** pelo menos 1 campo de cor e pelo menos 1 ilustração (a página está no G6).
- **Regras e Contato:** pelo menos 1 campo de cor cada.
- **Rascunhos jurídicos:** só seções de papel, sem `data-campo`, sem composição de aparelho e sem ilustração; a coluna de leitura do PUB-05.
- **Ilustrações:** no máximo **1** nome novo de `data-ilustracao` somando as 10 páginas. Com os 5 da MAT-44, o produto fica com até 6, dentro do limite do teste global de `web/src/estilo.test.ts`, que não muda. A ilustração nova fica em `web/src/componentes/publicas/` e segue a VIS2-02 item 3 da MAT-44 (adultos e bebês em cenas de cuidado, traço na cor da tinta, preenchimento chapado com cores dos tokens, decorativa). As outras ilustrações das páginas são os componentes da MAT-44 reaproveitados. Todo `<svg>` novo é uma ilustração com `data-ilustracao` (o teste global exige). Nenhuma imagem raster.

### PUB-09 Comportamento preservado e asserções que mudam

- Hoje (`/app/hoje`) e Sessão (`/app/sessao`) não mudam: nem comportamento, nem texto, nem estrutura. A única exceção é o título da aba do PUB-01.
- No Início, mudam só o `<footer>` (PUB-03), o título da aba (PUB-01) e a ida ao topo ao chegar por navegação nova sem âncora (PUB-01, linha 5 da precedência). O cabeçalho, a composição, a geometria e o foco da base ficam, inclusive o que a MAT-48a e a MAT-50 tiverem posto, se estiverem na base. O Início não é medido pela definição "Ao lado" desta spec (B2 da R-B 1).
- As asserções de comportamento e de texto da suíte da base não mudam. Mudanças permitidas, só estas, no mesmo commit da mudança que as exige:
  1. a asserção do rodapé do Início passa a conferir o rodapé comum, e continua conferindo a frase “Protótipo em construção. Nada aqui é dado real.” e o link “Início” → `/`;
  2. seletores dos testes da rota inexistente, se o cabeçalho e o rodapé mudarem a contagem de links ou de landmarks. O `h1` e o link “Voltar ao início” continuam conferidos;
  3. em `web/src/rotas.test.tsx`, no teste "o Início traz os quatro pilares e o link para o Hoje", o seletor dos pilares (`screen.getByText(pilar)`) passa a buscar dentro da lista de pilares do Início, com `within(...)`. Motivo: o rodapé novo também tem o texto “Cuidado compartilhado”. A asserção (`.className` contém `etiqueta`) não afrouxa, e nenhuma outra linha do teste muda;
  4. em `web/src/visual.test.tsx`, no teste "encontra as páginas", a lista esperada ganha os caminhos das páginas novas (`paginas/publicas/ComoFunciona.tsx` e as outras 8 da seção 3), cada um no commit que cria a página, e nada mais muda no teste. Motivo: a igualdade exata da lista quebra com qualquer página nova em `paginas/`, e as páginas ficam ali para continuar sob o teste A3 (nenhuma frase de interface em literal).
- **Regras fechadas da base que limitam o código novo** (não mudam; o código da MAT-36 se ajusta a elas):
  - "só NavegacaoInferior.tsx e BotoesRapidos.tsx importam de lucide-react" e "o movimento é só em CSS: motion e framer-motion não estão no package.json nem são importados" (`visual.test.tsx`): sem `lucide-react`, `motion` ou `framer-motion` nos arquivos novos;
  - "importa o Tailwind, os tokens, o tema e só o subconjunto latin das fontes" (`estilo.test.ts`): nenhum `@import` novo;
  - "os textos movidos são exatamente os aprovados" e o teste A3 (`visual.test.tsx`): `textos.ts` não muda, e as páginas tiram todo texto de `conteudo/publicas.ts`;
  - "as telas logadas e a rota inexistente não usam o contêiner da página" e o detector de variantes sem contêiner (`layout.test.tsx`): o cabeçalho e o rodapé públicos não usam o contêiner `pagina` (PUB-03);
  - "G3-1: alvo de toque de 44 px" (`layout.test.tsx`): links e botões fora de parágrafo com a classe `alvo-toque`;
  - "toda exportação do produto é importada por outro arquivo" (`exportacoes.test.ts`).
- Se uma asserção da base for incompatível com o que esta spec manda (e não com uma escolha do código novo), o worker para com `kanban_block` (`kind="capability"`), com `causa: especificacao` no comentário, sem mudar a asserção.
- O HANDOFF lista cada mudança de seletor e de asserção, com o motivo. Qualquer outra asserção que falhe é defeito do código novo.

### PUB-10 Acessibilidade

- Cada página pública tem um `header`, um `main` e um `footer`; os `nav` têm `aria-label` distintos.
- Tudo o que se alcança por Tab segue a ordem do DOM, que segue a ordem visual, com foco visível pelo token `focus`. O `h1` e os `h2` com `tabindex="-1"` ficam fora do Tab (PUB-01, rolagem e foco).
- Todo link fora de parágrafo (glossário; inclui links em `<li>` e em célula de tabela) tem alvo de pelo menos 44 px nas duas dimensões. Links dentro de `<p>` seguem a exceção do WCAG 2.5.8.
- **Ampliação**, em 3 verificações separadas (nunca as duas formas ao mesmo tempo), nas 11 páginas públicas:
  1. fonte raiz em 200%, em 390;
  2. fonte raiz em 200%, em 1440;
  3. zoom do navegador em 200%, em 1440.

  Em cada uma, nada é cortado nem fica sobreposto.
- Em 390, nenhuma página tem rolagem horizontal (`scrollWidth` ≤ 390).
- Tabelas com `<caption>` e `<th scope>`; listas como `<ul>` ou `<ol>`.

### PUB-11 Testes novos (o OpenCode escreve, o worker roda)

Todos em `npm --prefix web run test`, em arquivos `*.test.tsx` de `web/src/paginas/publicas/` e `web/src/componentes/publicas/`, usando o `renderizarRota` da base. Onde o teste diz "fora da composição", ele ignora tudo dentro de `[data-aparelho]`.

1. **Rotas e títulos:** cada rota da tabela do PUB-01 tem um único `h1` igual ao texto fixo e o `document.title` da tabela. Como o jsdom não lê o `index.html`, o título é conferido depois de chegar à rota por navegação: cada rota é aberta a partir de `/sobre`, e o Sobre a partir de `/`. O título do Início é conferido navegando de `/sobre` para `/`. `/rota-inexistente` mostra a Página não encontrada. A função que escolhe o título, chamada com rotas casadas sem nenhum `handle.titulo`, devolve “AppMaternidade”; com duas rotas casadas que têm `handle.titulo`, devolve o da mais profunda.
2. **Seções:** em cada uma das 9 páginas novas, os filhos diretos do `<main>` são só `<section>`; a primeira tem o `h1` e nenhum `h2` fora da composição; cada outra tem exatamente um `h2` fora da composição; os `h2` fora da composição são exatamente os da tabela do PUB-04, na ordem. Em Cuidado compartilhado, o teste confere também que o `h2` “Em andamento” existe só dentro do `[data-aparelho]`.
3. **Rodapé:** nas 11 páginas públicas, os 10 links do PUB-03 com os `href` exatos; o `<p>` com o TF-13 e o `[data-pendencia="contato"]` com o TF-01; a frase da base. Nas 10 páginas com link no rodapé, exatamente um link do rodapé tem `aria-current="page"`, o da página; na Página não encontrada, nenhum. Hoje e Sessão não têm o rodapé.
4. **Cabeçalho:** nas 10 páginas da MAT-36, o link “AppMaternidade” → `/` e os 4 links do PUB-02. Em Como funciona, Cuidado compartilhado, Desenvolvimento e tummy time e Sobre, exatamente um link do cabeçalho tem `aria-current="page"`, o da página; nas outras 6, nenhum.
5. **axe:** no container de cada uma das 11 páginas públicas, com as regras da base (sem `color-contrast`), nenhuma violação.
6. **Aviso de rascunho:** nas 3 páginas, o `div[data-aviso="rascunho"]` com o TF-08, sem `data-campo`, antes do primeiro `h2` (`compareDocumentPosition`); nas outras 8 páginas públicas, ausente.
7. **Pendências e textos fixos:** cada texto fixo do PUB-06 (TF-01 a TF-15) aparece nos lugares da coluna "Onde aparece". Onde a coluna diz `<main>`, a busca fica dentro do `<main>`; onde cita uma seção, dentro da seção daquele `h2`. TF-01 e TF-03 são conferidos pelo marcador (`[data-pendencia="contato"]` e `[data-pendencia="encarregado"]`).
8. **Sem endereço:** nas 11 páginas, nenhum `@` no texto e nenhum `href` com `mailto:` ou `tel:`.
9. **Números, frases e parágrafos:** as regras do PUB-07 nas 10 páginas da MAT-36, com a exceção de `us-east-1` só dentro do TF-15; nas 9 páginas novas, nenhum `<p>` do `<main>` fora da composição passa de 120 palavras, contadas pela regra do glossário.
10. **Links internos:** todo `href` que começa com `/` nas 11 páginas leva a uma rota que não é a Página não encontrada; todo `href` com `#` aponta para um id existente e único na página de destino.
11. **Índice:** na Privacidade e nos Termos, o `nav` “Nesta página” tem um link para cada `h2`, na ordem.
12. **Composição:** as contagens do PUB-08 (`section[data-campo]` filhos diretos do `<main>`, com token válido definido em `tokens.css`, e a regra de sequência; `[data-aparelho]` com `inert` e `aria-hidden="true"`; `[data-ilustracao]` com `aria-hidden="true"`); em cada `section[data-campo]` filho direto do `<main>`, o texto fora da composição e dos títulos tem até 60 palavras e não há `<ul>`, `<ol>` nem `<table>` fora da composição; nos 3 rascunhos, nenhum `[data-campo]`, `[data-aparelho]` ou `[data-ilustracao]`, e o `<main>` com `data-leitura`; no máximo 1 nome de `data-ilustracao` que não está entre os 5 da MAT-44.
13. **Madrugada:** para cada uma das 10 páginas da MAT-36, partindo de `/app/hoje`: clicar em “Modo madrugada” (fica `aria-pressed="true"` e o `<html>` com `data-tema="madrugada"`), navegar para a página (o `<html>` fica sem `data-tema`) e voltar para `/app/hoje` (o botão está com `aria-pressed="false"` e o `<html>` sem `data-tema`).
14. **Rolagem**, com `window.scrollTo` e `Element.prototype.scrollIntoView` simulados, uma verificação por linha da precedência do PUB-01:
    - linha 1: abrir o roteador já em `/regras-da-comunidade#secao-ajuda-agora` chama `scrollIntoView` no alvo; abrir já em `/regras-da-comunidade#secao-que-nao-existe` não chama `scrollTo` nem `scrollIntoView`;
    - linha 2: voltar (`navigate(-1)`) de uma página pública para outra não chama `scrollTo`; navegar para `/regras-da-comunidade#secao-que-nao-existe`, depois para `/sobre`, e voltar não chama `scrollTo` nem `scrollIntoView` na volta;
    - linha 3: navegar de `/app/hoje` para `/app/sessao` não chama `scrollTo`;
    - linha 4: na Privacidade, clicar num link do índice “Nesta página” chama `scrollIntoView` no `h2` alvo e não chama `scrollTo` com o topo;
    - linha 5: clicar num link do rodapé de uma página pública para outra chama `scrollTo` com o topo; navegar para `/regras-da-comunidade#secao-ajuda-agora` não chama `scrollTo` com o topo e chama `scrollIntoView` no `#secao-ajuda-agora`; navegar para `/regras-da-comunidade#secao-que-nao-existe` chama `scrollTo` com o topo e não chama `scrollIntoView`; navegar de `/app/hoje` para `/regras-da-comunidade#secao-ajuda-agora` chama `scrollIntoView` no alvo e não chama `scrollTo` com o topo.
15. **Aviso de construção:** nas 9 páginas novas, o `[data-aviso="construcao"]` com o TF-10, antes do primeiro `h2`; no Início e na Página não encontrada, ausente.
16. **Foco**, com `document.activeElement`, uma verificação por linha da precedência:
    - linha 1: na entrada inicial, com ou sem âncora, o foco não é movido;
    - linha 2: voltar (`navigate(-1)`) para uma página da MAT-36 deixa o foco no `h1` dela, mesmo quando a URL da volta tem âncora;
    - linha 4: na Privacidade, clicar num link do índice deixa o foco no `h2` alvo;
    - linha 5: navegar de uma página pública para cada uma das 10 páginas da MAT-36 deixa o foco no `h1`, que tem `tabindex="-1"`; navegar para `/regras-da-comunidade#secao-ajuda-agora` deixa o foco no `h2` `#secao-ajuda-agora`; navegar de `/app/hoje` para essa mesma âncora também; navegar para uma âncora que não existe deixa o foco no `h1`; navegar de uma página pública para `/` não muda o foco da base.

### PUB-12 Portões

O worker sobe `npm --prefix web run dev` e captura em `http://localhost:5173`. As capturas ficam em `.oc/capturas/`.

**As 22 combinações do G3:** as 11 páginas públicas, em 390 × 844 e em 1440 × 900, no tema claro. **Página inteira:** das 9 páginas novas, também em 390 e em 1440, com a altura igual ao `scrollHeight` (`.oc/capturas/inteira/`), para o G9. **Ampliação:** além delas, as 3 verificações separadas do PUB-10 nas 11 páginas (33 verificações), registradas à parte.

**Medição no navegador.** O worker registra em `.oc/medicao.json` e no HANDOFF, nas 22 combinações:
- `scrollWidth` em 390;
- a altura do cabeçalho público em 1440, nas 10 páginas da MAT-36;
- em 390, o tamanho de cada link fora de parágrafo (cabeçalho, rodapé, índice e links em `<li>` ou em célula de tabela);
- para cada `section[data-campo]` filho direto do `<main>` das páginas novas: o `backgroundColor` calculado contra o valor do token, a contagem de palavras do texto curto (glossário) e a caixa (`getBoundingClientRect()` somado à rolagem), que o líder usa para recortar os blocos do G9;
- a sequência de seções (campo ou papel) das 9 páginas novas;
- só nas páginas novas: as caixas de cada `[data-aparelho]` e do `<p>` ao lado, em 390 e em 1440, contra a definição de "Ao lado". O Início fica fora desta medição e continua com as regras da MAT-44;
- nas 9 páginas novas, a largura da caixa de cada `<p>` do `<main>` fora da composição, contra 70ch (70 vezes a largura do caractere `0` na fonte do parágrafo);
- nos 3 rascunhos: o `max-width` calculado do `<main>` em 1440, e a largura e a cor da borda do aviso contra o token `primary`.

Qualquer valor fora do PUB-02, PUB-03, PUB-05, PUB-08 ou PUB-10 reprova o G3.

**Páginas do G6 (4):** Como funciona, Cuidado compartilhado, Desenvolvimento e tummy time e Sobre. Os 3 rascunhos jurídicos passam só por G3, G4, G5 e G7.

| Portão | Passa quando |
|---|---|
| G3 | Com o `axe-core` de `web/node_modules` no navegador, as 22 combinações dão 0 violação séria ou crítica. Teclado, foco (PUB-01), alvos, movimento reduzido e as 3 verificações de ampliação passam, e a medição fica dentro dos critérios. |
| G4 | O `omh-ai-slop-cleaner` roda no diff e não deixa achado aberto. |
| G5 | O `omh-design-quality-gate`, com a linha de base `web/DESIGN.md` da base (no alcance do PUB-08), não acha nada bloqueante nas 11 páginas. |
| G6 | O `omh-award-bar-score` (UI 40%, UX 30%, inovação 30%) dá **pelo menos 8,0 em cada uma das 4 páginas do G6**, em 390 claro; em Como funciona e Cuidado compartilhado, também em 1440. **Pela regra da MAT-44 v4 (VIS2-07), aprova só com duas notas independentes:** a do revisor, que carrega `omh-award-bar-score` e não vê a nota do worker, e a do leitor cego que o líder lança na integração. Vale a menor das duas, ambas precisam de ≥ 8,0 e a diferença entre elas não passa de 1,0. A nota do worker só guia o laço visual (PUB-15). |
| G7 | Todos os textos que o worker escreve passam pelo `humanizer` e pelo `marketing-copy-editing` antes de ir ao OpenCode. Os textos fixos desta spec não mudam. |

**Correção funcional** (regra da MAT-44 v4, VIS2-07):
- O worker roda todos os portões mesmo quando o `check` falha depois do primeiro run, a menos que o build não suba.
- As falhas do `check` e os achados de G3, G4 e G7 viram, juntos, **uma** correção funcional na mesma sessão do OpenCode, com o teste da variação antes de cada achado.
- Se algum desses ainda falhar depois dela, o worker para com `kanban_block` (`kind="capability"`), com os achados. Sem segunda correção funcional.
- G5 e G6 não entram nesta cota. Eles têm o laço visual do PUB-15, que começa depois da correção funcional (ou logo depois do primeiro run, se ela não for preciso).

**Evidência do SHA final.** Toda evidência do HANDOFF é do SHA final (glossário). Cada captura e o `.oc/medicao.json` registram o SHA em que foram tirados.
- Se a correção funcional ou uma iteração do laço visual mudou `web/src` depois de uma rodada de portões, o worker refaz no HEAD novo, antes da entrega: o `check`, as 22 capturas e as de página inteira, as 33 verificações de ampliação, a medição, o axe do G3, o G4 no diff inteiro (`<base>..HEAD`) e o G7 dos textos que mudaram.
- Se o G3 ou o G4 refeito reprovar, o defeito entra na próxima iteração do laço visual, se ainda houver; sem iteração sobrando, `kanban_block` (`kind="capability"`), com os achados.
- Evidência de um SHA anterior ao final não vale como aprovação.

**G9 (sala limpa e marca), do líder.** Os controles da MAT-44 v4 (VIS2-07, G6-estrutura e G9), um por um. Roda no SHA final, assim que o HANDOFF chega, antes da integração. Se falhar, o cartão volta com `causa: implementacao`. Só o líder vê a lista de proibidos, a referência e as saídas. O líder confere:
1. a lista de proibidos da especificação da MAT-33, aplicada às linhas adicionadas do diff, inclusive no lockfile, com 0 achados;
2. que nenhuma imagem raster foi adicionada;
3. que `web/package.json`, `web/package-lock.json`, `tokens.css`, `tema.css` e as fontes são os da base (`git diff --quiet <base> <sha> -- <arquivos>`);
4. **matiz (VIS2-03):** como `tokens.css` fica igual à base (item 3), o resultado da regra de matiz aprovado na MAT-44 continua valendo, e recalcular dá o mesmo valor. Se o item 3 mostrar qualquer mudança em `tokens.css`, o G9 reprova sem recálculo;
5. **página inteira:** `py -3.12 -I -B <pasta da replica-diff>/imgdiff.py <ref> <nossa> --out <TRAB>/comparacao_MAT-36/<nome>.png --json`, em modo layout, de cada uma das 9 páginas novas inteiras (`.oc/capturas/inteira/`) contra os recortes emendados da referência da MAT-44 (em 1440, `desktop_03` a `desktop_23`; em 390, `celular_04` a `celular_15`, sem a sobreposição). Cada par precisa dar nota **abaixo de 75**. `TRAB` é a pasta de trabalho da MAT-44, fora do worktree. `--mode pixel` é proibido;
6. **blocos:** cada `section[data-campo]` filho direto do `<main>` das 9 páginas novas que tem composição de aparelho ou ilustração, recortado da captura de página inteira pela caixa da medição, em 1440 e em 390, contra a fatia da referência com o padrão de bloco equivalente da seção `## Composição` do `web/DESIGN.md` (campo de aparelhos, campo de ilustrações, campo de janela ou dupla de campos), escolhida pelo líder, no mesmo viewport e no mesmo modo layout. Cada par precisa dar **abaixo de 90**. Entre 75 e 89, o líder registra o que é diferente no bloco;
7. uma inspeção lado a lado das capturas das 10 páginas da MAT-36 contra as fatias equivalentes, em que nenhum logotipo, ilustração, texto ou composição é reconhecível como da referência.

### PUB-13 Commits

- **Autor:** `Daniel Macedo <danielmacedosilva11@gmail.com>`.
- **Mensagem:** em português, no presente, começando pelo verbo com maiúscula, com até 72 caracteres na 1ª linha.
- **Um commit por passo real**, sempre com `npm --prefix web run check` passando. O worker divide o diff do OpenCode por caminho, nesta ordem, e cada página entra com os testes dela (2, 6, 7, 11 e 15, no que toca a página) e com a parte da mudança 4 do PUB-09 que ela exige:
  1. rotas, títulos da aba, madrugada, rolagem, foco, cabeçalho e rodapé públicos, com as mudanças permitidas 1, 2 e 3 do PUB-09;
  2. Como funciona e Cuidado compartilhado;
  3. Desenvolvimento e tummy time, Regras da comunidade, Contato e Sobre;
  4. Política de privacidade, Termos de uso e Exclusão de conta;
  5. testes transversais (1, 3, 4, 5, 8 a 10, 12 a 14 e 16 do PUB-11);
  6. a correção funcional;
  7. as iterações do laço visual (um commit por iteração que mudou código).

  Quando a divisão quebraria o `check` (por exemplo, um link do rodapé para uma rota que ainda não existe, ou uma constante exportada sem uso), o worker junta os passos e registra o motivo.
- **Verificação final:** `node scripts/verificar-commits.mjs <base>..HEAD` sai com 0.

### PUB-14 Plano, intenção e aviso de construção

**O que existe.** Para esta spec, existem só: o Início, a Página não encontrada e o protótipo de Hoje e Sessão, com uma família fictícia e sem salvar nada; o projeto de demonstração no Supabase, em `us-east-1` (TF-15); e o que esta entrega publica (as 9 páginas novas, o cabeçalho e o rodapé públicos). Nos textos, "existe" é só isso. A lista não muda se a MAT-37 ou outra tarefa já estiver na base: a troca de texto que isso pedir é do commit de junção (premissa 8). Todo o resto ainda não existe: conta, entrar, convite, família e papéis, registros reais, notas de passagem, "desde que você saiu", comunidade, denúncia, bloqueio, moderação, conteúdo educativo e sua revisão, exportação, pedido de exclusão, notificações e a guarda de dados de produção.

**Regra única de redação:**
1. **Plano.** O que não existe é escrito como plano, no futuro ("o site vai permitir", "vai mostrar"), nunca no presente como se já funcionasse.
2. **Intenção.** O que as fontes marcam como hipótese ([HIP], "proposta", "a validar", os diferenciais hipotéticos, o público em aberto) é escrito como intenção ("a proposta é", "a intenção é", "ainda em avaliação"), nunca como fato.
3. **Aviso.** Cada página que descreve função ainda não pronta mostra o TF-10 na abertura. As 9 páginas novas descrevem funções ainda não prontas, então todas mostram o aviso (PUB-04, tabela "Abertura"). O Início e a Página não encontrada não o mostram.

**Casos obrigatórios** (vindos da rodada 1, da R-B 1 e da R-B 2; as tabelas do PUB-04 já estão escritas assim):

| Caso | Fonte e situação | Como escrever |
|---|---|---|
| Titular dos dados é o bebê | Pesquisa 2.5, [HIP] | "a proposta é tratar o bebê como titular dos dados dele, representado pelo responsável legal" |
| Portabilidade (levar os dados) | Pesquisa 2.5: depende de regulamentação | "levar os dados para outro serviço ainda está em avaliação, porque depende de regulamentação" |
| Guarda de registros de acesso | Pesquisa 7; a obrigação depende de quem publica (Pesquisa 10, decisão 1, aberta) | "se a lei exigir, alguns registros podem ficar guardados pelo prazo legal"; nunca "a lei exige" |
| "No Brasil, em português" | Visão 3 (proposta); Decisões D4 (público aberto) | "o plano é começar no Brasil, em português"; "o público ainda está em avaliação" |
| DF-1 a DF-7 | Concorrentes, "Diferenciais hipotéticos" | como intenção ("o AppMaternidade quer...", "a intenção é..."), sem comparar com outros apps e sem dizer "o único" |
| Sem CPF, documento e localização | Privacidade 4, [HIP] | "a proposta é não pedir" |
| Foto, sexo e peso do bebê | Modelo 3.2 e Privacidade 4: "fora do MVP" | "ficam fora desta versão"; nunca "nunca pedimos" |
| Dados do bebê no cadastro | Fluxos 4.2; Modelo 3.2 | "nome ou apelido e data de nascimento"; nunca "só apelido" |
| Revisão profissional do conteúdo | Desenvolvimento 8; Decisões D5 (aberta); "Premissas e decisões" 4 | "na área logada, cada item vai aparecer com o selo TF-14 enquanto não passar pela revisão de um profissional de saúde; quem vai revisar ainda será definido"; nunca "revisado por profissional" e nunca "só sai depois da revisão" |
| Onde os dados ficam | Retomada, item MAT-48a (demonstração em `us-east-1`); ADR-009 3 (São Paulo); "Premissas e decisões" 5 | o ambiente de hoje pelo TF-15; São Paulo só como plano da produção; nunca "os dados ficam em São Paulo" e nunca que o site já grava, lê ou envia dados ao banco |

Conferido pelo teste 15 (aviso), pelo teste 7 (TF-14 e TF-15), pelo G7 e pelo revisor (redação).

### PUB-15 Processo visual (auditoria de UI, 05/11/2026)

Valem aqui, sem mudança, três regras da MAT-44 v4 (`_staging/appmaternidade/MAT-44/TAREFA.md`):
- **Skills no OpenCode.** A 1ª linha de todo prompt do OpenCode (lançamento, correção funcional e cada iteração do laço) manda carregar `make-interfaces-feel-better` e `ui-ux-pro-max-local-web`. O recibo sem evento `skill` dessas duas não é aceito.
- **Laço visual (VIS2-07b).** G5 e G6 têm um laço próprio, de **até 3 iterações** na mesma sessão do OpenCode, separado da correção funcional do PUB-12. Cada iteração:
  1. o worker captura as 4 páginas do G6 (390; Como funciona e Cuidado compartilhado também em 1440) e roda o G5 nas 11 páginas;
  2. monta o manifesto de defeitos com `omh-visual-qa` (carregada por `skill_view`);
  3. dá a nota por eixo com `omh-award-bar-score`, só para guiar;
  4. passa os checklists da `make-interfaces-feel-better` e da `ui-ux-pro-max-local-web`;
  5. o próximo prompt do OpenCode leva os **5 piores defeitos**, com página, região e o que mudar, sem as notas nem o Aceite;
  6. teste da variação só para defeito com regra testável; defeito só estético se confere na captura seguinte.

  O laço termina quando a nota do worker chega a 8,0 em cada uma das 4 páginas do G6 e o G5 não tem achado bloqueante. Se depois da 3ª iteração isso não acontecer, o worker para com `kanban_block` (`kind="capability"`), com as notas e os defeitos que sobraram. O HANDOFF traz, por iteração, as notas, os 5 defeitos e o que mudou. Depois da última iteração que mudou código, vale a regra "Evidência do SHA final" do PUB-12.
- **Composição.** As 3 direções não se refazem: a direção é a escolhida na VIS2-00 da MAT-44, registrada no `web/DESIGN.md`. As páginas novas seguem o alcance do DESIGN.md definido no PUB-08.

1º passo do worker depois do claim: `omh-frontend` (contrato de sistema visual, matriz de rotas e estados, roteiro de QA; mapa em `appmaternidade-delivery/references/mapa-skills.md`). Skills do cartão: `omh-frontend`, `opencode-executor`, `claude-design`, `make-interfaces-feel-better`, `omh-visual-qa`, `omh-award-bar-score`, `humanizer` e `marketing-copy-editing`.

## 5. Fora de escopo

- Entrar, criar conta, recuperar acesso, convite, Família e conta e o pedido real de exclusão (MAT-37).
- O link "Entrar" nas páginas públicas e a troca do TF-06 e do TF-07 (commit de junção, premissa 8).
- Hoje, Sessão e o resto da área logada, salvo o título da aba (PUB-01); o layout de computador do Hoje e da Sessão, o Voltar na Sessão e a barra inferior (MAT-44b).
- O `basename` do roteador e o aviso de demonstração (MAT-48a).
- Movimento e animações (MAT-50).
- Conteúdo educativo revisado, atividades por fase e quantidades de tummy time (MAT-39 e revisor profissional).
- Comunidade e posts (MAT-40).
- Endereço de contato, nome do responsável, encarregado, idade mínima e prazos: pendências da tabela Medida.
- **Pendência jurídica:** lei aplicável, foro e limite de responsabilidade nos Termos de uso. Ficam de fora até haver texto jurídico final.
- Indexação por buscadores (Mapa, Questões abertas 3) e o funcionamento de rotas diretas no GitHub Pages, inclusive o acesso direto a `/exclusao-de-conta` (MAT-48, tabela Medida).
- Estados de carregamento e falha técnica global do site: as páginas são estáticas (PUB-01, estados).
- Mudança de tokens, de `web/DESIGN.md`, de fontes e de dependências.
- Deploy e push.

## 6. Execução

`código: opencode claude-agent/sonnet#high` · receita: contrato, "Execução do código".

- **edit:** `web/src/paginas/publicas/**`, `web/src/componentes/publicas/**`, `web/src/conteudo/publicas.ts`, `web/src/rotas.tsx`, `web/src/paginas/Inicio.tsx`, `web/src/index.css`, `web/src/rotas.test.tsx` e `web/src/visual.test.tsx`, cada um só no trecho da seção 3.
- **bash:** as entradas de `opencode_bash` do `projetos/appmaternidade.toml` vigente na base, rodadas da raiz:
  - `npm --prefix web run typecheck`
  - `npm --prefix web run lint`
  - `npm --prefix web run test`
  - `npm --prefix web run build`
  - `npm --prefix web run check`
  - `node --test scripts/verificar-commits.test.mjs`
  - e os git de leitura do contrato.

  Se a base ainda não tiver as variantes `npm.cmd`, o worker repete o desvio aceito na MAT-34 e na MAT-44 (as mesmas entradas com `npm.cmd`) e registra no HANDOFF.

**Ordem:**
1. Claim: o worker grava o SHA da main, confere `git merge-base --is-ancestor 80d6c4f HEAD` e reconfere a lista "Dependências de nome da MAT-44". Se algo faltar, `kanban_block` (`kind="dependency"`). Registra quais das tarefas paralelas (MAT-37, MAT-48a, MAT-44b e MAT-50) estão na base.
2. `npm --prefix web ci` e `npm --prefix web run check` na base, para ver que ela passa.
3. Leitura das fontes da seção 2.
4. Textos: o worker escreve `.oc/textos_MAT-36.md`, com os textos de cada seção do PUB-04, os parágrafos ao lado das composições e a tabela de fontes, seguindo o PUB-14; passa tudo pelo G7.
5. Lançamento do OpenCode. Pelo contrato (passo 2), o prompt leva o Objetivo, o Escopo e a lista bash, **sem o Aceite**: nada de portões, notas, medição, matriz nem lista de verificações. O comportamento a construir entra como Objetivo. A 1ª linha é a das skills (PUB-15). O prompt leva:
   - objetivo e escopo, com a lista "Pode mexer" e a fronteira da seção 3;
   - o que construir, tirado do PUB-01 ao PUB-11 e do PUB-14 e escrito como objetivo: rotas, títulos da aba pelo `handle.titulo`, madrugada, a tabela de precedência da rolagem e do foco, cabeçalho, rodapé, estrutura das seções, composições, texto curto nos campos, avisos, as mudanças 1 a 4 do PUB-09, as regras fechadas da base do PUB-09 e os testes do PUB-11, sem os critérios de aprovação;
   - a tabela de textos fixos do PUB-06 e os textos fixos das tabelas e listas do PUB-01 ao PUB-05;
   - os textos do passo 4;
   - as definições do glossário (as trazidas da MAT-44, dentro da composição, seção, abertura, seção de papel, coluna de leitura, ao lado, link fora de parágrafo, palavra, texto curto e texto longo, largura de leitura);
   - a lista bash;
   - a instrução de não ler nenhum caminho fora do worktree.
6. Recibo.
7. `check` e portões (G3 a G7, com a medição).
8. Uma correção funcional (PUB-12), se preciso.
9. Laço visual de até 3 iterações (PUB-15), se preciso.
10. Evidência do SHA final (PUB-12), se o passo 8 ou o 9 mudou `web/src`.
11. Divisão em commits.
12. Entrega.

## 7. Entrega

**HANDOFF:**
- o SHA da main no claim, o resultado da conferência das dependências e quais tarefas paralelas estavam na base;
- `executor: opencode`, `oc_session`, `oc_receipt`, o modelo e o esforço observados, e `model_check.ok`;
- os commits e o SHA final;
- a tabela de fontes (página, lugar, arquivo e seção; PUB-04);
- os textos fixos do PUB-06, cada um com as páginas onde aparece;
- G3 a G7 no SHA final, com a medição, as 3 verificações de ampliação, as notas por eixo do G6 nas 4 páginas do G6 e, em cada uma, o eixo de nota mais baixa; o SHA de cada evidência;
- a correção funcional (achados e testes da variação) e o registro de cada iteração do laço visual (notas, 5 defeitos e o que mudou);
- as mudanças de seletor e de asserção da base (só as 4 do PUB-09);
- os exits de `npm --prefix web run check`, de `node --test scripts/verificar-commits.test.mjs` e de `node scripts/verificar-commits.mjs <base>..HEAD`;
- `git diff --name-only <base>..HEAD`, contido na lista "Pode mexer" da seção 3.

Depois, `kanban_request_review(reviewer="revisor-appmaternidade")`, com estas frases:
- "Se devolver, ponha a causa no metadata (`causa`) e na 1ª linha do comentário: `causa: especificacao | implementacao | teste | ambiente | criterio_novo`."
- "Carregue `omh-award-bar-score` e, **sem olhar a nota do worker**, dê a sua nota G6 nas 4 páginas do G6 (Como funciona, Cuidado compartilhado, Desenvolvimento e tummy time e Sobre) pelas capturas em `.oc/capturas/` (aprovar exige ≥ 8,0 em todas), confira cada seção dos 3 rascunhos contra a tabela de fontes do HANDOFF e diga se algum texto promete resultado clínico, descreve como pronto o que ainda não existe, afirma como certo o que a fonte deixa em aberto ou mostra um endereço de contato."

O G9 é do líder (PUB-12) e roda antes da integração.

## 8. Proibido ao worker

- `memory`, `skill_manage`, `delegate_task`, `claude -p`, `codex exec`, e `opencode` fora do `oc_run.py`.
- Escrever em `web/src` fora do fallback.
- Mexer fora da lista "Pode mexer" e da fronteira da seção 3 (arquivos da MAT-37, da MAT-48a, da MAT-44b e da MAT-50, `basename`, `Layout.tsx`, `NaoEncontrada.tsx`).
- Escrever no checkout principal.
- `kanban_complete` do próprio cartão.
- Push.
- Abrir `MAT-33/analista/`, `MAT-44/referencia/` ou `MAT-44/trabalho/`, ver a lista de proibidos do G9, ou buscar a referência.
- Rede fora do registro npm e do `localhost`.
- Instalar ou atualizar pacote (`npm i`, `npm update`).
- Inventar contato, nome de responsável, encarregado, prazo ou número que as fontes não trazem.

## Matriz de cobertura

O cartão é único, `[impl] MAT-36`. Executor: `lider-appmaternidade` + OpenCode. Revisor: `revisor-appmaternidade`.

| Critério | Verificação |
|---|---|
| PUB-01 | testes 1, 13, 14 e 16; foco no G3 |
| PUB-02 | teste 4 e medição do G3 |
| PUB-03 | teste 3 e medição do G3 |
| PUB-04 | testes 2 e 7, tabela de fontes no HANDOFF, revisor |
| PUB-05 | testes 6, 11 e 12 e medição do G3 |
| PUB-06 | testes 3, 7 e 8 |
| PUB-07 | testes 8, 9 e 10, G7, revisor |
| PUB-08 | teste 12, medição do G3, G5, G6, G9 |
| PUB-09 | `check` e a lista de mudanças de seletor e asserção |
| PUB-10 | teste 5, medição, ampliação e G3 |
| PUB-11 | `check` |
| PUB-12 | HANDOFF no SHA final, capturas e G9 do líder |
| PUB-13 | `verificar-commits` |
| PUB-14 | testes 7 e 15, G7, revisor |
| PUB-15 | eventos `skill` no recibo e registro das iterações no HANDOFF |

## Medida

| Pendência | Cartão | Tipo | Já no clarify? | Custo |
|---|---|---|---|---|
| E-mail de contato do site: as páginas mostram o TF-01 | MAT-48 ou decisão de Daniel | decisão de Daniel (05/11: "deixa como pendência") | sim | troca de 1 texto fixo quando decidir |
| Nome de quem responde pelo AppMaternidade (pessoa física ou jurídica): as páginas mostram o TF-02 | MAT-48 ou decisão de Daniel | decisão de Daniel (Pesquisa 10, decisão 1) | sim | troca de 1 texto fixo quando decidir |
| Encarregado pelo tratamento de dados: a Privacidade mostra o TF-03 | MAT-48 ou decisão de Daniel | decisão de Daniel (Pesquisa 10, decisão 8) | não (achado da rodada 1) | troca de 1 texto fixo quando decidir |
| Idade mínima: os Termos mostram o TF-04 | MAT-48 ou decisão de Daniel | decisão de Daniel (D4, aberta) | sim | troca de 1 texto fixo quando decidir |
| Prazos de exclusão e de retenção: a Exclusão mostra o TF-05 | MAT-48 ou decisão de Daniel | decisão de Daniel (Pesquisa 10, decisão 9) | sim | troca de 1 texto fixo quando decidir |
| Revisão profissional do texto de saúde: Desenvolvimento diz que o conteúdo da área logada vai aparecer com o selo TF-14 e fica só com a orientação genérica em “Quando procurar um profissional” | MAT-39 ou decisão de Daniel | pendência de revisão (D5, aberta) | não (achado da rodada 1) | revisão do texto da página quando houver revisor |
| Acesso direto a `/exclusao-de-conta` no GitHub Pages (o Google Play exige o link funcionando) | MAT-48 | requisito de publicação | não (achado da rodada 1) | rotas diretas no Pages |
| Região dos dados: a Privacidade mostra o TF-15 e São Paulo como plano; o texto muda quando a produção for para São Paulo | MAT-48 | divergência de fonte ("Premissas e decisões" 5) | não (achado da R-B 1) | troca de 1 texto fixo e de 1 parágrafo da Privacidade |
| Link "Entrar" e troca do TF-06 e do TF-07 quando entrar e excluir a conta existirem | commit de junção do líder | fronteira entre tarefas (premissa 8) | não (achado da R-B 1) | 1 link, 2 textos fixos e os testes 1, 4 e 7 no que mudar |

## Decisões pendentes do líder

| # | Ponto | Recomendação | Decisor | Precisa do Daniel? |
|---|---|---|---|---|
| 1 | A MAT-37 v1 ainda põe o link "Entrar" em `NaoEncontrada.tsx` ("Trechos em arquivos compartilhados", item 2), contra a premissa 8, e cria `web/src/paginas/conta/**` sem autorizar a mudança no teste "encontra as páginas" de `visual.test.tsx`, que vai quebrar como quebraria aqui (R-B 2, M1) | Na próxima versão da MAT-37: tirar o item 2 (o link vai para o commit de junção) e autorizar a mesma mudança 4 do PUB-09, com os caminhos dela | líder | não |
| 2 | A D5 (`Decisoes_para_Daniel.md`) diz "sem revisor, o conteúdo não pode ser publicado"; a premissa 4 (e a MAT-39) publicam o conteúdo da área logada com o selo TF-14 | Manter o selo. O conflito já está na tabela da MAT-39 (item 1); se Daniel vetar, mudam só o TF-14 e a seção “De onde vem o conteúdo”, sem bloquear este cartão | Daniel | sim, já registrado na MAT-39 |

## Mudanças da v1 para a v2

| Achado | Correção |
|---|---|
| M1 (título da aba) | Um único mecanismo na camada de rotas define `document.title` em todas as rotas, pela tabela do PUB-01 (Início “AppMaternidade”, Hoje e Sessão com título próprio). Exceção explícita no PUB-09. O teste 1 confere o Início navegando de `/sobre` para `/` |
| M2 (madrugada) | Ao entrar numa página pública, o estado do protótipo volta a madrugada desligada, pela ação que o Início já usa. O teste 13 confere `aria-pressed="false"` ao voltar ao Hoje |
| M3, M5 (proposta e tempo verbal) | PUB-14 novo: o que não existe é plano, hipótese é intenção, e o aviso TF-10 fica nas 9 páginas novas. Tabela com os casos citados (titular, portabilidade, registros de acesso, "no Brasil, em português", DF-1 a DF-7). Tabelas do PUB-04 reescritas assim; teste 15 |
| M4 (G6 nos rascunhos) | O G6 passa a Como funciona, Cuidado compartilhado, Desenvolvimento e Sobre. Os rascunhos ficam com G3, G4, G5 e G7. O Sobre ganha pelo menos 1 ilustração no PUB-08, porque entrou no G6 |
| M6 (aviso como campo de cor) | O aviso de rascunho é um `div` com borda na cor da tinta e o TF-08, sem `data-campo` (PUB-05; teste 6; medição da borda) |
| M7 (seção) | Glossário: seção é filho direto `<section>` do `<main>`; abertura sem `h2`; cada `h2` abre uma seção; seção de papel é a sem `data-campo`. O teste 2 confere a estrutura |
| M8 (coluna de leitura) | O `<main>` dos rascunhos tem `data-leitura`, com `max-width` entre 600 e 760 px em 1440 |
| M9 (pendência de contato) | O TF-01 vai em `<span data-pendencia="contato">`; nos testes de Regras, Privacidade e Termos, a busca fica dentro do `<main>` (teste 7) |
| M10 (afirmação sem fonte) | Saiu "inclusive de quem não tem conta" de “Contato para denúncias” |
| M11 (encarregado) | TF-03 na Privacidade, com `data-pendencia="encarregado"`; linha nova na Medida; Pesquisa 2.8 e decisão 8 nas fontes |
| M12 (promessas fortes) | "nome ou apelido"; "foto, sexo e peso ficam fora desta versão"; `h2` “O que fica de fora”; CPF, documento e localização como proposta |
| M13 (saúde sem revisor) | Saiu "revisado por profissional" (agora frase proibida no PUB-07). “De onde vem o conteúdo” diz que vai haver revisão antes de publicar; “Quando procurar um profissional” fica só com a orientação genérica, sem lista clínica. Pendência de revisão na Medida |
| M14 (estado das miniaturas) | As composições usam o estado fixo das miniaturas do Início sem alteração; os parágrafos ao lado não citam horário nem número fora da lista (PUB-08 e PUB-07) |
| M15 (nomes não citados) | Lista única "Dependências de nome da MAT-44", que o líder confere contra a main ao criar o cartão |
| M16 (prompt × contrato) | O prompt leva Objetivo, Escopo e lista bash, sem o Aceite: o comportamento vai como objetivo, sem portões, notas, medição, matriz nem lista de verificações |
| M17 (faixa) | Faixa grande, com S1, S2 e S3, no cabeçalho |
| Nits 18 a 32 | Rolagem ao topo só entre páginas públicas por navegação nova, âncora com `scrollIntoView`, voltar e avançar no padrão (teste 14 com os 4 casos); Medida com "MAT-48 ou decisão de Daniel"; texto fixo entre “ ” nas tabelas, com a tabela própria TF-01 a TF-13, e aspas retas só como sentido; Objetivo com as 11 capturadas e as 4 do G6; rótulo “Fale conosco:” no mesmo `<p>` do TF-01; título “Sobre \| AppMaternidade”; "restrição limitante" virou "eixo de nota mais baixa"; `caption` e cabeçalhos das tabelas de papéis e de canais; "ao lado" definido (à direita em 1440, abaixo em 390) e medido; Termos sem lei aplicável, foro e limite de responsabilidade, no Fora de escopo como pendência jurídica; TF-12 logo abaixo do `h1` de Como funciona; valem da MAT-44 o campo na largura inteira e a moldura sobre campo de cor; acesso direto a `/exclusao-de-conta` no Pages na Medida (MAT-48); login por e-mail e senha registrado em "Decisões sobre a fonte"; link em `<li>` ou em célula de tabela conta como fora de parágrafo; "texto" do PUB-07 definido como `textContent` |

## Mudanças da v2 para a v3

Achados da R-B 1 (`EXPLIQUE_RB_codex.md`, seção C), corrigidos pelas decisões do líder.

| Achado | Correção |
|---|---|
| B1 (rodapé quebra o teste dos pilares) | PUB-09 ganha a mudança 3: em `web/src/rotas.test.tsx`, o seletor dos pilares passa a buscar dentro da lista de pilares com `within(...)`, sem afrouxar a asserção; nenhuma outra linha do teste muda. Entra no commit 1 do PUB-13; dependência 13 |
| B2 ("ao lado" medido no Início) | A definição "Ao lado" e a medição do G3 valem só para as páginas novas da MAT-36. O Início continua medido pelas regras da MAT-44 e fica fora dessa medição (glossário, PUB-09, PUB-12) |
| M1 (limite de ilustrações) | No máximo 1 ilustração nova; com as 5 da MAT-44, total de até 6, dentro do teste global de `estilo.test.ts`, que não muda (PUB-08, teste 12, dependências 3 e 14) |
| M2 (reuso que não existe na base) | Reuso limitado a `CartaoEmAndamento`, `SessaoInfo`, tokens e componentes exportados da MAT-44 (como `Aparelho` e as ilustrações), com os dados fixos de `MINIATURAS`. As miniaturas internas do Início não são reusadas. Nenhum componente de terceiros; saiu a pasta `terceiros/` das dependências (glossário, seção 3, PUB-08) |
| M3 (regras de composição do DESIGN.md) | As regras sobre campo de aparelhos e topo da página valem só para o Início. Página nova abre com `h1`, seções com `h2`. "Texto longo" = linha de até 70ch e parágrafo de até 120 palavras, medido no G3 e no teste 9 (glossário, PUB-04, PUB-07, PUB-08, PUB-12) |
| M4 (dois limites de correção) | Vale a regra da MAT-44 v4: uma correção funcional (`check`, G3, G4, G7) e, separado, o laço visual de até 3 iterações para G5 e G6 com `omh-visual-qa` (PUB-15); depois disso, `kanban_block`. Saiu a frase "no máximo uma correção" da Execução, que agora tem os dois passos (PUB-12, PUB-15, seção 6) |
| M5 (tarefas paralelas) | Fronteira na seção 3: a MAT-36 toca só o trecho das rotas públicas em `rotas.tsx` e o seu componente de navegação pública, mais a montagem única do título da aba na rota raiz (necessária para o título de Hoje e Sessão); a MAT-37 é dona de `/entrar`, `/app` e `web/src/rotas/<area>.tsx`; a MAT-48a é dona do `basename`; conflito textual fica com o líder na integração. Validação contra a main no claim. Retirar TF-06 e TF-07 é da MAT-37 (PUB-06, PUB-14, Fora de escopo, Medida) |
| M6 (região dos dados) | "Decisões sobre a fonte" 5: a Privacidade diz a verdade do ambiente (demonstração acadêmica, dados fictícios, projeto Supabase nos Estados Unidos, `us-east-1`) e São Paulo como plano da produção. Tabela de fontes ajustada (Retomada, item MAT-48a; ADR-009, Mapa e Privacidade 10 só como plano). Exceção de algarismo só para `us-east-1` nessa seção (PUB-07, teste 9); caso novo no PUB-14; linha nova na Medida |
| M7 (foco) | Ao trocar de página, o foco vai para o `h1` (`tabindex="-1"`, sem contorno visível extra); ao seguir âncora, para o `h2` da seção alvo (PUB-01, PUB-05, PUB-10, teste 16) |
| M8 (G9 parcial) | G9 importado inteiro da MAT-44 v4: busca dos termos proibidos (só o líder vê a lista), `imgdiff` estrutural das 9 páginas novas contra os recortes emendados, com teto 75, e inspeção lado a lado pelo líder (PUB-12, seção 8) |
| M9 (aviso destacado sem fonte nos Termos) | Saiu a regra do aviso destacado dos Termos: “Mudanças nos termos” diz só que as mudanças vão ser publicadas na página, com a data. Na Privacidade, “Mudanças nesta política” fica, porque a Pesquisa 8 (linha Mudança de finalidade) sustenta o aviso destacado para mudança de finalidade |
| N1 (PUB-13 duplicado) | Commits é o PUB-13; Processo visual virou PUB-15, com linha própria na matriz |
| N2 (versão da MAT-44) | Referência única: "MAT-44 v4", no glossário, nas fontes, no G6, no G9 e no PUB-15 |
| N3 (estados não declarados) | PUB-01, "Estados": carregamento, falha, nova tentativa e "sem permissão" não se aplicam, porque as páginas são estáticas; falha técnica global no Fora de escopo |
| N4 (matriz de ampliação) | 3 verificações separadas: fonte raiz 200% em 390 e em 1440; zoom 200% em 1440 (PUB-10, PUB-12, G3) |
| N5 (bordas da rolagem) | Âncora inexistente leva ao topo com foco no `h1`; troca de âncora na mesma página rola e move o foco ao alvo; entrada com âncora rola ao alvo (PUB-01, testes 14 e 16) |
| N6 ("no momento do cartão") | "No momento do cartão" = main no claim (glossário, Base); o PUB-14 separa o que existe na main no claim do que esta entrega publica |
| N7 ("tummy time" sem explicação) | Glossário define o termo; a primeira menção no texto de cada página vem explicada em português; em Desenvolvimento, no parágrafo de apresentação da abertura, que ali é obrigatório (PUB-04) |
| Dependência | O cartão nasce com a MAT-44 na main; no claim, o worker reconfere os arquivos citados e, se algo não existir, faz `kanban_block` (`kind="dependency"`). A lista de dependências usa os nomes reais do worktree da MAT-44, sem número de linha (cabeçalho, dependências, seção 6) |

## Mudanças da v3 para a v4

Achados da R-B 2 (`EXPLIQUE_RB_codex.md`, seção C, sobre a v3), corrigidos pelas decisões do líder de 06/11/2026 e pela leitura do código da main.

| Achado | Correção |
|---|---|
| B1 (o `h2` “Em andamento” da miniatura viola a estrutura) | Glossário novo "Dentro da composição": tudo o que está em `[data-aparelho]` não conta nas regras de estrutura, texto e contagem. "Seção", PUB-04 e teste 2 falam em `h2` "fora da composição"; o teste 2 confere que o “Em andamento” existe só dentro do aparelho. Os campos de cor contam só como filhos diretos do `<main>` (o `SessaoInfo` em miniatura traz um `[data-campo]`) |
| M1 (teste "encontra as páginas" da MAT-44) | Mudança 4 do PUB-09: a lista ganha os caminhos das 9 páginas, cada um no commit da página. As páginas ficam em `web/src/paginas/publicas/`, com nomes fixos, para continuar sob o teste A3. A mesma classe de problema foi aplicada às outras regras fechadas da base, listadas no PUB-09 (lucide-react, motion, `@import` de `index.css`, textos movidos, contêiner `pagina` na 404, `alvo-toque`, exportações). Asserção incompatível com a spec vira `kanban_block` com `causa: especificacao` |
| M2 (TF-06 e TF-07 com a MAT-37 antes) | Decisão do líder (premissa 8): o link "Entrar" e a troca do TF-06 e do TF-07 ficam para o commit de junção do líder (glossário), na integração da segunda tarefa, antes do push. A MAT-36 escreve os dois textos sempre. O PUB-14 fixa a lista do que existe, sem depender da MAT-37 estar na base (seção 3, PUB-01, PUB-06, PUB-14, seção 5, Medida) |
| M3 (título das rotas de outra tarefa) | O mecanismo do título lê o `handle.titulo` da rota casada mais profunda, o mesmo formato que a MAT-37 já usa; sem nenhum, “AppMaternidade”. A MAT-36 põe `handle` só nas rotas da tabela e não edita rotas de outra tarefa; os títulos que faltarem vão para o commit de junção (PUB-01, seção 3 item 2c, teste 1) |
| M4 (fronteira sem a MAT-50) | Seção 3 refeita: lista fechada de "Pode mexer" com pastas próprias (`paginas/publicas/`, `componentes/publicas/`, `conteudo/publicas.ts`) e fronteira com MAT-37, MAT-48a, MAT-44b e MAT-50, cada uma com os arquivos dela. A MAT-36 não importa `motion` nem acrescenta movimento; se a MAT-50 estiver na base, a exceção dela vale só onde ela a pôs. CSS novo só num bloco marcado no fim de `index.css`. Arquivos tocados por mais de uma tarefa listados, com o conflito para o líder |
| M5 ("ligada" a um projeto Supabase) | Decisão do líder (premissa 5): TF-15 novo, “Nesta fase de avaliação, a demonstração roda num projeto Supabase nos Estados Unidos (região us-east-1), só com dados fictícios.”; produção em São Paulo como plano; a seção não diz que o site grava, lê ou envia dados. Exceção de algarismo só dentro do TF-15 (PUB-04, PUB-06, PUB-07, PUB-14, teste 7 e 9) |
| M6 (precedência da rolagem) | Tabela única de precedência no PUB-01 (entrada inicial, voltar ou avançar, destino Hoje ou Sessão, troca só de âncora, navegação nova), com rolagem e foco na mesma linha. Voltar com âncora inválida: nada. Do Hoje para página pública com âncora válida: `scrollIntoView()` e foco no `h2`. Testes 14 e 16 com uma verificação por linha, incluindo os dois casos do parecer; a ida ao topo no Início entra como exceção no PUB-09 |
| M7 ("texto longo" sem classificação) | Glossário "Texto curto e texto longo": em cada campo de cor, até 60 palavras fora da composição e dos títulos, sem lista nem tabela; o resto é texto longo e fica no papel (DESIGN.md e o próprio `Inicio.tsx`: "sobre os campos só há frases curtas"). O limite de 70ch e 120 palavras virou "Largura de leitura". Teste 12 e medição do G3 conferem |
| M8 (G9 "importado inteiro") | G9 com os 7 controles escritos um por um: proibidos, raster, arquivos da base, matiz (tokens iguais à base mantêm o resultado da MAT-44; mudança reprova), página inteira abaixo de 75 e blocos abaixo de 90, recortados pelas caixas dos campos que a medição registra, e inspeção lado a lado. Capturas de página inteira das 9 páginas novas (PUB-12) |
| M9 (validade das evidências) | PUB-12, "Evidência do SHA final": toda evidência é do HEAD entregue e registra o SHA; depois de correção ou iteração que mude `web/src`, o worker refaz `check`, capturas, ampliação, medição, axe, G4 e G7 dos textos mudados; falha vai para a próxima iteração ou `kanban_block`. Passo 10 novo na seção 6; HANDOFF com o SHA de cada evidência |
| N1 (`aria-current` sem link) | PUB-02 e PUB-03 dizem em quais páginas há link atual e que, nas outras, nenhum link do `nav` tem `aria-current`; testes 3 e 4 conferem os dois casos |
| N2 (contagem de palavras) | Glossário "Palavra": trecho separado por espaço em branco com pelo menos uma letra ou um algarismo; hífen não separa; pontuação solta não conta. Vale para o limite de 120 e o de 60 (PUB-07, testes 9 e 12) |
| N3 (rastreio sem `h2`) | Tabela de fontes com a coluna "lugar": o `h2`, “(abertura)” para o texto da abertura, ou o `h2` com “(composição)” para o parágrafo ao lado; textos fixos fora da tabela (PUB-04, seção 7) |
| Decisão do líder: Desenvolvimento | Premissa 4: a página não diz mais que o conteúdo "só sai depois da revisão"; diz que o conteúdo da área logada vai aparecer com o selo TF-14 (o mesmo texto da MAT-39). `antes de ser publicad` e `só sai depois` viraram frases proibidas (PUB-04, PUB-06, PUB-07, PUB-14, Medida). O conflito com a frase da D5 fica nas "Decisões pendentes do líder" |
| Decisão do líder: MAT-44 na main | Premissa 6: a MAT-44 está na main desde `80d6c4f`; a base precisa conter esse commit; as referências ao worktree da MAT-44 saíram, e os arquivos são citados pelo caminho na main, sem número de linha (cabeçalho, glossário, dependências, seção 6) |
| Decisão do líder: sem MAT-37 | Premissa 7: a MAT-36 não depende da MAT-37 e não cria nem edita `web/src/rotas/**` (cabeçalho, seção 3, seção 8) |
| Aviso de demonstração (MAT-48a) | Premissa 9: com a MAT-48a na base, a 404 e o Início mantêm o aviso dela; as 9 páginas novas não o mostram. `NaoEncontrada.tsx` não muda: o cabeçalho e o rodapé chegam pelo layout público no roteador |
| Seção "Decisões sobre a fonte" | Virou "Premissas e decisões", com os itens 1 a 3 iguais, os itens 4 e 5 reescritos pelas decisões do líder e os itens 6 a 9 novos. A v3 não tinha tabela de pendências do líder, então não havia recomendação da v1 para mover |

## Decisões do líder sobre as pendências (06/11/2026)

- A spec v4 está **APROVADA** pelo líder em 06/11/2026. As duas rodadas R-B da faixa média foram feitas e todos os achados foram tratados na v4.
- As 3 escolhas sem fonte direta estão aceitas: até 60 palavras por campo de cor, quem decide a rolagem e o foco é o destino, e o título da aba vem de cada rota.
