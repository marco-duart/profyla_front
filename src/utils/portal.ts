/** Endereço do portal da conta Maaxis sem a barra final; vazio quando o portal não está configurado. */
export function portalBase(portalUrl: string | null | undefined): string {
  return (portalUrl ?? "").trim().replace(/\/+$/, "");
}

/** "Minha conta" de um app (nome, e-mail, senha, aparelhos): sem o menu do portal nem assunto de empresa. */
export function portalAccountUrl(portalUrl: string | null | undefined, clientId: string): string {
  const base = portalBase(portalUrl);
  return base ? `${base}/conta/${clientId}` : "";
}

/** Tela da empresa no portal (dados, equipe e plano valem para todos os apps). */
export function portalCompanyUrl(portalUrl: string | null | undefined, coreOrgId: string, section?: "equipe" | "plano"): string {
  const base = portalBase(portalUrl);
  if (!base) return "";
  return `${base}/empresas/${coreOrgId}${section ? `/${section}` : ""}`;
}
