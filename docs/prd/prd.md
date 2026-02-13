# Product Requirements Document (PRD)

**Projeto:** GitHub PR Performance Analyzer (Internal Edition)
**Versão:** 2.0 (MVP Corporativo)
**Status:** Em Revisão
**Data:** 12 Fevereiro 2026
**Autor:** Morgan (PM Agent) — Synkra AIOS

---

## Change Log

| Data | Versão | Descrição | Autor |
|------|--------|-----------|-------|
| 08/12/2025 | 1.0 | Versão inicial | John (PM) |
| 12/02/2026 | 2.0 | Revisão completa — reposicionamento employer-side, epics e histórias | Morgan (AIOS) |

---

## 1. Goals & Background Context

### Goals

- Dar ao empregador visibilidade objetiva sobre o que cada desenvolvedor está entregando de fato
- Eliminar o viés subjetivo nos ciclos de performance review de engenharia
- Transformar dados brutos do GitHub em inteligência de desenvolvimento de pessoas
- Ajudar gestores a **incentivar e acelerar a evolução** dos devs, não apenas monitorar
- Reduzir o tempo de preparação de avaliações de performance em 80%
- Criar uma régua única e padronizada de qualidade para toda a organização
- Garantir segurança psicológica: feedback sempre validado por humano antes de chegar ao dev

### Background Context

Enquanto ferramentas como o **dihub.dev** ajudam o desenvolvedor a narrar seu próprio trabalho, existe um gap crítico do outro lado: gestores e empresas que precisam avaliar equipes inteiras com justiça e consistência. Hoje isso é feito manualmente — coletando dados dispersos, dependendo de memória e impressões subjetivas — resultando em avaliações injustas, desmotivação e perda de talentos.

O **GitHub PR Performance Analyzer** resolve isso posicionando-se como uma ferramenta de **People Development Intelligence**: não uma ferramenta de vigilância, mas um instrumento de gestão que transforma o histórico de contribuições em feedback acionável, ajudando gestores a identificar quem está evoluindo, quem precisa de suporte e quem está pronto para o próximo nível.

---

## 2. Personas & Permissões (RBAC)

### 2.1 Super Admin (CEO / CTO)

- **Papel:** Dono do sistema
- **Permissões:**
  - Acesso total (God Mode)
  - Configuração do GitHub System Token
  - Mapeamento de usuários GitHub para cargos internos
  - Visualizar dashboards de toda a organização
  - Gerar relatórios para qualquer pessoa

### 2.2 Engineering Manager (EM / Tech Lead)

- **Papel:** Avaliador direto
- **Permissões:**
  - Gerar relatórios (Draft) para membros da sua equipe
  - **Edição obrigatória:** Capacidade de reescrever/ajustar a análise da IA
  - **Publicação:** Ação explícita de liberar o relatório para o Dev
  - Adicionar contexto de negócio (invisível ao Dev)

### 2.3 Desenvolvedor (IC)

- **Papel:** Avaliado
- **Permissões:**
  - **Read-Only:** Apenas visualiza relatórios finais (Publicados) referentes a si mesmo
  - Não pode gerar relatórios

---

## 3. Métricas de Sucesso

| Métrica | Meta MVP | Como Medir |
|---------|----------|------------|
| Taxa de publicação | 80% dos drafts gerados são publicados em até 48h | `reports` table: `published_at - generated_at` |
| Tempo economizado | Redução de 80% vs processo manual (baseline: ~4h/dev) | Survey com Managers após 30 dias |
| Adoção | 100% dos Managers mapeados geram ≥ 1 relatório no primeiro ciclo | Contagem de `reports` por `manager_id` |
| Qualidade percebida | NPS ≥ 8 dos Managers após primeiro uso | Formulário pós-publicação |
| Critério para V2 | ≥ 3 times usando + ≥ 1 pedido de feature recorrente documentado | Feedback qualitativo |

---

