# RH em Portfólio

Projeto HR Tech Portfolio AI: transforme sua experiência em RH em projetos que mostram o futuro do trabalho. MVP em português do Brasil para profissionais de RH, com identidade navy, violeta e teal.

## Recursos e primeiro uso

1. Abra a apresentação e escolha **Começar minha jornada** para explorar a demonstração.
2. Explore os quatro templates fictícios: People Analytics, apoio administrativo ao Recrutamento, Onboarding Digital e Learning Analytics.
3. Crie ou edite um case nas etapas Desafio, Solução e Impacto. Registre problema, contexto, objetivo, hipótese, processo atual, solução, arquitetura, métricas, riscos, resultados e aprendizados.
4. Selecione competências, gere o README do case e copie ou baixe o Markdown.
5. Entre ou crie uma conta por e-mail para guardar perfil, competências e cases no Lovable Cloud. Se solicitado, confirme seu e-mail antes de entrar.
6. Revise o case e confirme **Publicar case** para expor seus campos e o nome do autor. **Tornar privado** retira a publicação. A exclusão exige confirmação.

Inclui dashboard, biblioteca com busca/filtros, perfil editável, mapa de competências autodeclarado, portfólio público e checklist de privacidade. O Mentor AI usa respostas locais pré-definidas: não chama LLM nem envia mensagens a provedores.

## Arquitetura e armazenamento

- React 19, TypeScript, TanStack Start/Router/Query, Tailwind CSS v4 e controles shadcn/ui.
- Rotas em `src/routes`; telas em `src/components`; modelos, validação e Markdown em `src/lib/portfolio.ts`.
- `PortfolioProvider` mantém sessão e consultas da área pessoal. Sem conta, os exemplos e alterações ficam somente na memória da sessão: recarregar descarta as mudanças. Não há persistência local no navegador para cases.
- Lovable Cloud mantém autenticação e PostgreSQL. `profiles` guarda nome, cargo, bio e competências do usuário; `projects` guarda proprietário, título, trilha, etapa, publicação, indicação de dados sintéticos, nome do autor, campos do case e competências.
- Competências são listas nos perfis/cases neste MVP, sem tabelas separadas `skills` ou `project_skills`.
- Políticas por linha restringem edição/exclusão ao proprietário e leitura de perfil ao titular. Leitura pública exige `published=true` e `status=published`. O portfólio público consulta uma função de servidor com cliente anônimo, sem acesso privilegiado.
- Histórico de esquema gerenciado em `drizzle/migrations`; arquivos de integração e tipos gerados não devem ser editados manualmente.

## Execução

Use o Bun e um projeto Supabase ou Lovable Cloud de teste. Copie `.env.example` para `.env` e preencha com os valores do seu próprio ambiente. Para reproduzir o banco em um projeto Supabase vazio, aplique `drizzle/migrations/0000_rh_portfolio_mvp.sql` e habilite a confirmação por e-mail. Se usar o Supabase CLI, copie `supabase/config.example.toml` para `supabase/config.toml` e informe o identificador do seu projeto.

Execute:

```sh
bun install
bun run dev
bun run test --maxWorkers=2
bun run build
```

Configure as variáveis fornecidas pelo ambiente Lovable Cloud: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_PROJECT_ID` e `VITE_SUPABASE_PROJECT_ID`. Aqui constam apenas nomes, nunca credenciais. Não coloque segredos em variáveis `VITE_*`. O MVP não precisa de chave privada de IA.

## Segurança, privacidade e limitações

- Não coletar currículos, dados de candidatos, CPF, dados de saúde ou outros dados sensíveis. O aplicativo possui texto livre: as advertências não são um detector automático desses dados.
- Recrutamento significa apoio administrativo a requisitos e roteiros, nunca ranking, seleção ou decisão sobre pessoas.
- Templates são fictícios. Indicadores e metas são simulados/esperados, não resultados comprovados. Cases reais são autodeclarados e não auditados.
- Publicação é explícita e inclui todos os campos do case e o nome do autor. Cargo e bio não são publicados. Cópias já realizadas por terceiros não desaparecem ao retirar a publicação.
- O MVP não implementa recuperação de senha, exclusão de conta, migração automática dos cases da demonstração para uma conta, uploads ou integrações externas.
- O isolamento dos cases privados foi verificado entre duas contas e sem login. O checklist dentro do app é orientativo. Antes de um lançamento, revise a confirmação de e-mail, a exposição dos campos publicados e a retenção de dados.
- A integração de IA futura deve usar uma função de servidor autenticada, validação, proteção de segredos e supervisão humana. Atualmente não existe chamada a LLM.

## Validação para a DIO

O [registro de validação](VALIDACAO-DIO.md) reúne os testes de cadastro, confirmação de e-mail, persistência, isolamento e segurança na prévia do Lovable. A demonstração usa dados sintéticos.

## Roadmap n8n — não conectado

Eventos futuros: `project.created`, `portfolio.published` e `onboarding.completed`. Antes de ativar: definir payload mínimo sem dados sensíveis, autenticar/verificar o destinatário, implementar idempotência e tratamento de falhas e obter credenciais pelo gerenciamento seguro de segredos. Nenhum webhook ou envio externo está ativo.
