import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { apiError } from "../../test/fixtures";
import { CompanyForm } from "./CompanyForm";

const profile = {
  company_name: "Padaria Pão Quente",
  document: null,
  whatsapp: null,
  logo_url: null,
  sector: "Alimentos",
  company_size: 8,
  company_location: "Goiânia",
} as unknown as Parameters<typeof CompanyForm>[0]["profile"];

function renderForm(onSave = vi.fn().mockResolvedValue(profile)) {
  render(<CompanyForm profile={profile} readOnly={false} portalUrl="" onSave={onSave} />);
  return { onSave, user: userEvent.setup() };
}

const input = (label: RegExp) => screen.getByLabelText(label);
const submit = (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole("button", { name: "Salvar" }));

describe("formulário da empresa", () => {
  it("aponta o nome apagado e não envia", async () => {
    const { user, onSave } = renderForm();
    await user.clear(input(/Nome da empresa/));

    await submit(user);

    expect(await screen.findByText("Digite o nome da empresa com pelo menos 2 letras.")).toBeInTheDocument();
    expect(input(/Nome da empresa/)).toHaveFocus();
    expect(input(/Nome da empresa/)).toHaveAttribute("aria-invalid", "true");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("envia só o que mudou", async () => {
    const { user, onSave } = renderForm();
    await user.clear(input(/Setor/));
    await user.type(input(/Setor/), "Varejo");

    await submit(user);

    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ sector: "Varejo" }));
  });

  it("põe o `details` da API no campo", async () => {
    const { user } = renderForm(vi.fn().mockRejectedValue(apiError(422, { error: { details: { company_location: ["Local recusado."] } } })));
    await user.type(input(/^Local/), " - GO");

    await submit(user);

    expect(await screen.findByText("Local recusado.")).toBeInTheDocument();
    expect(input(/^Local/)).toHaveFocus();
  });
});
