import { screen } from "@testing-library/react";
import { renderPage, signedInAuth } from "../../test/render";
import { BannedScreen } from "./BannedScreen";
import { SessionProblem } from "./SessionProblem";

describe("telas de sessão que o candidato vê", () => {
  it.each([
    ["conta desativada", <SessionProblem kind="disabled" />],
    ["login fora do ar", <SessionProblem kind="unavailable" />],
    ["conta suspensa", <BannedScreen reason={null} />],
  ])("%s: não fala em Maaxis", (_name, screenElement) => {
    renderPage(screenElement);

    expect(document.body.textContent).not.toMatch(/maaxis/i);
  });

  it("quem foi suspenso ainda chega à exclusão da conta", () => {
    renderPage(<BannedScreen reason="Perfil falso" />, { auth: signedInAuth() });

    expect(screen.getByRole("link", { name: "Excluir minha conta do Profyla" })).toHaveAttribute("href", "/exclusao-de-conta");
  });
});