## 4. Fora do Escopo (MVP)

Os seguintes itens foram deliberadamente excluídos do MVP para manter o foco:

- Notificações por email (Dev notificado quando relatório é publicado)
- Integração com Slack / Teams
- Exportação de relatórios em PDF
- App mobile
- Multi-idioma (i18n) — produto em português brasileiro apenas
- Integração com ferramentas de RH (Workday, BambooHR)
- Auto-avaliação pelo Dev
- Comparação entre devs (ranking)
- Análise de qualidade de código (cobertura de testes, sonarqube)

---

## 5. User Journeys

### Fluxo 1: Setup Inicial (Admin)

1. Admin faz login via **GitHub OAuth**
2. Sistema identifica "Primeiro Utilizador" e atribui role `SUPER_ADMIN`
3. Admin insere o **GitHub System Token** (PAT com escopo `repo`) nas configurações
4. Admin acessa "Team Management" e mapeia usuários: Manager / Dev / Ignorar

### Fluxo 2: Ciclo de Avaliação (Manager)

1. Manager seleciona o Dev e o período (ex: `2025-Q4`)
2. **Sistema (Backend):** Busca PRs via GitHub API → filtra irrelevantes → enriquece com reviews/comentários
3. **Sistema (Frontend):** Apresenta preview dos PRs que serão analisados
4. Manager confirma e clica "Gerar Análise"
5. Sistema envia dados para OpenAI `gpt-4o` com feedback de progresso em tempo real
6. Relatório apresentado em modo **Draft** com editor rich text
7. Manager revisa, adiciona contexto de negócio e ajusta se necessário
8. Manager clica em **"Publicar Relatório"** (ação explícita com confirmação)

### Fluxo 3: Recebimento de Feedback (Dev)

1. Dev faz login
2. Dashboard mostra "📋 Novo relatório disponível: [Período]"
3. Dev lê o feedback estruturado e métricas em modo read-only

---

## 6. Requisitos Funcionais

**FR1:** O sistema deve permitir login via GitHub OAuth para todos os usuários.

**FR2:** O primeiro usuário a fazer login é automaticamente designado como `SUPER_ADMIN`.

**FR3:** O Super Admin deve poder cadastrar um GitHub System Token (PAT com escopo `repo`) para acesso a repositórios privados.

**FR4:** O Super Admin deve poder mapear GitHub handles para cargos internos (Manager, Dev, Ignorar).

**FR5:** Apenas usuários explicitamente mapeados (allow-list) podem acessar a plataforma.

**FR6:** O Engineering Manager deve poder selecionar um desenvolvedor e um período para gerar uma análise.

**FR7:** O sistema deve buscar PRs merged/closed via GitHub API (GraphQL v4 / REST v3), filtrando automaticamente PRs de bots e alterações triviais.

**FR8:** O sistema deve enviar dados dos PRs (títulos, descrições, resumo de diffs, comentários de review) para OpenAI `gpt-4o` e receber análise estruturada.

**FR9:** A IA deve classificar o desempenho em exatamente 4 níveis — 🚀 Redefining Standards / 🌟 Exceeding Expectations / ✅ Meeting Expectations / ⚠️ Underperforming — sem notas numéricas.

**FR10:** A IA deve gerar relatório narrativo com: resumo executivo, pontos fortes, áreas de melhoria e recomendações de desenvolvimento para o próximo período.

**FR11:** O relatório gerado deve ser apresentado ao Manager em modo **Draft** com editor rich text para ajustes antes da publicação.

**FR12:** O Manager deve poder adicionar "Contexto de Negócio" ao relatório — campo interno não visível ao Dev.

**FR13:** O Manager deve realizar ação explícita de **"Publicar Relatório"** para que o Dev tenha acesso ao conteúdo.

**FR14:** O Dev deve visualizar apenas seus próprios relatórios **publicados**, em modo read-only.

