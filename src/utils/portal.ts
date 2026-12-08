/** Endereço do portal da conta Maaxis sem a barra final; vazio quando o portal não está configurado. */
export function portalBase(portalUrl: string | null | undefined): string {
  return (portalUrl ?? "").trim().replace(/\/+$/, "");
}

/** "Excluir minha conta" abre a página de privacidade do portal (contrato §2.7). */
export function portalPrivacyUrl(portalUrl: string | null | undefined): string {
  const base = portalBase(portalUrl);
  return base ? `${base}/privacidade` : "";
}

/** Tela da empresa no portal (dados, equipe e plano valem para todos os apps). */
export function portalCompanyUrl(portalUrl: string | null | undefined, coreOrgId: string, section?: "equipe" | "plano"): string {
  const base = portalBase(portalUrl);
  if (!base) return "";
  return `${base}/empresas/${coreOrgId}${section ? `/${section}` : ""}`;
}
