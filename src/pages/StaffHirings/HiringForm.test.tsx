import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createHiring, updateHiring } from "../../services/admin/hirings";
import { apiError } from "../../test/fixtures";
import { HiringForm } from "./HiringForm";

vi.mock("../../services/admin/hirings");

const planLimit = { limit: null, clear: vi.fn(), show: vi.fn(), handle: () => false };
const jobs = [{ id: 7, title: "Atendente" }];
const savedProcess = {
  id: 3,
  job_posting_id: 7,
  recruiter_id: 1,
  status: "open",
  start_date: "2026-12-01T00:00:00.000-03:00",
  end_date: "2026-12-31T00:00:00.000-03:00",
};

function renderForm(process: Parameters<typeof HiringForm>[0]["process"] = null) {
  const onSaved = vi.fn();
  render(<HiringForm process={process} jobs={jobs} forms={[]} exams={[]} planLimit={planLimit} onSaved={onSaved} onClear={vi.fn()} />);
  return { onSaved, user: userEvent.setup() };
}

describe("formulário de processo seletivo", () => {
  beforeEach(() => vi.resetAllMocks());

  it("exige a vaga", async () => {
    const { user } = renderForm();

    await user.click(screen.getByRole("button", { name: "Criar processo" }));

    expect(await screen.findByText("Escolha a vaga.")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Vaga/)).toHaveFocus();
    expect(createHiring).not.toHaveBeenCalled();
  });

  it("cria sem datas", async () => {
    const { user, onSaved } = renderForm();
    await user.selectOptions(screen.getByLabelText(/^Vaga/), "7");

    await user.click(screen.getByRole("button", { name: "Criar processo" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(createHiring).toHaveBeenCalledWith(expect.objectContaining({ job_id: 7, start_date: "", end_date: "" }));
  });

  it("limpa o encerramento na edição", async () => {
    const { user, onSaved } = renderForm(savedProcess);

    await user.clear(screen.getByLabelText(/Encerramento/));
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(updateHiring).toHaveBeenCalledWith(3, { start_date: "2026-12-01", end_date: "", status: "open" });
  });

  it("mostra o erro da API no campo de encerramento", async () => {
    vi.mocked(updateHiring).mockRejectedValue(
      apiError(422, { error: { code: "validation_error", message: "x", details: { end_date: ["Data recusada."] } } }),
    );
    const { user } = renderForm(savedProcess);

    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Data recusada.")).toBeInTheDocument();
    expect(screen.getByLabelText(/Encerramento/)).toHaveAttribute("aria-invalid", "true");
  });
});
