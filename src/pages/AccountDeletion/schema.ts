import { z } from "zod";

export const CONFIRMATION_WORD = "EXCLUIR";

export const deletionSchema = z.object({
  confirmation: z
    .string()
    .refine(
      (typed) => typed.trim().toUpperCase() === CONFIRMATION_WORD,
      `Digite ${CONFIRMATION_WORD}, com todas as letras, para continuar.`,
    ),
});

export type DeletionValues = z.infer<typeof deletionSchema>;
