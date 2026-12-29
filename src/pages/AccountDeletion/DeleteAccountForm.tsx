import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { markAccountRemoved } from "../../auth/signed-out-flag";
import { sessionStore } from "../../auth/storage";
import { useAuth } from "../../hooks/useAuth";
import { deleteProfylaAccount } from "../../services/account";
import { DELETE_ACCOUNT_LABEL } from "../../utils/account-deletion";
import { getApiErrorMessage, getApiErrorStatus } from "../../utils/api-error";
import { applyApiFieldErrors } from "../../utils/form-errors";
import { Actions, Button, Input } from "../CandidateKit/styles";
import { FormField, RequiredNote } from "../StaffKit/FormField";
import { FieldError } from "../StaffKit/styles";
import { CONFIRMATION_WORD, deletionSchema, type DeletionValues } from "./schema";

const SERVICE_UNAVAILABLE = 503;

function failureMessage(error: unknown): string {
  return getApiErrorStatus(error) === SERVICE_UNAVAILABLE
    ? "Não deu para excluir agora e nada foi apagado. Tente de novo em instantes."
    : getApiErrorMessage(error, "Não foi possível excluir a sua conta. Tente de novo.");
}

export function DeleteAccountForm() {
  const { user, me, logout } = useAuth();
  const { register, handleSubmit, setError, formState } = useForm<DeletionValues>({
    resolver: zodResolver(deletionSchema),
    defaultValues: { confirmation: "" },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;
  const busy = isSubmitting || isSubmitSuccessful;

  async function deleteAccount() {
    try {
      const { accountDeleted } = await deleteProfylaAccount({ confirmation: CONFIRMATION_WORD });
      markAccountRemoved(sessionStore(), accountDeleted);
    } catch (error) {
      if (!applyApiFieldErrors(error, ["confirmation"], setError)) setError("root", { message: failureMessage(error) });
      return;
    }
    await logout();
  }

  return (
    <form noValidate onSubmit={handleSubmit(deleteAccount)} style={{ display: "grid", gap: "16px" }}>
      <p>Você está na conta {user?.email}. A exclusão não pode ser desfeita.</p>
      {me?.hasCompany ? (
        <p>Você faz parte de uma empresa: ela, o plano e o seu acesso à equipe continuam. Apagamos só os seus dados de candidato.</p>
      ) : null}
      <RequiredNote />
      <FormField label={`Digite ${CONFIRMATION_WORD} para confirmar`} required error={errors.confirmation?.message}>
        {(props) => <Input {...props} autoComplete="off" autoCapitalize="characters" {...register("confirmation")} />}
      </FormField>
      {errors.root ? <FieldError role="alert">{errors.root.message}</FieldError> : null}
      <Actions>
        <Button type="submit" tone="danger" disabled={busy}>
          {busy ? "Excluindo..." : DELETE_ACCOUNT_LABEL}
        </Button>
      </Actions>
    </form>
  );
}