**FR15:** O Dashboard Executivo (Admin/Manager) deve exibir métricas de tendência por desenvolvedor: Velocity, PR Size, Review Cycle Time.

**FR16:** O sistema deve exibir feedback de progresso em tempo real durante a geração da análise (SSE ou polling), suportando até 90 segundos de processamento.

---

## 7. Requisitos Não-Funcionais

**NFR1:** Relatórios em Draft são visíveis apenas para Admins e o Manager que os gerou — nunca para o Dev avaliado.

**NFR2:** Dados de código enviados à OpenAI devem usar a API com Zero Data Retention (`store: false`), sem retenção de snippets.

**NFR3:** A geração de análise deve suportar timeout de até 90 segundos; a UI deve comunicar o progresso ao usuário durante todo o processo.

**NFR4:** O sistema deve implementar allow-list de acesso: apenas usuários mapeados pelo Admin podem autenticar.

**NFR5:** Toda comunicação via HTTPS; tokens e secrets armazenados como variáveis de ambiente, nunca em código.

**NFR6:** A plataforma deve ser responsiva e funcionar em browsers modernos (Chrome, Firefox, Safari, Edge — últimas 2 versões). Prioridade desktop.

**NFR7:** Relatórios armazenados por até 2 anos. Cache de PRs expira em 30 dias. (Política de retenção de dados — LGPD)

---

## 8. User Interface Design Goals

### Overall UX Vision

A interface deve transmitir **confiança, clareza e humanidade**. O gestor precisa sentir que está usando uma ferramenta de liderança sofisticada — não um painel de vigilância. Tom visual corporativo-moderno: limpo, denso em informação mas sem poluição visual.

### Key Interaction Paradigms

- **Dashboard-first:** Experiência começa com visão geral da equipe
- **Progressive disclosure:** Detalhes do relatório em camadas (resumo → narrativa → métricas)
- **Inline editing:** Manager edita o Draft diretamente na tela
- **Confirmação explícita:** Publicação requer ação deliberada
- **Status sempre visível:** Dev sabe se tem relatórios disponíveis ao fazer login

### Core Screens and Views

| # | Tela | Quem acessa | Propósito |
|---|------|-------------|-----------|
| 1 | Login / OAuth GitHub | Todos | Autenticação |
| 2 | Setup Inicial (onboarding) | Super Admin | Token + mapeamento de equipe |
| 3 | Team Dashboard | Admin / Manager | Visão geral com métricas de tendência |
| 4 | Geração de Análise | Manager | Selecionar dev + período + preview + gerar |
| 5 | Editor de Draft | Manager | Revisar, editar e publicar relatório |
| 6 | Meu Desempenho | Dev | Ver relatórios publicados próprios |
| 7 | Configurações | Admin | Gestão de usuários, token, allow-list |

### Accessibility

**WCAG AA** — padrão corporativo mínimo.

### Branding

Paleta neutra com acentos em azul/índigo. Tipografia sans-serif. Sem animações excessivas.

### Target Platforms

**Web Responsive** — prioridade desktop; funcional em tablets. Mobile não é prioridade para MVP.

---

## 9. Technical Assumptions

### Repository Structure

**Monorepo** — frontend e backend no mesmo repositório.

### Service Architecture

**Serverless dentro de Monorepo:**
- **Frontend:** React + Next.js 14+ (App Router) com Server Components
- **Backend:** Supabase Edge Functions para lógica OpenAI e GitHub API
- **Banco de Dados:** Supabase PostgreSQL com RLS
- **Auth:** Supabase Auth com GitHub OAuth provider
- **Real-time/Progress:** Server-Sent Events (SSE)

### Testing Requirements

**Unit + Integration** — sem E2E automatizado no MVP:
- Testes unitários para lógica de negócio
- Testes de integração para Edge Functions críticas
- Testes manuais para fluxos de UI

### Additional Technical Assumptions

