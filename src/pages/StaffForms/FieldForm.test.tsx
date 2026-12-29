import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { apiError } from "../../test/fixtures";
import { FieldForm } from "./FieldForm";

function renderForm(onSave = vi.fn()) {
  render(<FieldForm field={null} onSave={onSave} onCancel={vi.fn()} />);
  return { onSave, user: userEvent.setup() };
}

const question = () => screen.getByLabelText(/Pergunta/);
const submit = (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole("button", { name: "Adicionar pergunta" }));

describe("formulário de pergunta", () => {
  it("aponta a pergunta que falta e não envia", async () => {
    const { user, onSave } = renderForm();

    await submit(user);

    expect(await screen.findByText("Informe a pergunta.")).toBeInTheDocument();
    expect(question()).toHaveFocus();
    expect(question()).toHaveAttribute("aria-invalid", "true");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("envia pergunta e tipo de resposta", async () => {
    const { user, onSave } = renderForm();
    await user.type(question(), "Tem CNH?");
    await user.selectOptions(screen.getByLabelText(/Tipo de resposta/), "boolean");

    await submit(user);

    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ question: "Tem CNH?", response_type: "boolean" }));
  });

  it("põe o `details` da API no campo", async () => {
    const { user } = renderForm(vi.fn().mockRejectedValue(apiError(422, { error: { details: { question: ["Pergunta recusada."] } } })));
    await user.type(question(), "Tem CNH?");

    await submit(user);

    expect(await screen.findByText("Pergunta recusada.")).toBeInTheDocument();
    expect(question()).toHaveFocus();
  });
});
