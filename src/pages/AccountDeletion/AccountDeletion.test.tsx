import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { removedAccount } from "../../auth/signed-out-flag";
import { sessionStore } from "../../auth/storage";
import { deleteProfylaAccount } from "../../services/account";
import { apiError, meFixture } from "../../test/fixtures";
import { guestAuth, renderPage, signedInAuth } from "../../test/render";
import { AccountDeletionPage } from "./index";

vi.mock("../../services/account", () => ({ deleteProfylaAccount: vi.fn() }));

const deleteMock = vi.mocked(deleteProfylaAccount);
const PATH = "/exclusao-de-conta";

const signedIn = (overrides = {}) => signedInAuth({ me: meFixture(), logout: vi.fn().mockResolvedValue(undefined), ...overrides });

const renderDeletion = (auth = signedIn()) => {
  renderPage(<AccountDeletionPage />, { path: PATH, auth });
  return { auth, user: userEvent.setup() };
};

const confirmationField = () => screen.getByLabelText(/Digite EXCLUIR para confirmar/);
const submitButton = () => screen.getByRole("button", { name: "Excluir minha conta do Profyla" });

describe("AccountDeletionPage", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    deleteMock.mockReset();
  });

  describe("sem login", () => {
    it("explica como excluir pelo app, pelo site e por e-mail, sem falar em Conta Maaxis", () => {
      renderDeletion(guestAuth());

      expect(screen.getByRole("heading", { name: "Exclusão de conta no Profyla" })).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: "1. Pelo aplicativo" })).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: "2. Pelo site" })).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: "3. Por e-mail" })).toBeInTheDocument();
      expect(screen.getAllByRole("link", { name: "maaxis.tech@gmail.com" })[0]).toHaveAttribute("href", "mailto:maaxis.tech@gmail.com");
      expect(document.body.textContent).not.toMatch(/conta maaxis|portal/i);
    });

    it("oferece entrar e voltar para esta página", async () => {
      const { auth, user } = renderDeletion(guestAuth({ login: vi.fn().mockResolvedValue(undefined) }));

      await user.click(screen.getByRole("button", { name: "Entrar para excluir minha conta" }));

      expect(auth.login).toHaveBeenCalledWith(PATH);
    });

    it("conta desativada é orientada a pedir por e-mail", () => {
      renderDeletion(guestAuth({ status: "disabled" }));

      expect(screen.getByText(/Peça a exclusão por e-mail/)).toBeInTheDocument();
      expect(screen.queryByRole("button")).toBeNull();
    });

    it("com o login fora do ar, deixa tentar de novo", async () => {
      const { auth, user } = renderDeletion(guestAuth({ status: "unavailable", retry: vi.fn().mockResolvedValue(undefined) }));

      await user.click(screen.getByRole("button", { name: "Tentar de novo" }));

      expect(auth.retry).toHaveBeenCalled();
    });
  });

  describe("com login", () => {
    it.each(["", "apagar"])("palavra errada (%j): avisa no campo e não chama a API", async (typed) => {
      const { user } = renderDeletion();
      if (typed) await user.type(confirmationField(), typed);

      await user.click(submitButton());

      expect(await screen.findByText("Digite EXCLUIR, com todas as letras, para continuar.")).toBeInTheDocument();
      expect(confirmationField()).toHaveFocus();
      expect(confirmationField()).toHaveAttribute("aria-invalid", "true");
      expect(deleteMock).not.toHaveBeenCalled();
    });

    it.each([true, false])("exclui, guarda se o login foi apagado (%s) e encerra a sessão", async (accountDeleted) => {
      deleteMock.mockResolvedValue({ accountDeleted });
      const { auth, user } = renderDeletion();
      await user.type(confirmationField(), " excluir ");

      await user.click(submitButton());

      await waitFor(() => expect(auth.logout).toHaveBeenCalled());
      expect(deleteMock).toHaveBeenCalledExactlyOnceWith({ confirmation: "EXCLUIR" });
      expect(removedAccount(sessionStore())).toEqual({ loginDeleted: accountDeleted });
      expect(screen.getByRole("button", { name: "Excluindo..." })).toBeDisabled();
    });

    it("servidor do login fora do ar: diz que nada foi apagado e continua logado", async () => {
      deleteMock.mockRejectedValue(apiError(503, { error: { code: "MAAXIS_UNAVAILABLE", message: "x" } }));
      const { auth, user } = renderDeletion();
      await user.type(confirmationField(), "EXCLUIR");

      await user.click(submitButton());

      expect(await screen.findByRole("alert")).toHaveTextContent("Não deu para excluir agora e nada foi apagado.");
      expect(auth.logout).not.toHaveBeenCalled();
      expect(removedAccount(sessionStore())).toBeNull();
      expect(submitButton()).toBeEnabled();
    });

    it("leva ao campo o erro de confirmação da API", async () => {
      const message = "Digite EXCLUIR para confirmar.";
      deleteMock.mockRejectedValue(apiError(422, { error: { message, details: { confirmation: [message] } } }));
      const { user } = renderDeletion();
      await user.type(confirmationField(), "EXCLUIR");

      await user.click(submitButton());

      expect(await screen.findByText(message)).toBeInTheDocument();
      expect(confirmationField()).toHaveAttribute("aria-invalid", "true");
    });

    it("quem faz parte de uma empresa lê que o acesso a ela continua", () => {
      renderDeletion(signedIn({ me: meFixture({ hasCompany: true }) }));

      expect(screen.getByText(/seu acesso à equipe continuam/)).toBeInTheDocument();
    });

    it("quem não tem empresa não lê nada sobre plano", () => {
      renderDeletion();

      expect(screen.queryByText(/seu acesso à equipe continuam/)).toBeNull();
    });

    it("conta suspensa pela moderação também pode excluir", () => {
      renderDeletion(signedIn({ banned: { reason: "Perfil falso" } }));

      expect(submitButton()).toBeEnabled();
    });
  });
});
