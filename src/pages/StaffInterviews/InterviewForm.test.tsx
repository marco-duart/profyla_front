import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { apiError } from "../../test/fixtures";
import { InterviewForm } from "./InterviewForm";

const stage = { id: 3, title: "Conversa com RH" } as Parameters<typeof InterviewForm>[0]["stages"][number];

function renderForm(onSave = vi.fn()) {
  render(
    <InterviewForm
      interview={null}
      processPicker={{ value: "", options: [], onChange: vi.fn() }}
      stages={[stage]}
      applications={[]}
      onSave={onSave}
      onClear={vi.fn()}
    />,
  );
  return { onSave, user: userEvent.setup() };
}

const input = (label: RegExp) => screen.getByLabelText(label);
const submit = (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole("button", { name: "Criar entrevista" }));

async function fill(user: ReturnType<typeof userEvent.setup>) {
  await user.selectOptions(input(/Etapa \*/), "3");
  await user.type(input(/Data e horário/), "2027-01-10T14:30");
}

describe("formulário de entrevista", () => {
  it("aponta etapa e data que faltam, foca a primeira e não envia", async () => {
    const { user, onSave } = renderForm();

    await submit(user);

    expect(await screen.findByText("Escolha a etapa.")).toBeInTheDocument();
    expect(screen.getByText("Informe a data e o horário.")).toBeInTheDocument();
    expect(input(/Etapa \*/)).toHaveFocus();
    expect(input(/Etapa \*/)).toHaveAttribute("aria-invalid", "true");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("envia o mesmo payload, sem candidatura e sem resumo", async () => {
    const { user, onSave } = renderForm();
    await fill(user);

    await submit(user);

    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(onSave.mock.calls[0][0]).toStrictEqual({
      application_status_id: undefined,
      hiring_process_stage_id: 3,
      date_time: "2027-01-10T14:30",
      interview_type: "online",
      interviewer: "RH",
      interview_method: "solo",
      resume: undefined,
    });
  });

  it("põe o `details` da API no campo", async () => {
    const { user } = renderForm(vi.fn().mockRejectedValue(apiError(422, { error: { details: { interviewer: ["Entrevistador recusado."] } } })));
    await fill(user);

    await submit(user);

    expect(await screen.findByText("Entrevistador recusado.")).toBeInTheDocument();
    expect(input(/Entrevistador/)).toHaveFocus();
  });
});
