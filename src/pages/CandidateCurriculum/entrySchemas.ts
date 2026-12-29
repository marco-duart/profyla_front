import { z } from "zod";
import type { CreateAcademic, CreateDocument, CreateEmployment } from "../../services/curriculum/dto";
import { requiredText } from "../../utils/form-rules";
import { currencyToDecimal } from "../../utils/masks";

const startDate = z.string().min(1, "Informe a data de início.");
const link = z.string().min(1, "Informe a URL.").refine((value) => URL.canParse(value), "Informe uma URL completa, como https://...");

export const academicSchema = z.object({
  title: requiredText("Informe o curso ou título."),
  institution: requiredText("Informe a instituição."),
  degree: requiredText("Informe o grau."),
  start_date: startDate,
  end_date: z.string(),
});
export type AcademicValues = z.infer<typeof academicSchema>;
export const emptyAcademic: AcademicValues = { title: "", institution: "", degree: "", start_date: "", end_date: "" };

export const toAcademicParams = (values: AcademicValues): CreateAcademic.Params => ({
  title: values.title,
  institution: values.institution,
  degree: values.degree,
  start_date: values.start_date,
  end_date: values.end_date || undefined,
});

export const employmentSchema = z.object({
  company_name: requiredText("Informe a empresa."),
  position: requiredText("Informe o cargo."),
  salary: z.string(),
  start_date: startDate,
  end_date: z.string(),
  leaving_reason: z.string(),
});
export type EmploymentValues = z.infer<typeof employmentSchema>;
export const emptyEmployment: EmploymentValues = { company_name: "", position: "", salary: "", start_date: "", end_date: "", leaving_reason: "" };

export const toEmploymentParams = (values: EmploymentValues): CreateEmployment.Params => ({
  company_name: values.company_name,
  position: values.position,
  salary: currencyToDecimal(values.salary) || undefined,
  start_date: values.start_date,
  end_date: values.end_date || undefined,
  leaving_reason: values.leaving_reason || undefined,
});

export const linkSchema = z.object({ title: requiredText("Informe o título."), link });
export type LinkValues = z.infer<typeof linkSchema>;
export const emptyLink: LinkValues = { title: "", link: "" };

export const documentSchema = z.object({
  document_name: requiredText("Informe o nome do documento."),
  document_number: requiredText("Informe o número."),
  image: z.instanceof(File).nullable(),
});
export type DocumentValues = z.infer<typeof documentSchema>;
export const emptyDocument: DocumentValues = { document_name: "", document_number: "", image: null };

export const toDocumentParams = (values: DocumentValues): CreateDocument.Params => ({
  document_name: values.document_name,
  document_number: values.document_number,
  image: values.image ?? undefined,
});
