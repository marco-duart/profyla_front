import { screen } from "@testing-library/react";
import { LegalDocumentPage } from "./index";
import { renderPage } from "../../test/render";

const getLegalDocument = vi.hoisted(() => vi.fn());
vi.mock("../../services/legal", () => ({ getLegalDocument }));

describe("LegalDocumentPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the privacy policy from the site itself, without calling the API", async () => {
    renderPage(<LegalDocumentPage kind="privacy" />, { path: "/privacidade" });

    expect(await screen.findByRole("heading", { name: "Política de Privacidade do Profyla" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "2. Contato e encarregado de dados" })).toBeInTheDocument();
    expect(screen.getByText(/Versão 1\.0/)).toBeInTheDocument();
    expect(getLegalDocument).not.toHaveBeenCalled();
  });

  it("loads the other texts (aviso dos testes, banco de talentos) from the API", async () => {
    getLegalDocument.mockResolvedValue({ kind: "talent_pool", version: "9.9", content: "# Banco de teste", published_at: "2026-01-01T00:00:00Z" });
    renderPage(<LegalDocumentPage kind="talent_pool" />, { path: "/banco-de-talentos" });

    expect(await screen.findByRole("heading", { name: "Banco de teste" })).toBeInTheDocument();
    expect(getLegalDocument).toHaveBeenCalledWith("talent_pool");
  });
});
