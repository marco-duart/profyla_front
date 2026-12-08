import type { ReactNode } from "react";
import logo from "../../assets/logo-512.png";
import { Body, Logo, Page, Panel, Subtitle, Title } from "./styles";

/** Moldura das telas de entrada e de "antes de começar" (sem menu): marca, título e o conteúdo. */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <Page>
      <Panel>
        <Logo src={logo} alt="Profyla" />
        <Title>{title}</Title>
        {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
        {children ? <Body>{children}</Body> : null}
      </Panel>
    </Page>
  );
}

/** Tela cheia de "Carregando...", enquanto a sessão é descoberta. */
export function Splash({ label = "Carregando..." }: { label?: string }) {
  return (
    <Page>
      <div role="status" aria-live="polite" style={{ display: "grid", gap: "12px", justifyItems: "center" }}>
        <Logo src={logo} alt="" />
        <Subtitle>{label}</Subtitle>
      </div>
    </Page>
  );
}
