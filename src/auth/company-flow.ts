import type { Me } from "../services/me/dto";
import type { OrgProblem } from "../utils/api-error";
import { chooseCurrentOrg, findCompany } from "./orgs";

/** O que a área da empresa mostra agora. */
export type CompanyFlow =
  /** Sem empresa em uso ainda: oferece "Ativar o Profyla para {empresa}" e "Cadastre a sua empresa". */
  | { step: "onboarding" }
  /** Mais de uma empresa e nenhuma escolhida. */
  | { step: "choose-company" }
  /** Conta da empresa suspensa (bloqueio). */
  | { step: "suspended"; orgId: string }
  /** O Profyla não está ativo na empresa: oferece "Ativar". */
  | { step: "app-inactive"; orgId: string }
  /** A pessoa não faz parte da equipe do Profyla desta empresa. */
  | { step: "not-a-member"; orgId: string }
  | { step: "ready"; orgId: string };

export interface CompanyFlowInput {
  me: Me.Response;
  /** Empresa escolhida (a lembrada do navegador ou a do seletor). */
  storedOrgId: string | null;
  /** O que a API respondeu sobre a empresa em uso. */
  problem: OrgProblem | null;
}

/**
 * Decide a tela da área da empresa a partir do `/api/me` e do último problema que a API relatou.
 * A escolha da empresa só vale se a pessoa ainda atua nela (outra conta pode ter usado este navegador).
 */
export function decideCompanyFlow({ me, storedOrgId, problem }: CompanyFlowInput): CompanyFlow {
  if (me.companies.length === 0) return { step: "onboarding" };

  const orgId = chooseCurrentOrg(me.companies, storedOrgId);
  if (!orgId) return { step: "choose-company" };

  const company = findCompany(me, orgId);
  if (company && company.orgStatus.toLowerCase() !== "active") return { step: "suspended", orgId };

  if (problem === "suspended") return { step: "suspended", orgId };
  if (problem === "app-inactive") return { step: "app-inactive", orgId };
  if (problem === "not-a-member") return { step: "not-a-member", orgId };
  if (problem === "org-required") return { step: "choose-company" };
  return { step: "ready", orgId };
}
