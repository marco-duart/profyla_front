import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError } from "axios";
import { getInDepthDiscOverview, getInDepthDiscQuestions, submitInDepthDisc } from "../../services/assessments/in-depth-disc";
import { getConsents } from "../../services/legal";
import { apiError, inDepthDiscInviteFixture } from "../../test/fixtures";
import { renderPage, signedInAuth } from "../../test/render";
import { CandidateInDepthDiscAssessmentPage } from "./index";

vi.mock("../../services/assessments/in-depth-disc");
vi.mock("../../services/legal");

const TRAITS = Array.from({ length: 7 }, (_, index) => ({ id: `t0${index + 1}`, label: `Traço ${index + 1}` }));
const QUESTIONS = {
  version: "1",
  min_selections: 5,
  recommended_selections: 6,
  steps: [
    { key: "natural" as const, title: "Como você é", instruction: "Marque o que descreve você.", prefix: "Eu sou" },
    { key: "adapted" as const, title: "Como precisa ser", instruction: "Marque o que o ambiente pede.", prefix: "Preciso ser" },
  ],
  traits: TRAITS,
};

const user = userEvent.setup();
const click = (name: string | RegExp) => user.click(screen.getByRole("button", { name }));

function renderFlow() {
  return renderPage(<CandidateInDepthDiscAssessmentPage />, {
    path: "/candidate/assessments/in-depth-disc?request=7",
    auth: signedInAuth(),
  });
}

async function markTraits(count: number) {
  for (const trait of TRAITS.slice(0, count)) {
    await user.click(screen.getByRole("checkbox", { name: trait.label }));
  }
}

async function goToFirstStep() {
  await user.click(await screen.findByRole("button", { name: "Começar" }));
  await user.click(screen.getByRole("radio", { name: "Feminino" }));
  await click("Continuar");
}

async function fillUntilConfirm() {
  await goToFirstStep();
  await markTraits(5);
  await click("Continuar");
  await markTraits(6);
  await click("Continuar");
  await user.click(screen.getByRole("checkbox", { name: /Concordo em compartilhar/ }));
}

describe("CandidateInDepthDiscAssessmentPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    sessionStorage.clear();
    vi.mocked(getInDepthDiscOverview).mockResolvedValue({ pending: [inDepthDiscInviteFixture()], history: [] });
    vi.mocked(getInDepthDiscQuestions).mockResolvedValue(QUESTIONS);
    vi.mocked(getConsents).mockResolvedValue({ documents: [{ kind: "assessment_notice", accepted: true }] } as never);
  });

  it("explica antes de começar e exige o mínimo por etapa", async () => {
    renderFlow();

    expect(await screen.findByText(/Você não vê o resultado/)).toBeInTheDocument();
    await goToFirstStep();
    await markTraits(4);
    await click("Continuar");

    expect(screen.getByRole("alert")).toHaveTextContent("pelo menos 5");
    expect(screen.getByText("Etapa 1 de 2")).toBeInTheDocument();
  });

  it("orienta a quantidade recomendada sem bloquear quem marca o mínimo", async () => {
    renderFlow();
    await goToFirstStep();

    expect(screen.getByText(/Marque cerca de 6 características ou mais/)).toBeInTheDocument();
    expect(screen.getByText("0 marcadas · recomendado: 6 ou mais · mínimo 5")).toBeInTheDocument();
    await markTraits(5);
    expect(screen.getByText("5 marcadas · recomendado: 6 ou mais")).toBeInTheDocument();
    await click("Continuar");
    expect(screen.getByText("Etapa 2 de 2")).toBeInTheDocument();
    await markTraits(6);
    expect(screen.getByText("6 marcadas · ótima quantidade")).toBeInTheDocument();
  });

  it("retoma de onde parou e não perde nada ao voltar", async () => {
    const first = renderFlow();
    await goToFirstStep();
    await markTraits(5);
    await click("Continuar");
    first.unmount();

    renderFlow();

    expect(await screen.findByText("Etapa 2 de 2")).toBeInTheDocument();
    await click("Voltar");
    expect(screen.getByRole("checkbox", { name: "Traço 5" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Traço 6" })).not.toBeChecked();
  });

  it("envia as respostas com o compartilhamento e limpa o andamento", async () => {
    vi.mocked(submitInDepthDisc).mockResolvedValue({ id: 1, company_name: "Padaria Pão Quente", completed_at: "2026-12-29" });
    renderFlow();
    await fillUntilConfirm();
    await click("Enviar respostas");

    expect(await screen.findByText("Respostas enviadas")).toBeInTheDocument();
    expect(submitInDepthDisc).toHaveBeenCalledWith(7, {
      natural: ["t01", "t02", "t03", "t04", "t05"],
      adapted: ["t01", "t02", "t03", "t04", "t05", "t06"],
      duration_seconds: expect.any(Number),
      grammatical_gender: "feminine",
      share_consent: true,
    });
    expect(sessionStorage.length).toBe(0);
  });

  it("sem conexão, mantém as respostas para tentar de novo", async () => {
    vi.mocked(submitInDepthDisc).mockRejectedValue(new AxiosError("rede", "ERR_NETWORK", undefined, {}));
    renderFlow();
    await fillUntilConfirm();
    await click("Enviar respostas");

    expect(await screen.findByRole("alert")).toHaveTextContent("Sem conexão");
    expect(sessionStorage.getItem("profyla:in-depth-disc:7")).toContain("t05");
  });

  it("convite que expirou durante o preenchimento vira aviso de indisponível", async () => {
    vi.mocked(submitInDepthDisc).mockRejectedValue(apiError(409, { error: { code: "conflict", message: "x" } }));
    renderFlow();
    await fillUntilConfirm();
    await click("Enviar respostas");

    expect(await screen.findByText("Este convite não está mais disponível")).toBeInTheDocument();
    expect(sessionStorage.length).toBe(0);
  });

  it("convite que não está mais pendente nem abre as perguntas", async () => {
    vi.mocked(getInDepthDiscOverview).mockResolvedValue({ pending: [], history: [] });
    renderFlow();

    expect(await screen.findByText("Este convite não está mais disponível")).toBeInTheDocument();
    expect(getInDepthDiscQuestions).not.toHaveBeenCalled();
  });
});
