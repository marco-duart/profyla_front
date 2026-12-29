import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { apiError } from "../../test/fixtures";
import { InviteForm } from "./InviteForm";

function renderForm(onInvite = vi.fn()) {
  render(<InviteForm onInvite={onInvite} />);
  return { onInvite, user: userEvent.setup() };
}

const contact = () => screen.getByLabelText(/da pessoa/);
const submit = (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole("button", { name: "Enviar convite" }));

describe("formulário de convite", () => {
  it("aponta o contato que falta e não envia", async () => {
    const { user, onInvite } = renderForm();

    await submit(user);

    expect(await screen.findByText("Digite um e-mail válido.")).toBeInTheDocument();
    expect(contact()).toHaveFocus();
    expect(contact()).toHaveAttribute("aria-invalid", "true");
    expect(onInvite).not.toHaveBeenCalled();
  });

  it("envia e-mail normalizado e papel, e limpa o contato", async () => {
    const { user, onInvite } = renderForm();
    await user.type(contact(), "Bia@Empresa.com");

    await submit(user);

    await waitFor(() => expect(onInvite).toHaveBeenCalledWith({ email: "bia@empresa.com", role: "recruiter" }, "email"));
    expect(contact()).toHaveValue("");
  });

  it("põe o `details` de telefone no campo de contato", async () => {
    const { user } = renderForm(vi.fn().mockRejectedValue(apiError(422, { error: { details: { phone: ["Telefone já convidado."] } } })));
    await user.selectOptions(screen.getByLabelText(/Convidar por/), "whatsapp");
    await user.type(contact(), "62999999999");

    await submit(user);

    expect(await screen.findByText("Telefone já convidado.")).toBeInTheDocument();
    expect(contact()).toHaveFocus();
  });

  it("mostra no formulário o erro que não é de campo", async () => {
    const { user } = renderForm(vi.fn().mockRejectedValue(apiError(422, { error: { message: "Essa pessoa já está na equipe." } })));
    await user.type(contact(), "bia@empresa.com");

    await submit(user);

    expect(await screen.findByRole("alert")).toHaveTextContent("Essa pessoa já está na equipe.");
  });
});
