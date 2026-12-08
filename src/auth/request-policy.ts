import { areaOfPath } from "./areas";

/**
 * Quais pedidos à API levam o login e a empresa. As vagas públicas, os textos legais e o descadastro de e-mail
 * nunca mandam `Authorization` nem `X-Org-Id`, e um erro 401 neles jamais manda a pessoa para a tela de entrada.
 */
export interface RequestPolicy {
  /** Envia `Authorization: Bearer <token>` (e tenta renovar no 401). */
  auth: boolean;
  /** Envia `X-Org-Id` (empresa em uso). */
  org: boolean;
}

function pathOf(url: string | undefined): string {
  if (!url) return "";
  let path = url.split("?")[0];
  // URL absoluta: fica só o caminho.
  path = path.replace(/^https?:\/\/[^/]+/i, "");
  return path.startsWith("/") ? path : `/${path}`;
}

const is = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

/**
 * `pagePath` é o endereço da página aberta: as Novidades servem a empresa ou o candidato conforme a área, e só a
 * área da empresa manda `X-Org-Id` (o servidor usa para escolher o plano e o tipo de conta).
 */
export function requestPolicy(url: string | undefined, pagePath = ""): RequestPolicy {
  const path = pathOf(url);
  if (path === "/api/me") return { auth: true, org: false };
  // Criar a empresa e ativar o Profyla acontecem antes de haver empresa em uso.
  if (path === "/api/company/organizations" || path.startsWith("/api/company/organizations/")) {
    return { auth: true, org: false };
  }
  if (is(path, "/api/company") || is(path, "/api/admins")) return { auth: true, org: true };
  if (is(path, "/api/platform")) return { auth: true, org: false };
  if (is(path, "/api/candidates") || is(path, "/api/account")) return { auth: true, org: false };
  if (is(path, "/api/novidades")) return { auth: true, org: areaOfPath(pagePath) === "company" };
  return { auth: false, org: false };
}
