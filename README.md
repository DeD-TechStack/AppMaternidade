# AppMaternidade

Site de rotina do bebê e cuidado compartilhado para famílias. Cada adulto autorizado registra sono, mamada, fralda e tummy time com poucos toques, todos veem o mesmo dia com o nome de quem registrou, e há uma comunidade moderada, separada da rotina privada.

Demonstração publicada: <https://ded-techstack.github.io/AppMaternidade/>

Sem conta, dá para conhecer a página inicial e as páginas Como funciona, Cuidado compartilhado, Desenvolvimento e Comunidade, esta com exemplos fictícios. Os registros da rotina pedem uma conta. A demonstração usa um banco de teste: informe só nomes e datas inventados.

<p>
  <img src="docs/AppMaternidade/imagens/inicio-computador.png" alt="Página inicial no computador: a pergunta “Ela mamou que horas?” e um adulto passando o bebê para outro" width="70%">
  <img src="docs/AppMaternidade/imagens/inicio-celular.png" alt="Página inicial no celular, com o botão Criar conta" width="25%">
</p>

## O que o site faz

- **Rotina:** sete tipos de registro (sono, amamentação, mamadeira, alimentação sólida, fralda, tummy time e observação), sessões com cronômetro, histórico por dia e semana, notas de passagem e lixeira com restauração.
- **Cuidado compartilhado:** conta, família, bebês, convites com papel e prazo de validade, revogação de acesso e autoria em cada registro.
- **Desenvolvimento:** conteúdo para os primeiros meses e acompanhamento de tummy time.
- **Comunidade:** espaços por tema, tópicos e respostas, denúncia, bloqueio e painel de moderação com auditoria.
- **Privacidade:** exportação dos dados e exclusão de conta e de família.
- **Modo madrugada:** tela escura, cronômetro grande e botões maiores para registrar com uma mão.

Android e iOS ficam para depois, como port do site.

## Stack

- **Site (`web/`):** React 19, TypeScript, Vite, Tailwind CSS 4 e React Router 7, com Motion e ícones Lucide. Testes com Vitest, Testing Library e axe-core.
- **Banco (`supabase/`):** Supabase (PostgreSQL com Auth e políticas RLS). O esquema vem em migrações SQL; os testes são pgTAP.
- **Sem banco configurado,** o site roda em modo demonstração, com os dados em memória.

## Estrutura

```text
AppMaternidade/
├── web/                 # Site: código, testes e ativos
├── supabase/
│   ├── migrations/      # Esquema: contas, famílias, convites, rotina e comunidade
│   ├── tests/           # Testes pgTAP (RLS, papéis, convites, rotina, comunidade)
│   ├── seed.sql e seeds/  # Dados de exemplo para o banco local
│   └── config.toml
├── scripts/             # Verificação de commits, montagem do Pages e banco na nuvem
├── docs/AppMaternidade/ # Visão do produto, arquitetura, ADRs e roadmap
├── .github/workflows/   # CI, Pages e migrações na nuvem
└── .env.example         # Variáveis públicas do Supabase usadas pelo site
```

## Como rodar

Requisito: Node 24 e npm. Para o banco local, o Supabase CLI sobe os serviços em contêineres, então também é preciso ter o Docker.

### Site

```sh
cd web
npm ci
npm run dev
```

O servidor de desenvolvimento mostra a URL local no terminal (por padrão `http://localhost:5173/`). Sem configuração, o site abre em modo demonstração.

Para ligar o site a um banco, defina `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (modelo em `.env.example`) no ambiente ou em um `.env` dentro de `web/`. As duas devem ser a URL e a chave pública do projeto; nunca use uma chave privilegiada.

Verificação completa do site (typecheck, lint, build e testes):

```sh
npm run check
```

Também existem `npm run typecheck`, `npm run lint`, `npm run test` e `npm run build` separados.

### Banco local

Na raiz do repositório:

```sh
npm ci
npm run db:start    # sobe o Supabase local
npm run db:test     # testes pgTAP
npm run db:lint     # lint do esquema
npm run db:reset    # recria o banco a partir das migrações e seeds
npm run db:stop
```

Os valores locais de URL e chave saem do `db:start`.

### Política de commits

```sh
node scripts/verificar-commits.mjs <base>..HEAD
node --test scripts/verificar-commits.test.mjs
```

O script confere autor, ausência de merge e de commit vazio e o formato do título (até 72 caracteres, começando por maiúscula).

## CI e publicação

- **CI** (push e pull request): verificação do site em Ubuntu e Windows, teste do script de commits e verificação do banco com Supabase local.
- **Pages:** a `main` publica a demonstração na raiz do site a cada mudança em `web/`.
- **Banco na nuvem:** uma mudança em `supabase/migrations/` na `main` aplica as migrações no projeto Supabase na nuvem.

## Documentação

A pasta `docs/AppMaternidade/` reúne a visão e o escopo do produto, a direção visual, a arquitetura, as decisões (ADRs), a política de privacidade e segurança, o roadmap e as referências de pesquisa.

## Status

Em desenvolvimento. O site já cobre rotina, cuidado compartilhado, desenvolvimento, comunidade e moderação. Ainda não há aplicativos nas lojas.
