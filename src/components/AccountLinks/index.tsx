import { env } from "../../configs/env";
import { useAuth } from "../../hooks/useAuth";
import { portalAccountUrl, portalBase } from "../../utils/portal";
import { FooterLink } from "../StaffShell/styles";

/** "Minha conta" para todos; o portal da empresa só para quem tem vínculo com uma. */
export function AccountLinks({ companyLabel }: { companyLabel: string }) {
  const { me, portalUrl } = useAuth();
  const accountUrl = portalAccountUrl(portalUrl, env.MAAXIS_CLIENT_ID);
  if (!accountUrl) return null;

  return (
    <>
      <FooterLink href={accountUrl} target="_blank" rel="noreferrer">Minha conta</FooterLink>
      {me?.hasCompany ? (
        <FooterLink href={portalBase(portalUrl)} target="_blank" rel="noreferrer">{companyLabel}</FooterLink>
      ) : null}
    </>
  );
}