- **GitHub API:** GraphQL v4 (Octokit) como preferência; fallback para REST v3
- **OpenAI:** SDK oficial, modelo fixo `gpt-4o`, `store: false` para Zero Data Retention
- **Linguagem:** TypeScript strict em todo o projeto
- **Estilização:** TailwindCSS + Shadcn/UI + Lucide Icons
- **Deploy:** Vercel (Next.js) + Supabase Cloud
- **Sem i18n no MVP:** produto em português brasileiro apenas

---

## 10. Data Schema (ERD)

```
users
├── id (uuid, PK)
├── github_id (text, unique)
├── github_handle (text)
├── name (text)
├── avatar_url (text)
├── email (text)
├── role (enum: SUPER_ADMIN | MANAGER | DEV | PENDING | IGNORED)
├── created_at (timestamptz)
└── last_login_at (timestamptz)

reports
├── id (uuid, PK)
├── developer_id (uuid, FK → users.id)
├── manager_id (uuid, FK → users.id)
├── period (text: "2025-Q1" | "2025" | "custom")
├── status (enum: draft | published)
├── ai_content (jsonb)          -- output estruturado da IA
├── edited_content (text)       -- markdown editado pelo Manager
├── business_context (text)     -- contexto interno, NÃO visível ao Dev
├── generated_at (timestamptz)
└── published_at (timestamptz, nullable)

pr_cache
├── id (uuid, PK)
├── developer_id (uuid, FK → users.id)
├── period (text)
├── normalized_data (jsonb)
├── fetched_at (timestamptz)
└── expires_at (timestamptz)    -- 30 dias após fetched_at

system_config
├── id (uuid, PK)
├── key (text, unique)          -- ex: "github_system_token"
├── value (text, encrypted)
├── updated_by (uuid, FK → users.id)
└── updated_at (timestamptz)
```

---

## 11. Epic List

| # | Epic | Objetivo |
|---|------|----------|
| 1 | Foundation, Auth & Admin Setup | Infraestrutura, autenticação GitHub OAuth, RBAC e onboarding do Admin |
| 2 | GitHub Integration & PR Ingestion | Integração GitHub API, busca, filtragem e normalização de PRs |
| 3 | AI Analysis Engine & Report Generation | OpenAI integration, prompt engineering, geração com progresso real-time, persistência como Draft |
| 4 | Report Lifecycle, Dev Access & Team Dashboard | Editor Draft, fluxo de publicação, view do Dev e Team Dashboard com métricas |

---

## 12. Epic 1 — Foundation, Auth & Admin Setup

**Goal:** Estabelecer a infraestrutura completa do projeto e garantir que autenticação, controle de acesso por papéis e configuração inicial do Admin estejam 100% funcionais antes de qualquer feature de negócio.

### Story 1.1 — Project Scaffolding & Infrastructure

> *As a developer, I want the project fully scaffolded with all core dependencies configured, so that the team can start building features on a solid, consistent foundation.*

**Acceptance Criteria:**
1. Projeto Next.js 14+ criado com App Router e TypeScript strict mode habilitado
2. TailwindCSS e Shadcn/UI instalados e funcionais com tema padrão aplicado
3. Supabase configurado (cloud) com cliente inicializado
4. Variáveis de ambiente documentadas em `.env.example`
5. Estrutura de pastas definida: `app/`, `components/`, `lib/`, `types/`
6. Página canário `/` funcionando exibindo nome do projeto + status "online"
7. `npm run build` e `npm run lint` executam sem erros

### Story 1.2 — GitHub OAuth & First User Detection

> *As a user, I want to log in using my GitHub account, so that I can access the platform securely without creating a new password.*

**Acceptance Criteria:**
1. Botão "Entrar com GitHub" redireciona para GitHub OAuth corretamente
2. Após autenticação, usuário criado na tabela `users` com `github_handle`, `avatar_url` e `email`
3. Primeiro usuário a fazer login recebe automaticamente papel `SUPER_ADMIN`
4. Usuários subsequentes recebem papel `PENDING`
5. Usuário redirecionado para dashboard correspondente ao seu papel
6. Sessão persiste entre recarregamentos (Supabase Auth session)
7. Logout limpa sessão e redireciona para login

