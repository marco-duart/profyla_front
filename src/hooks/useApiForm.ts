import { zodResolver } from "@hookform/resolvers/zod";
import { type DefaultValues, type FieldValues, type Path, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import type { z } from "zod";
import { getApiErrorMessage } from "../utils/api-error";
import { applyApiFieldErrors } from "../utils/form-errors";

type Options<T extends FieldValues> = {
  schema: z.ZodType<T, T>;
  defaultValues: DefaultValues<T>;
  /** Na ordem em que aparecem na tela. */
  fields: readonly Path<T>[];
  /** Toast do erro que não pertence a nenhum campo. */
  errorMessage: string;
};

/** Formulário validado pelo schema, com os erros da API levados aos campos. */
export function useApiForm<T extends FieldValues>({ schema, defaultValues, fields, errorMessage }: Options<T>) {
  const form = useForm<T, unknown, T>({ resolver: zodResolver(schema), defaultValues });

  const submit = (save: (values: T) => Promise<void>) =>
    form.handleSubmit(async (values) => {
      try {
        await save(values);
      } catch (error) {
        if (!applyApiFieldErrors(error, fields, form.setError)) toast.error(getApiErrorMessage(error, errorMessage));
      }
    });

  return { form, submit };
}
