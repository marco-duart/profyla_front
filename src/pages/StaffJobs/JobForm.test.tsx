import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createJob, updateJob } from "../../services/admin/jobs";
import { apiError } from "../../test/fixtures";
import { JobForm } from "./JobForm";

vi.mock("../../services/admin/jobs");

const savedJob = {
  id: 7,
  title: "Atendente",
  description: "Atender clientes",
  job_location: "Goiânia - GO",
  modality: "Hibrido",
  regime: "CLT",
  start_date: "2026-12-01T00:00:00.000-03:00",
  end_date: "2026-12-31T00:00:00.000-03:00",
};

function renderForm(job: Parameters<typeof JobForm>[0]["job"] = null) {
  const onSaved = vi.fn();
  render(<JobForm job={job} skillsCatalog={[]} knowledgesCatalog={[]} onSaved={onSaved} onClear={vi.fn()} />);
  return { onSaved, user: userEvent.setup() };
}

const input = (label: RegExp) => screen.getByLabelText(label);

async function fillRequired(user: ReturnType<typeof userEvent.setup>) {
  await user.type(input(/Título da vaga/), "Atendente");
  await user.selectOptions(input(/Modalidade/), "Remoto");
  await user.selectOptions(input(/Regime/), "CLT");
  await user.type(input(/Descrição/), "Atender clientes");
}

describe("formulário de vaga", () => {
  beforeEach(() => vi.resetAllMocks());

  it("aponta cada obrigatório que falta, foca o primeiro e não envia", async () => {
    const { user } = renderForm();

    await user.click(screen.getByRole("button", { name: "Criar vaga" }));

    expect(await screen.findByText("Informe o título da vaga.")).toBeInTheDocument();
    for (const message of ["Informe a modalidade.", "Informe o regime.", "Informe a descrição.", /Informe o local/]) {
      expect(screen.getByText(message)).toBeInTheDocument();
    }
    expect(input(/Título da vaga/)).toHaveFocus();
    expect(input(/Título da vaga/)).toHaveAttribute("aria-invalid", "true");
    expect(input(/Título da vaga/)).toHaveAccessibleDescription("Informe o título da vaga.");
    expect(screen.getByText("* campo obrigatório")).toBeInTheDocument();
    expect(createJob).not.toHaveBeenCalled();
  });

  it("cria vaga remota sem local e sem datas", async () => {
    const { user, onSaved } = renderForm();
    await fillRequired(user);

    await user.click(screen.getByRole("button", { name: "Criar vaga" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(createJob).toHaveBeenCalledWith(expect.objectContaining({ job_location: "", start_date: "", end_date: "" }));
  });

  it("recusa encerramento antes do início", async () => {
    const { user } = renderForm();
    await fillRequired(user);
    await user.type(input(/Início/), "2027-02-10");
    await user.type(input(/Encerramento/), "2027-02-09");

    await user.click(screen.getByRole("button", { name: "Criar vaga" }));

    expect(await screen.findByText("O encerramento não pode ser antes do início.")).toBeInTheDocument();
    expect(createJob).not.toHaveBeenCalled();
  });

  it("limpa a data na edição e preserva a modalidade antiga", async () => {
    const { user, onSaved } = renderForm(savedJob);
    expect(input(/Modalidade/)).toHaveValue("Hibrido");

    await user.clear(input(/Encerramento/));
    await user.click(screen.getByRole("button", { name: "Salvar edição" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(updateJob).toHaveBeenCalledWith(7, expect.objectContaining({ modality: "Hibrido", end_date: "" }));
  });

  it("mostra o erro da API no campo certo", async () => {
    vi.mocked(createJob).mockRejectedValue(
      apiError(422, { error: { code: "validation_error", message: "x", details: { description: ["Descrição recusada."] } } }),
    );
    const { user, onSaved } = renderForm();
    await fillRequired(user);

    await user.click(screen.getByRole("button", { name: "Criar vaga" }));

    expect(await screen.findByText("Descrição recusada.")).toBeInTheDocument();
    expect(input(/Descrição/)).toHaveFocus();
    expect(onSaved).not.toHaveBeenCalled();
  });
});
