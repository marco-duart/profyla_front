import { screen } from "@testing-library/react";
import { getInDepthDiscReport } from "../../services/admin/in-depth-disc";
import { apiError, inDepthDiscSummaryFixture } from "../../test/fixtures";
import { renderPage, signedInAuth } from "../../test/render";
import { StaffInDepthDiscReportPage } from "./index";

vi.mock("../../services/admin/in-depth-disc");

const render = () =>
  renderPage(<StaffInDepthDiscReportPage />, {
    path: "/staff/candidates/5/in-depth-disc/3",
    route: "/staff/candidates/:id/in-depth-disc/:assessmentId",
    auth: signedInAuth(),
  });

describe("StaffInDepthDiscReportPage", () => {
  beforeEach(() => vi.resetAllMocks());

  it("renderiza qualquer seção e trata o texto como texto puro", async () => {
    vi.mocked(getInDepthDiscReport).mockResolvedValue({
      ...inDepthDiscSummaryFixture(),
      candidate_name: "Carla Dias",
      assessment_version: "1",
      content_version: "1",
      disclaimer: "Não é um teste psicológico.",
      factors: [{ key: "D", name: "Dominância", summary: "Ritmo", level_label: "Alto", step: 5, text: "Texto do fator" }],
      moment: [{ key: "energy", title: "Energia", level_label: "Estável", text: "Texto do momento" }],
      decision_style: { label: "Analítico", text: "Texto de decisão" },
      consistency_notes: [],
      consistency_flags: ["undifferentiated", "few_cautions", "too_fast"],
      sections: [
        {
          key: "chave_nova",
          title: "Seção qualquer",
          paragraphs: ["<img src=x onerror=alert(1)>"],
          items: ["Item solto"],
          subsections: [{ title: "Sub", paragraphs: ["Dentro"], items: [] }],
        },
      ],
    });
    const { container } = render();

    expect(await screen.findByRole("heading", { name: "Carla Dias" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Seção qualquer" })).toBeInTheDocument();
    expect(screen.getByText("<img src=x onerror=alert(1)>")).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("link", { name: "Seção qualquer" })).toHaveAttribute("href", "#secao-1");
    expect(screen.getByText("Não é um teste psicológico.")).toBeInTheDocument();
    const caution = screen.getByText(/não destacaram um estilo/);
    const profile = screen.getByText("Tendência de perfil DI: Perfil de exemplo");
    expect(caution.compareDocumentPosition(profile)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.getByText(/Quase nenhum ponto de atenção/)).toBeInTheDocument();
    expect(screen.getAllByRole("note")).toHaveLength(3);
    expect(screen.queryByText("Observações de consistência")).not.toBeInTheDocument();
    expect(getInDepthDiscReport).toHaveBeenCalledWith(3);
  });

  it("erro ao abrir oferece tentar de novo", async () => {
    vi.mocked(getInDepthDiscReport).mockRejectedValue(apiError(404, { error: { code: "not_found", message: "Não encontrado." } }));
    render();

    expect(await screen.findByRole("alert")).toHaveTextContent("Não encontrado.");
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeInTheDocument();
  });
});
