# AppMaternidade: entrada para agentes

Antes de trabalhar neste repositório, leia `docs/AppMaternidade/00_Inicio/Home.md` e o tema pertinente em `docs/AppMaternidade/`. Confronte com o estado atual do Git antes de agir.

**Produto:** site completo primeiro; Android e iOS vêm depois, por port (ADR-009, em `docs/AppMaternidade/06_ADRs/`). A stack do site está no ADR-009 e o código fica em `web/`.

**Regras de trabalho**
- Este projeto é independente: não reutilize arquitetura, dados nem permissões de outros projetos.
- Esta entrada não autoriza implementação, gasto, publicação nem commit/push por si só. Um pedido explícito do mantenedor delimita o trabalho.
- Preserve as edições locais existentes do mantenedor.
- Não versione segredos nem credenciais (`.env` fica fora do Git; use `.env.example` como modelo).
- Commits seguem `docs/AppMaternidade/00_Inicio/Politica_de_Commits.md`, com o autor configurado do mantenedor e sem coautoria de ferramenta.
- O CI roda a verificação do site (`npm run check` em `web/`), o teste do script de commits e a verificação do banco; rode a verificação do site antes de propor mudanças em `web/`.
