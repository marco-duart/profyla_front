import type { ChangeEvent } from "react";
import { z } from "zod";

/** Preenchido de verdade (a API trata só espaços como vazio). O texto vai como foi digitado. */
export const requiredText = (message: string) => z.string().refine((value) => value.trim() !== "", message);

/** Campo do React Hook Form cujo valor passa por uma máscara a cada tecla. */
export const maskedField = <T extends { onChange: (value: string) => void }>(field: T, mask: (value: string) => string) => ({
  ...field,
  onChange: (event: ChangeEvent<HTMLInputElement>) => field.onChange(mask(event.target.value)),
});
