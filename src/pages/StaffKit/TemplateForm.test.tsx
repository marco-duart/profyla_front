import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import toast from "react-hot-toast";
import { apiError } from "../../test/fixtures";
import { TemplateForm } from "./TemplateForm";

vi.mock("react-hot-toast");

function renderForm(onSave = vi.fn()) {
  render(<TemplateForm item={null} submitLabel="Criar prova" errorMessage="Erro ao salvar prova." onSave={onSave} onClear={vi.fn()} />);
  return { onSave, user: userEvent.setup() };
}

const input = (label: RegExp) => screen.getByLabelText(label);

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.type(input(/Título/), "Lógica");
  await user.type(input(/Departamento/), "TI");
  await user.type(input(/Descrição/), "Raciocínio");
  await user.click(screen.getByRole("button", { name: "Criar prova" }));
}

describe("formulário de modelo (prova e formulário)", () => {
  beforeEach(() => vi.resetAllMocks());

  it("aponta cada obrigatório, foca o primeiro e não envia", async () => {
    const { user, onSave } = renderForm();

    await user.click(screen.getByRole("button", { name: "Criar prova" }));

    expect(await screen.findByText("Informe o título.")).toBeInTheDocument();
    expect(screen.getByText("Informe o departamento.")).toBeInTheDocument();
    expect(screen.getByText("Informe a descrição.")).toBeInTheDocument();
    expect(input(/Título/)).toHaveFocus();
    expect(input(/Título/)).toHaveAttribute("aria-invalid", "true");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("envia título, departamento e descrição", async () => {
    const { user, onSave } = renderForm();

    await fillAndSubmit(user);

    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ title: "Lógica", department: "TI", description: "Raciocínio" }));
  });

  it("põe o `details` da API no campo", async () => {
    const { user } = renderForm(vi.fn().mockRejectedValue(apiError(422, { error: { details: { department: ["Departamento recusado."] } } })));

    await fillAndSubmit(user);

    expect(await screen.findByText("Departamento recusado.")).toBeInTheDocument();
    expect(input(/Departamento/)).toHaveFocus();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("avisa por toast o erro que não é de campo", async () => {
    const { user } = renderForm(vi.fn().mockRejectedValue(new Error("caiu")));

    await fillAndSubmit(user);

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
  });
});
