import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import toast from "react-hot-toast";
import { cancelInDepthDiscRequest, getCandidateInDepthDisc, requestInDepthDisc } from "../../services/admin/in-depth-disc";
import { apiError, companyFixture, inDepthDiscSummaryFixture } from "../../test/fixtures";
import { renderPage, signedInAuth } from "../../test/render";
import { InDepthDiscPanel } from "./InDepthDiscPanel";

vi.mock("../../services/admin/in-depth-disc");
vi.mock("react-hot-toast");

const pending = {
  id: 9,
  requested_at: "2026-12-20T10:00:00-03:00",
  expires_at: "2027-01-19T10:00:00-03:00",
  requested_by_name: "Bruno",
  job_title: "Atendente",
};

const user = userEvent.setup();

function render() {
  const applications = [{ id: 12, job_name: "Atendente" }] as never;
  return renderPage(<InDepthDiscPanel candidateId={5} applications={applications} />, {
    auth: signedInAuth({ currentCompany: companyFixture() }),
  });
}

const overview = (changes: Partial<Awaited<ReturnType<typeof getCandidateInDepthDisc>>> = {}) =>
  vi.mocked(getCandidateInDepthDisc).mockResolvedValue({ enabled: true, pending: null, assessments: [], ...changes });

async function sendInvite() {
  await user.click(await screen.findByRole("button", { name: "Pedir teste" }));
  await user.selectOptions(screen.getByRole("combobox"), "12");
  await user.click(screen.getByRole("button", { name: "Enviar convite" }));
}

describe("InDepthDiscPanel", () => {
  beforeEach(() => vi.resetAllMocks());

  it("sem a função no plano: selo, aviso e os relatórios antigos continuam abrindo", async () => {
    overview({ enabled: false, assessments: [inDepthDiscSummaryFixture()] });
    render();

    expect(await screen.findByText("Exclusivo")).toBeInTheDocument();
    expect(screen.getByText(/O DISC aprofundado está disponível só no Suporte Axis/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Pedir teste" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Abrir relatório completo" })).toBeInTheDocument();
  });

  it("sem convite, pede o teste ligado à vaga escolhida", async () => {
    overview();
    render();
    await sendInvite();

    expect(requestInDepthDisc).toHaveBeenCalledWith(5, 12);
    expect(toast.success).toHaveBeenCalledWith("Convite enviado.");
  });

  it("com convite pendente, mostra o prazo e cancela", async () => {
    overview({ pending });
    render();

    expect(await screen.findByText("Vale até 19/01/2027.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancelar convite" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar convite" }));

    expect(cancelInDepthDiscRequest).toHaveBeenCalledWith(9);
  });

  it("histórico mostra perfil e rótulos, sem números", async () => {
    overview({ assessments: [inDepthDiscSummaryFixture({ consistency: "attention" })] });
    render();

    expect(await screen.findByText("Tendência de perfil DI: Perfil de exemplo")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Dominância: Alto" })).toBeInTheDocument();
    expect(screen.queryByText("Ler com atenção")).not.toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });

  it("409 avisa que o convite mudou e recarrega", async () => {
    overview();
    vi.mocked(requestInDepthDisc).mockRejectedValue(apiError(409, { error: { code: "conflict", message: "x" } }));
    render();
    await sendInvite();

    expect(toast.error).toHaveBeenCalledWith("A situação do convite mudou. A ficha foi atualizada.");
    expect(getCandidateInDepthDisc).toHaveBeenCalledTimes(2);
  });

  it("PLAN_LIMIT mostra o aviso do plano no lugar do erro comum", async () => {
    overview();
    vi.mocked(requestInDepthDisc).mockRejectedValue(
      apiError(403, { code: "PLAN_LIMIT", feature: "profyla.in_depth_disc" }),
    );
    render();
    await sendInvite();

    expect(await screen.findByText("Disponível com o Suporte Axis")).toBeInTheDocument();
    expect(toast.error).not.toHaveBeenCalled();
  });
});
