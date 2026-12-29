# profyla_front: Profyla no ecossistema Maaxis

> **Fases:** F2d · F4 (nada de tela além da página pública da vaga) · **Depende de:** `profyla_api` F2d ·
> **Data:** 25/11/2026
>
> Leia antes: `../maaxis-core-server/docs/CONTRATO-INTEGRACAO.md` §2.3, §3, §9 e
> `../profyla_api/REESTRUTURACAO-ECOSSISTEMA.md` (as três áreas e as rotas novas).

---

## 1. O que muda para quem usa

- **Candidato:** entra com o login único (pode ser a mesma do MostraAi Cliente). O resto da área do candidato
  fica igual.
- **Empresa:** cada empresa vê só o que é dela. Quem tem mais de uma escolhe no topo. Recrutadores entram por
  convite da empresa. Os dados da empresa são os da conta Maaxis.
- **Equipe Maaxis:** área de plataforma (catálogos globais, moderação).

## 2. Remover

`src/pages/Login`, `Register`, `ForgotPassword`, `ResetPassword`, `EmailConfirmed`, `src/services/auth`,
`src/utils/password.ts`, `src/contexts/AuthContext.tsx` (reescrito), `src/hooks/useAuth.ts` (reescrito), a
página `StaffCompanies` (CRUD de empresas não existe mais) e a criação de recrutador em `StaffUsers`.
`AccountDeletion` explica e faz a exclusão da conta do Profyla no próprio site (29/12/2026: antes levava ao portal).

## 3. Login e áreas

- `src/auth/maaxis.ts` (contrato §2.3, `client_id = profyla-web`), rota `/auth/callback`.
- `AuthContext` novo carrega `GET /api/me`: `candidate.exists`, `companies`, `pendingActivation`,
  `platformAdmin`, `hasCompany`, `portalUrl`.
- Depois do login:
  - tem empresas → abre a área da empresa (com um atalho "Ver como candidato" se `candidate.exists`);
  - não tem empresa → área do candidato (primeiro acesso cria o perfil de candidato, como o cadastro fazia);
  - `platformAdmin` → item "Plataforma" no menu.
- Cliente axios: `Authorization` sempre; `X-Org-Id` nas rotas da empresa; prefixo das rotas da empresa passa de
  `/api/admins/*` para `/api/company/*` (o backend mantém o alias durante a transição; trocar de uma vez neste
  repo).

## 4. Área da empresa (`Staff*`)

- Seletor de empresa no topo (logo e nome).
- **`StaffHome`:** primeiro acesso de quem tem `pendingActivation` → "Ativar o Profyla para {empresa}"; quem
  não tem empresa e quer contratar → "Cadastre sua empresa" (nome, WhatsApp, CNPJ) → cria pelo
  `POST /api/company/organizations`.
- **Empresa (nova, no lugar de `StaffCompanies`):** dados da conta Maaxis (nome, CNPJ, WhatsApp, logo) com o
  aviso de que valem para todos os apps; `setor`, `porte` e `local` do Profyla.
- **Equipe (nova, no lugar de `StaffUsers` para a empresa):** recrutadores (nome, e-mail, cargo), convidar por
  e-mail ou WhatsApp, mudar cargo, remover. `StaffUsers` (moderação de candidatos) vai para a área Plataforma.
- **Formulários e provas:** modelos da plataforma aparecem com o selo "Modelo Profyla" e o botão "Duplicar
  para minha empresa"; só os da empresa são editáveis.
- **Candidatos:** lista só de quem se candidatou à empresa; com `profyla.talent_pool`, filtro "Banco de
  talentos". Sem a função, o filtro aparece com o `PlanLimitNotice`.
- **Processos:** abrir processo acima do limite → `PlanLimitNotice` (`profyla.max_open_processes`).
- **Exportar:** `PlanLimitNotice` quando não houver `profyla.export`.
- Faixa "Suporte M.A. Axis em atendimento" quando `support: true`.

## 5. Área do candidato

- `CandidateAccount`: nome e e-mail só leitura (vêm do login), WhatsApp editável (repassado ao Core),
  CPF e dados do currículo como hoje, preferências de e-mail, "Minha conta" (`/conta/profyla-web` no portal), "Excluir minha conta do Profyla", "Sair".
- Novo consentimento "Aparecer no banco de talentos das empresas" (liga/desliga) no perfil, com texto claro.

## 6. Área Plataforma (nova, só `platformAdmin`)

Rotas `/platform/*`: catálogos globais (competências, conhecimentos, perfis), modelos de formulário e prova,
moderação de candidatos (o que hoje é `StaffUsers`), métricas gerais.

## 7. Configuração

`.env`: `VITE_MAAXIS_ISSUER`, `VITE_MAAXIS_CLIENT_ID=profyla-web`, `VITE_MAAXIS_PORTAL_URL`. Dependência:
`oidc-client-ts`.

## 8. Testes

Migrar `Login.test.tsx` e os demais testes que montavam sessão local. Novos: roteamento pós-login (candidato,
empresa, os dois, plataforma), seletor de empresa, equipe por convite, modelos globais só leitura,
`PlanLimitNotice` nos três limites.

## 9. Pronto quando

Nenhuma tela de senha; empresa A e empresa B no mesmo navegador (contas diferentes) não se enxergam; o mesmo
usuário consegue ser candidato e recrutador.
