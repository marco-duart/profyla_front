# Profyla — Front-end

React 19 + TypeScript + Vite, Stitches (design system escuro com "glass"), React Router 7.

## Rodando

```bash
cp .env.example .env     # ajuste VITE_BASE_URL e as variáveis do login Maaxis (tabela abaixo)
npm install
npm run dev              # http://localhost:5175 (porta fixa: é o retorno cadastrado no login Maaxis)
```

A API (Rails) fica no repositório `profyla_api`. O login é o do Maaxis Core (`maaxis-core-server`): para entrar em desenvolvimento, o Core e a API precisam estar no ar, e o app `profyla-web` precisa estar cadastrado no Core.

## Variáveis de ambiente

| Variável | Para que serve |
| --- | --- |
| `VITE_BASE_URL` | endereço da API do Profyla |
| `VITE_MAAXIS_ISSUER` | endereço do login Maaxis (dev: `http://localhost:3030/oidc`) |
| `VITE_MAAXIS_CLIENT_ID` | identificador do app no Core (`profyla-web`); obrigatória, sem ela o build falha |
| `VITE_MAAXIS_PORTAL_URL` | portal da conta, usado em "Minha conta" (reserva; a API devolve `portalUrl` em `/api/me`) |

## Login e áreas

Não existe mais cadastro nem senha no Profyla: a entrada é o login único da Maaxis (Authorization Code com PKCE, `oidc-client-ts`). Retorno: `<site>/auth/callback`.

- **Entrar / Criar conta grátis** (`/entrar`): o segundo botão abre o login já na aba de cadastro (`screen_hint=signup`).
- **Depois do login**, `GET /api/me` decide a área: candidato (`/candidate/*`), empresa (`/staff/*`) ou plataforma (`/platform/*`, só `platformAdmin`). Com mais de um papel a pessoa escolhe em `/escolher` e o Profyla lembra a última área.
- **Empresas**: a pessoa pode atuar em várias. A empresa em uso vai em `X-Org-Id` nas rotas `/api/company/*` (e `/api/admins/*`); `Authorization: Bearer` vai em todas as rotas que pedem login. Quem ainda não tem empresa vê "Cadastre a sua empresa"; quem tem a empresa na conta Maaxis sem o Profyla vê "Ativar o Profyla para {empresa}".
- **Plano**: a empresa grátis tem 1 processo aberto por vez, sem exportar, sem banco de talentos e sem pedir o DISC aprofundado (chave `profyla.in_depth_disc`). O DISC aprofundado é feito a pedido da empresa: o candidato responde em `/candidate/assessments/in-depth-disc` sem ver o resultado, e o relatório fica na ficha dele (`/staff/candidates/:id`) só para a empresa que pediu. Sem o plano, os relatórios que a empresa já tem continuam abrindo. Ao bater nesses limites (`403 PLAN_LIMIT`) a tela mostra "Disponível com o Suporte Axis" com o botão do WhatsApp da M.A. Axis. Empresa suspensa (`ORG_SUSPENDED`) fica bloqueada; Profyla desativado (`APP_NOT_ACTIVE`) pede para ativar; conta bloqueada pela moderação (`ACCOUNT_BANNED`) vê o motivo na área do candidato.
- **Equipe e empresa**: administradores convidam e removem pessoas (`/staff/team`) e editam os dados da empresa (`/staff/company`); recrutadores só leem.
- **Modelos Profyla**: formulários e provas globais aparecem com o selo "Modelo Profyla" e podem ser duplicados para a empresa. A equipe Maaxis mantém os globais em `/platform/*`.
- **Conta**: "Conta Maaxis" é só de empresa; telas de candidato e telas mistas não usam esse nome. "Minha conta" abre `{portalUrl}/conta/{VITE_MAAXIS_CLIENT_ID}`, e o atalho para o portal da empresa só aparece com `hasCompany` no `/api/me`.
- **Excluir a conta do Profyla**: em `/exclusao-de-conta`, página pública (exigida pela Google Play). Quem está logado, inclusive com a conta suspensa pela moderação, digita EXCLUIR e o site chama `DELETE /api/account`; depois encerra a sessão e mostra se o login também foi apagado (`accountDeleted`).

Os arquivos do login ficam em `src/auth/*` (regras puras, testadas) e `src/contexts/AuthContext.tsx` (React).

## Qualidade

```bash
npm run lint             # ESLint
npx tsc -b --noEmit      # tipos
npm test                 # Vitest + Testing Library (jsdom)
npm run build            # tsc -b && vite build
```

O workflow `.github/workflows/ci.yml` roda lint, tipos, testes e build a cada push/PR (cota gratuita do GitHub Actions).

## Estrutura

- `src/pages/StaffKit` e `src/pages/CandidateKit`: primitivos visuais de cada área. Páginas de staff importam só do StaffKit; páginas de candidato só do CandidateKit.
- `src/services`: chamadas à API (um diretório por domínio, `dto.ts` com os tipos).
- `src/utils`: máscaras (`masks.ts`), datas (`format.ts`), rótulos de domínio (`labels.ts`), erros da API (`api-error.ts`).
- `src/auth`: sessão Maaxis (login, `/api/me`, empresa em uso, áreas, política de cabeçalhos por rota).
- `src/configs/api.ts`: cliente axios (`Authorization`, `X-Org-Id`, renovação do acesso no 401, problemas da empresa e bloqueio de conta).

## Deploy (build estático servido pelo Nginx da VPS)

```bash
VITE_BASE_URL=https://api.seu-dominio.com \
VITE_MAAXIS_ISSUER=https://id.seu-dominio.com/oidc \
VITE_MAAXIS_CLIENT_ID=profyla-web \
VITE_MAAXIS_PORTAL_URL=https://conta.seu-dominio.com npm run build
```

Os endereços da API e do login Maaxis são embutidos no bundle em tempo de build. Sirva a pasta `dist/` pelo Nginx com o fallback de SPA
(`try_files $uri /index.html;`).
