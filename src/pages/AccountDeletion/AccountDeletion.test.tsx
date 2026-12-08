import { screen } from "@testing-library/react";
import { AccountDeletionPage } from "./index";
import { guestAuth, renderPage } from "../../test/render";

describe("AccountDeletionPage", () => {
  it("explica as três formas de pedir a exclusão, com o e-mail de contato", () => {
    renderPage(<AccountDeletionPage />, { path: "/exclusao-de-conta" });

    expect(screen.getByRole("heading", { name: "Exclusão de conta no Profyla" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "1. Pelo aplicativo ou pelo site" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "2. Direto no portal da conta Maaxis" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "3. Por e-mail" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "maaxis.tech@gmail.com" })[0]).toHaveAttribute("href", "mailto:maaxis.tech@gmail.com");
  });

  it("o botão de exclusão abre a página de privacidade do portal da conta Maaxis", () => {
    renderPage(<AccountDeletionPage />, {
      path: "/exclusao-de-conta",
      auth: guestAuth({ portalUrl: "https://conta.maaxis.test/" }),
    });

    expect(screen.getByRole("link", { name: "Excluir minha conta no portal Maaxis" })).toHaveAttribute(
      "href",
      "https://conta.maaxis.test/privacidade",
    );
  });

  it("sem portal configurado não mostra o botão (o e-mail continua valendo)", () => {
    renderPage(<AccountDeletionPage />, { path: "/exclusao-de-conta", auth: guestAuth({ portalUrl: "" }) });

    expect(screen.queryByRole("link", { name: "Excluir minha conta no portal Maaxis" })).toBeNull();
  });
});