### Story 1.3 — RBAC & Route Protection

> *As a Super Admin, I want access to be controlled by role, so that each user only sees what is relevant to their function.*

**Acceptance Criteria:**
1. Middleware Next.js protege todas as rotas autenticadas
2. Rota `/admin/*` acessível apenas para `SUPER_ADMIN`
3. Rota `/manager/*` acessível para `SUPER_ADMIN` e `MANAGER`
4. Rota `/dev/*` acessível apenas para `DEV`
5. Usuários `PENDING` redirecionados para página "Aguardando aprovação"
6. Tentativa de acesso não autorizado retorna redirect para dashboard correto
7. Hook `useUser()` disponível retornando usuário e papel atual

### Story 1.4 — Allow-list Enforcement

> *As a Super Admin, I want only explicitly mapped users to access the platform, so that sensitive performance data is protected.*

**Acceptance Criteria:**
1. Usuário `PENDING` vê página "Acesso restrito — aguarde mapeamento pelo administrador"
2. Página exibe nome e avatar do usuário GitHub logado
3. Super Admin recebe notificação visual quando há usuários `PENDING`
4. Usuário `PENDING` não acessa nenhuma rota de negócio
5. Após Admin mapear o usuário, papel atualizado imediatamente no banco
6. Próximo login já redireciona para dashboard correto

### Story 1.5 — Admin: GitHub System Token Setup

> *As a Super Admin, I want to configure a GitHub System Token, so that the system can access private repositories on behalf of the organization.*

**Acceptance Criteria:**
1. Página `/admin/settings` exibe campo para inserção do GitHub PAT
2. Token salvo criptografado no Supabase (nunca exposto em texto puro após salvo)
3. Botão "Testar Conexão" valida token via `GET /user` da GitHub API
4. Sistema exige escopo mínimo `repo` — mensagem clara se ausente
5. Token substituído sobrescreve anterior sem deletar primeiro
6. Status do token (configurado / não configurado) visível no dashboard do Admin

### Story 1.6 — Admin: Team Mapping

> *As a Super Admin, I want to map GitHub users to internal roles, so that the system knows who is a Manager, Developer, or should be ignored.*

**Acceptance Criteria:**
1. Página `/admin/team` lista todos os usuários que já fizeram login
2. Admin pode atribuir: `MANAGER`, `DEV`, `IGNORED`
3. Usuários `IGNORED` não conseguem fazer login
4. Mudança de papel aplicada imediatamente
5. Admin pode pesquisar usuários por nome ou GitHub handle
6. Tabela exibe: avatar, nome, GitHub handle, papel atual e data do último login

---

## 13. Epic 2 — GitHub Integration & PR Ingestion

**Goal:** Implementar toda a camada de integração com a GitHub API, desde a configuração do cliente autenticado até a busca, filtragem e normalização dos dados de PRs.

### Story 2.1 — GitHub API Client & Rate Limit Handling

> *As a system, I want a centralized GitHub API client using the System Token, so that all GitHub requests are authenticated, monitored and resilient to rate limits.*

**Acceptance Criteria:**
1. Cliente Octokit instanciado com `GITHUB_SYSTEM_TOKEN` via variável de ambiente
2. Cliente disponível como singleton em `lib/github/client.ts`
3. Rate limit monitorado: se remaining < 100, sistema loga warning
4. Se rate limit atingido, retorna erro descritivo com `reset_at` timestamp
5. Falha de autenticação (401) retorna mensagem orientando Admin a verificar o System Token
6. Testes unitários cobrem: autenticação válida, rate limit warning, rate limit atingido, token inválido

### Story 2.2 — PR Fetching by Developer & Period

