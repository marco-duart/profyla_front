import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { apiError } from "../../test/fixtures";
import { QuestionForm } from "./QuestionForm";

function renderForm(onSave = vi.fn()) {
  render(<QuestionForm question={null} onSave={onSave} onCancel={vi.fn()} />);
  return { onSave, user: userEvent.setup() };
}

const input = (label: RegExp) => screen.getByLabelText(label);
const submit = (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole("button", { name: "Adicionar questão" }));

async function fill(user: ReturnType<typeof userEvent.setup>) {
  await user.type(input(/Pergunta/), "2 + 2?");
  await user.type(input(/Alternativa A/), "4");
  await user.type(input(/Alternativa B/), "5");
}

describe("formulário de questão", () => {
  it("aponta a pergunta e as duas primeiras alternativas e não envia", async () => {
    const { user, onSave } = renderForm();

    await submit(user);

    expect(await screen.findByText("Informe a pergunta.")).toBeInTheDocument();
    expect(screen.getByText("Informe a alternativa A.")).toBeInTheDocument();
    expect(screen.getByText("Informe a alternativa B.")).toBeInTheDocument();
    expect(input(/Pergunta/)).toHaveFocus();
    expect(input(/Alternativa C/)).toHaveAttribute("aria-required", "false");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("envia só as alternativas preenchidas, com a correta marcada", async () => {
    const { user, onSave } = renderForm();
    await fill(user);
    await user.selectOptions(input(/Indice da correta/), "B");

    await submit(user);

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({
        text: "2 + 2?",
        question_type: "multiple_choice",
        alternatives_attributes: [{ text: "4", correct: false }, { text: "5", correct: true }],
      }),
    );
  });

  it("põe o `details` da API no campo", async () => {
    const { user } = renderForm(vi.fn().mockRejectedValue(apiError(422, { error: { details: { text: ["Pergunta recusada."] } } })));
    await fill(user);

    await submit(user);

    expect(await screen.findByText("Pergunta recusada.")).toBeInTheDocument();
    expect(input(/Pergunta/)).toHaveFocus();
  });
});
