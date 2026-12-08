import { screen } from "@testing-library/react";
import { renderPage, guestAuth, signedInAuth } from "../../test/render";
import { RequireArea } from "./index";

const page = <RequireArea area="candidate"><p>Conteúdo do candidato</p></RequireArea>;

describe("RequireArea", () => {
  it("sem login mostra a entrada, não o conteúdo", () => {
    renderPage(page, { path: "/candidate/home", auth: guestAuth() });

    expect(screen.getByRole("button", { name: "Criar conta grátis" })).toBeInTheDocument();
    expect(screen.queryByText("Conteúdo do candidato")).toBeNull();
  });

  it("com login mostra o conteúdo", () => {
    renderPage(page, { path: "/candidate/home", auth: signedInAuth() });

    expect(screen.getByText("Conteúdo do candidato")).toBeInTheDocument();
  });

  it("conta bloqueada vê o motivo e nada do conteúdo", () => {
    renderPage(page, { path: "/candidate/home", auth: signedInAuth({ banned: { reason: "Perfil falso" } }) });

    expect(screen.getByText(/Perfil falso/)).toBeInTheDocument();
    expect(screen.queryByText("Conteúdo do candidato")).toBeNull();
  });

  it("a plataforma só abre para a equipe Maaxis", () => {
    const platform = (
      <>
        <RequireArea area="platform"><p>Painel da equipe</p></RequireArea>
      </>
    );
    renderPage(platform, { path: "/platform/home", auth: signedInAuth({ isPlatformAdmin: false }), destinations: ["/"] });
    expect(screen.queryByText("Painel da equipe")).toBeNull();
  });

  it("a área da empresa sem empresa pede o cadastro da empresa", () => {
    renderPage(
      <RequireArea area="company"><p>Painel da empresa</p></RequireArea>,
      { path: "/staff/home", auth: signedInAuth({ companyFlow: { step: "onboarding" } }) },
    );

    expect(screen.getByText(/Cadastre a sua empresa/)).toBeInTheDocument();
    expect(screen.queryByText("Painel da empresa")).toBeNull();
  });

  it("empresa suspensa bloqueia a área", () => {
    renderPage(
      <RequireArea area="company"><p>Painel da empresa</p></RequireArea>,
      { path: "/staff/home", auth: signedInAuth({ companyFlow: { step: "suspended", orgId: "org-1" }, currentCompany: null }) },
    );

    expect(screen.queryByText("Painel da empresa")).toBeNull();
  });
});