> *As an Engineering Manager, I want to fetch all Pull Requests of a developer for a given period, so that I have the raw data needed to generate a performance analysis.*

**Acceptance Criteria:**
1. Função `fetchPRsByDeveloper(githubHandle, startDate, endDate)` em `lib/github/fetch-prs.ts`
2. Busca usa GitHub GraphQL API v4 com paginação automática (limite: 500 PRs)
3. Cada PR retorna: `id`, `title`, `body`, `url`, `mergedAt`, `repository.name`, `labels`, `additions`, `deletions`, `changedFiles`
4. PRs `closed` (não merged) incluídos com flag `status: "closed"`
5. Período aceita: ano completo, trimestre ou datas customizadas
6. Fallback para GitHub REST API v3 se GraphQL falhar, com log de aviso

### Story 2.3 — PR Filtering & Normalization

> *As a system, I want irrelevant PRs automatically filtered out, so that the AI analysis focuses only on meaningful engineering contributions.*

**Acceptance Criteria:**
1. Filtro remove PRs de autores bot (nomes terminados em `[bot]`)
2. Filtro remove PRs com < 5 linhas alteradas E título correspondendo a padrões triviais
3. Filtro configurável em `lib/github/filters.ts`
4. Cada PR normalizado em estrutura `NormalizedPR`
5. Log de auditoria: PRs brutos vs PRs após filtragem
6. PRs filtrados listados separadamente com motivo (transparência)
7. Testes unitários cobrem: PR de bot, PR trivial, PR válido

### Story 2.4 — PR Enrichment (Reviews & Comments)

> *As a system, I want to fetch review comments and decisions for each PR, so that the AI analysis includes qualitative signals beyond code volume.*

**Acceptance Criteria:**
1. Para cada PR normalizado, busca: review comments, review decisions e número de review cycles
2. Dados adicionados à estrutura `NormalizedPR`
3. Diff summary incluído: primeiras 200 linhas por arquivo
4. Total de tokens estimado — se > 80k tokens, aplica truncagem proporcional
5. Busca paralelizada (Promise.all) para reduzir latência
6. Falha no enrichment de um PR não bloqueia os demais (graceful degradation)

### Story 2.5 — PR Preview UI

> *As an Engineering Manager, I want to preview the list of PRs that will be analyzed before generating the report, so that I can confirm the data is correct.*

**Acceptance Criteria:**
1. Página `/manager/analyze` com formulário: seleção de dev + período
2. Lista de PRs filtrados exibida antes de gerar análise
3. Cada item mostra: título, repositório, data de merge, `+adições / -deleções`, labels
4. PRs excluídos em seção colapsável com motivo
5. Contador: "X PRs encontrados · Y excluídos · Z serão analisados"
6. Botão "Gerar Análise" habilitado apenas com ≥ 1 PR para analisar
7. Loading state com skeleton; erro amigável se GitHub API falhar

---

## 14. Epic 3 — AI Analysis Engine & Report Generation

**Goal:** Implementar o coração do produto: integração com OpenAI `gpt-4o`, engenharia de prompt para avaliações justas, feedback de progresso em tempo real e persistência do relatório como Draft.

### Story 3.1 — OpenAI Client & Prompt Engineering

> *As a system, I want a structured prompt that fairly evaluates developer contributions, so that the AI produces consistent, unbiased and actionable performance reports.*

**Acceptance Criteria:**
1. Cliente OpenAI com `OPENAI_API_KEY`, modelo fixo `gpt-4o`, `store: false`
2. System prompt define explicitamente a rubrica de 4 níveis com critérios objetivos
3. Prompt instrui IA a **não** atribuir nota numérica
4. Prompt instrui IA a gerar: (a) classificação, (b) resumo executivo, (c) pontos fortes, (d) áreas de melhoria, (e) recomendações de desenvolvimento
5. Prompt inclui cargo/senioridade do dev como contexto
6. Output definido como JSON estruturado com schema fixo
7. Prompt versionado em `lib/ai/prompts/v1.ts`

