import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { declineInDepthDisc, getInDepthDiscOverview } from "../../services/assessments/in-depth-disc";
import { inDepthDiscInviteFixture } from "../../test/fixtures";
import { renderPage, signedInAuth } from "../../test/render";
import { InDepthDiscCard } from "./InDepthDiscCard";

vi.mock("../../services/assessments/in-depth-disc");

const render = () => renderPage(<InDepthDiscCard />, { auth: signedInAuth() });

describe("InDepthDiscCard", () => {
  beforeEach(() => vi.resetAllMocks());

  it("sem convite, explica que o teste é pedido por uma empresa e mostra só data e empresa no histórico", async () => {
    vi.mocked(getInDepthDiscOverview).mockResolvedValue({
      pending: [],
      history: [{ id: 1, company_name: "Mercado Bom", completed_at: "2026-11-05" }],
    });
    render();

    expect(await screen.findByText(/feito a pedido de uma empresa/)).toBeInTheDocument();
    expect(screen.getByText("Mercado Bom")).toBeInTheDocument();
    expect(screen.getByText("Respondido em 05/11/2026")).toBeInTheDocument();
    expect(screen.queryByText(/Perfil/)).not.toBeInTheDocument();
  });

  it("recusa o convite só depois de confirmar", async () => {
    const user = userEvent.setup();
    vi.mocked(getInDepthDiscOverview)
      .mockResolvedValueOnce({ pending: [inDepthDiscInviteFixture()], history: [] })
      .mockResolvedValue({ pending: [], history: [] });
    render();

    await user.click(await screen.findByRole("button", { name: "Recusar" }));
    expect(declineInDepthDisc).not.toHaveBeenCalled();
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Recusar convite" }));

    expect(declineInDepthDisc).toHaveBeenCalledWith(7);
    expect(await screen.findByText(/feito a pedido de uma empresa/)).toBeInTheDocument();
  });
});
