import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import { sessionStore } from "../../auth/storage";
import { markSignedOut } from "../../auth/signed-out-flag";
import { guestAuth, renderPage } from "../../test/render";
import { EntryScreen } from "./EntryScreen";

describe("EntryScreen", () => {
  beforeEach(() => window.sessionStorage.clear());

  it("tem só 'Entrar' e 'Criar conta grátis', sem campo de senha", () => {
    renderPage(<EntryScreen />, { path: "/entrar" });

    expect(screen.getByRole("button", { name: "Entrar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Criar conta grátis" })).toBeInTheDocument();
    expect(screen.queryByLabelText(/senha/i)).toBeNull();
    expect(document.body.textContent).not.toMatch(/token|oidc|organiza/i);
  });

  it("cada botão leva para a página que a pessoa queria ver", async () => {
    const login = vi.fn().mockResolvedValue(undefined);
    const signup = vi.fn().mockResolvedValue(undefined);
    renderPage(<EntryScreen returnTo="/vagas/10" />, { path: "/entrar", auth: guestAuth({ login, signup }) });

    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    await userEvent.click(screen.getByRole("button", { name: "Criar conta grátis" }));

    expect(login).toHaveBeenCalledWith("/vagas/10");
    expect(signup).toHaveBeenCalledWith("/vagas/10");
  });

  it("quem quer contratar se cadastra já indo para 'Cadastre a sua empresa'", async () => {
    const signup = vi.fn().mockResolvedValue(undefined);
    renderPage(<EntryScreen />, { path: "/entrar", auth: guestAuth({ signup }) });

    await userEvent.click(screen.getByRole("button", { name: /cadastrar a minha empresa/i }));

    expect(signup).toHaveBeenCalledWith("/empresa/nova");
  });

  it("depois de sair, diz 'Você saiu'", () => {
    markSignedOut(sessionStore());
    renderPage(<EntryScreen />, { path: "/entrar" });

    expect(screen.getByRole("heading", { name: "Você saiu" })).toBeInTheDocument();
  });
});