### Story 3.2 — Report Generation & Response Parsing

> *As an Engineering Manager, I want to generate an AI-powered performance report, so that I have a structured, objective analysis ready for my review.*

**Acceptance Criteria:**
1. Supabase Edge Function `generate-report` recebe: `developerId`, `period`, `PRs normalizados`, `senioridade`
2. Chamada OpenAI usa prompt da Story 3.1
3. Resposta JSON validada contra schema — campos ausentes disparam erro descritivo
4. Em caso de falha, 1 retry automático com backoff de 5s
5. Se retry falhar, retorna erro estruturado com mensagem amigável
6. Tempo de geração registrado em log
7. Relatório retornado como objeto `ReportDraft` validado

### Story 3.3 — Real-time Progress Feedback

> *As an Engineering Manager, I want to see real-time progress during report generation, so that I know the system is working.*

**Acceptance Criteria:**
1. Ao clicar "Gerar Análise", UI exibe loading com barra de progresso imediatamente
2. Progresso via SSE com etapas: "Buscando PRs..." → "Enriquecendo dados..." → "Analisando com IA..." → "Finalizando..."
3. Cada etapa exibe tempo decorrido em segundos
4. Se > 60s: mensagem "Análise densa — pode levar mais alguns instantes"
5. Timeout de 90s sem resposta: mensagem de erro + botão "Tentar Novamente"
6. Erro em qualquer etapa exibe estado de erro claro
7. UI bloqueia múltiplos cliques durante processamento

### Story 3.4 — Draft Persistence & Generation History

> *As a system, I want generated reports persisted as Drafts, so that Managers can review, edit and publish them at any time.*

**Acceptance Criteria:**
1. Schema criado conforme ERD (seção 10): tabela `reports`
2. Relatório salvo imediatamente como `status: draft`
3. RLS Supabase: apenas Manager que gerou + Super Admins visualizam Drafts
4. Listagem em `/manager/reports` com filtros por dev e período
5. Geração duplicada (mesmo dev + período) alerta Manager antes de sobrescrever
6. Histórico de gerações preservado
7. Migração de banco versionada em `supabase/migrations/` com rollback documentado

---

## 15. Epic 4 — Report Lifecycle, Dev Access & Team Dashboard

**Goal:** Implementar o fluxo completo do ciclo de vida do relatório: edição de Draft, publicação explícita, acesso do Dev e Team Dashboard com métricas de tendência.

### Story 4.1 — Draft Editor & Rich Text Editing

> *As an Engineering Manager, I want to review and edit the AI-generated report before publishing, so that I can ensure the feedback is fair and constructive.*

**Acceptance Criteria:**
1. Página `/manager/reports/[id]/edit` com editor rich text (Tiptap ou Shadcn equivalente)
2. Editor suporta: negrito, itálico, listas bullet/numeradas, títulos H2/H3, citações
3. Conteúdo original da IA preservado — Manager pode ver "Versão original da IA"
4. Auto-save a cada 30 segundos com indicador "Salvo" / "Salvando..."
5. Classificação de nível editável via dropdown — alteração registrada como "ajustado pelo Manager"
6. Campo "Contexto de Negócio" disponível (NÃO publicado para o Dev)
7. Indicador de status sempre visível: `DRAFT · Não publicado`

### Story 4.2 — Report Publishing & Access Control

> *As an Engineering Manager, I want to explicitly publish a report when satisfied, so that the developer only receives human-validated feedback.*

**Acceptance Criteria:**
1. Botão "Publicar Relatório" exige confirmação em modal
2. Ao confirmar, `status` muda para `published` e `published_at` registrado
3. Relatório publicado visível imediatamente para o Dev avaliado
4. Após publicação, banner: "Publicado em [data]"
5. Manager pode "Despublicar" — status volta para `draft`, Dev perde acesso imediatamente
6. RLS garante: Dev acessa apenas `status = published` E `developer_id = seu id`
7. Listagem em `/manager/reports` com badge visual `DRAFT` / `PUBLICADO` e data

