import { z } from "zod";
import { buildProfileUpdate, type ProfileFormValues } from "../../utils/company-profile";

/** Na ordem em que aparecem na tela. */
export const COMPANY_FIELDS = [
  "company_name",
  "document",
  "whatsapp",
  "sector",
  "company_size",
  "company_location",
] as const satisfies readonly (keyof ProfileFormValues)[];

const shape = z.object({
  company_name: z.string(),
  document: z.string(),
  whatsapp: z.string(),
  sector: z.string(),
  company_size: z.string(),
  company_location: z.string(),
});

/** As regras valem sobre o que mudou em relação a `original` (ver `buildProfileUpdate`). */
export const companySchema = (original: ProfileFormValues) =>
  shape.superRefine((values, context) => {
    const result = buildProfileUpdate(original, values);
    if (result.ok) return;
    for (const [field, message] of Object.entries(result.errors)) {
      context.addIssue({ code: "custom", path: [field], message });
    }
  });
