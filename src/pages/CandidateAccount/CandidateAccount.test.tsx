import { screen } from "@testing-library/react";
import { env } from "../../configs/env";
import { meFixture } from "../../test/fixtures";
import { renderPage, signedInAuth } from "../../test/render";
import { CandidateAccountPage } from "./index";

vi.mock("../../services/account", () => ({
  getAccount: vi.fn().mockResolvedValue({ id: 1, name: "Ana Souza", email: "ana@exemplo.com", phone: null, cpf: null, candidate_id: 1 }),
  getEmailPreferences: vi.fn().mockResolvedValue({ preferences: { opportunities: true, birthday: true, digest: true } }),
}));
vi.mock("../../services/legal", () => ({
  CONSENTS_CHANGED_EVENT: "consents-changed",
  getConsents: vi.fn().mockResolvedValue({ documents: [] }),
}));

describe("CandidateAccountPage", () => {
  beforeEach(async () => {
    renderPage(<CandidateAccountPage />, { path: "/candidate/account", auth: signedInAuth({ me: meFixture() }) });
    await screen.findByDisplayValue("Ana Souza");
  });

  it("exclui a conta do Profyla aqui no site, sem abrir o portal", () => {
    expect(screen.getByRole("link", { name: "Excluir minha conta do Profyla" })).toHaveAttribute("href", "/exclusao-de-conta");
  });

  it("'Minha conta' abre a página deste app", () => {
    expect(screen.getByRole("link", { name: "Minha conta" })).toHaveAttribute(
      "href",
      `https://conta.maaxis.test/conta/${env.MAAXIS_CLIENT_ID}`,
    );
  });

  it("não fala em Maaxis com o candidato", () => {
    expect(document.body.textContent).not.toMatch(/maaxis/i);
  });
});