### Story 4.3 — Developer Performance View

> *As a Developer, I want to view my published performance reports, so that I can understand my contributions and identify areas for growth.*

**Acceptance Criteria:**
1. Dashboard `/dev/dashboard` exibe banner quando há novo relatório: "📋 Novo relatório: [Período]"
2. Listagem de todos os relatórios publicados, ordenados por data (mais recente primeiro)
3. Cada relatório exibe: período, classificação com ícone, data de publicação
4. Página `/dev/reports/[id]` exibe relatório completo em read-only com rich text
5. Relatório exibe: classificação, resumo executivo, pontos fortes, áreas de melhoria, recomendações
6. Campo "Contexto de Negócio" do Manager **não** é exibido ao Dev
7. Tentativa de acessar relatório de outro Dev retorna 403

### Story 4.4 — Team Dashboard & Velocity Metrics

> *As an Engineering Manager, I want a visual overview of team performance trends, so that I can recognize top performers and proactively support developers who need help.*

**Acceptance Criteria:**
1. Dashboard `/manager/dashboard` com cards de resumo por dev: nome, avatar, classificação do último relatório
2. Gráfico de **Velocity**: PRs merged por mês nos últimos 12 meses
3. Gráfico de **PR Size** médio: média de linhas alteradas por PR ao longo do tempo
4. Gráfico de **Review Cycle Time**: tempo médio entre abertura e merge em dias
5. Filtros: período (3, 6 ou 12 meses) e desenvolvedor individual
6. Biblioteca de gráficos: Recharts — definida em `lib/charts/`
7. Sem dados: estado empty com CTA "Gerar primeira análise"
8. Super Admin vê toda a organização; Manager vê apenas devs da sua equipe

---

## 16. Checklist Results

| Categoria | Status | Observações |
|-----------|--------|-------------|
| 1. Problem Definition & Context | **PASS** | Métricas de sucesso adicionadas (v2.0) |
| 2. MVP Scope Definition | **PASS** | Seção "Fora do Escopo" adicionada (v2.0) |
| 3. User Experience Requirements | **PASS** | Fluxos e UI goals completos |
| 4. Functional Requirements | **PASS** | 16 FRs claros e testáveis |
| 5. Non-Functional Requirements | **PASS** | NFR7 de retenção adicionado (v2.0) |
| 6. Epic & Story Structure | **PASS** | 4 epics + 17 histórias sequenciadas |
| 7. Technical Guidance | **PASS** | Stack com rationale documentado |
| 8. Cross-Functional Requirements | **PASS** | ERD adicionado (v2.0) |
| 9. Clarity & Communication | **PASS** | Documento estruturado e versionado |

**Decisão Final: ✅ READY FOR ARCHITECT**

---

## 17. Next Steps

### UX Expert Prompt

> Revisar o PRD em `docs/prd.md` e criar o documento de arquitetura de UX para o **GitHub PR Performance Analyzer**. Foco nas 7 telas core (seção 8), fluxo de edição de Draft (Story 4.1) e experiência do Dev ao receber feedback (Story 4.3). Stack: Next.js App Router + TailwindCSS + Shadcn/UI.

### Architect Prompt

> Revisar o PRD em `docs/prd.md` e criar o documento de arquitetura técnica para o **GitHub PR Performance Analyzer**. Stack: Next.js 14+ App Router, Supabase (Auth + PostgreSQL + Edge Functions), OpenAI gpt-4o, Octokit. Pontos críticos: RLS para isolamento de dados entre roles, SSE para progresso em tempo real (Story 3.3), truncagem de tokens para PRs densos (Story 2.4) e versionamento de prompts (Story 3.1).
