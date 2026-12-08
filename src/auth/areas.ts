import type { Me } from "../services/me/dto";
import type { KeyValueStorage } from "./storage";

/** As três áreas do Profyla: candidato, empresa e plataforma (equipe Maaxis). */
export type Area = "candidate" | "company" | "platform";

const AREA_HOME: Record<Area, string> = {
  candidate: "/candidate/home",
  company: "/staff/home",
  platform: "/platform/home",
};

export const CHOOSE_AREA_PATH = "/escolher";

export function areaHome(area: Area): string {
  return AREA_HOME[area];
}

/** A que área pertence um caminho do site (`null` = páginas públicas e de cadastro, que não são de área nenhuma). */
export function areaOfPath(pathname: string): Area | null {
  const is = (prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);
  if (is("/staff")) return "company";
  if (is("/candidate")) return "candidate";
  if (is("/platform")) return "platform";
  return null;
}

/** Tem acesso (ou pode pedir acesso) à área da empresa: atua em alguma empresa ou pode ativar o Profyla numa. */
export function hasCompanyArea(me: Me.Response): boolean {
  return me.companies.length > 0 || me.pendingActivation.length > 0;
}

/**
 * Os papéis que a pessoa tem agora. Toda conta Maaxis pode ser candidata, mas só entra na escolha quando já
 * é candidata (ou quando não tem nenhum outro papel): quem só atua numa empresa abre direto a área da empresa.
 */
export function rolesOf(me: Me.Response): Area[] {
  const roles: Area[] = [];
  if (hasCompanyArea(me)) roles.push("company");
  if (me.platformAdmin) roles.push("platform");
  if (me.candidate.exists || roles.length === 0) roles.push("candidate");
  return roles;
}

/** Pode abrir este caminho? (A área do candidato é de qualquer conta; as outras precisam do papel.) */
export function canOpenPath(me: Me.Response, path: string): boolean {
  const area = areaOfPath(path.split(/[?#]/)[0]);
  if (area === "company") return hasCompanyArea(me);
  if (area === "platform") return me.platformAdmin;
  return true;
}

export type AfterLogin =
  | { kind: "go"; to: string }
  | { kind: "choose" };

/**
 * Para onde a pessoa vai depois de entrar:
 * 1. se voltava para uma página específica (ex.: a vaga que queria ver) e pode abri-la, vai para lá;
 * 2. com um papel só, abre a área dele;
 * 3. com mais de um, abre a última área que usou; sem essa lembrança, pergunta.
 */
export function decideAfterLogin(me: Me.Response, returnTo: string, lastArea: Area | null): AfterLogin {
  if (returnTo !== "/" && canOpenPath(me, returnTo)) return { kind: "go", to: returnTo };
  const roles = rolesOf(me);
  if (roles.length === 1) return { kind: "go", to: areaHome(roles[0]) };
  if (lastArea && roles.includes(lastArea)) return { kind: "go", to: areaHome(lastArea) };
  return { kind: "choose" };
}

const LAST_AREA_KEY = "profyla:lastArea";

export function readLastArea(storage: KeyValueStorage): Area | null {
  try {
    const value = storage.getItem(LAST_AREA_KEY);
    return value === "candidate" || value === "company" || value === "platform" ? value : null;
  } catch {
    return null;
  }
}

export function writeLastArea(storage: KeyValueStorage, area: Area): void {
  try {
    storage.setItem(LAST_AREA_KEY, area);
  } catch {
    // Sem armazenamento: a pessoa escolhe de novo no próximo acesso.
  }
}
