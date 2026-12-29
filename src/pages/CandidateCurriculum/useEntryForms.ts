import toast from "react-hot-toast";
import { useApiForm } from "../../hooks/useApiForm";
import {
  createAcademic,
  createDocument,
  createEmployment,
  createProfessionalLink,
  createSocialLink,
} from "../../services/curriculum";
import {
  academicSchema,
  documentSchema,
  emptyAcademic,
  emptyDocument,
  emptyEmployment,
  emptyLink,
  employmentSchema,
  linkSchema,
  toAcademicParams,
  toDocumentParams,
  toEmploymentParams,
} from "./entrySchemas";

/**
 * Os cadastros do currículo (formação, experiência, links e documentos). Ficam na página, e não em cada etapa,
 * para o que foi digitado continuar lá quando a pessoa troca de etapa.
 */
export function useEntryForms(onAdded: () => Promise<void>) {
  const academic = useApiForm({
    schema: academicSchema,
    defaultValues: emptyAcademic,
    fields: ["title", "institution", "degree", "start_date", "end_date"],
    errorMessage: "Erro ao cadastrar formação.",
  });
  const employment = useApiForm({
    schema: employmentSchema,
    defaultValues: emptyEmployment,
    fields: ["company_name", "position", "salary", "start_date", "end_date", "leaving_reason"],
    errorMessage: "Erro ao cadastrar experiência.",
  });
  const professional = useApiForm({ schema: linkSchema, defaultValues: emptyLink, fields: ["title", "link"], errorMessage: "Erro ao cadastrar link." });
  const social = useApiForm({ schema: linkSchema, defaultValues: emptyLink, fields: ["title", "link"], errorMessage: "Erro ao cadastrar link." });
  const document = useApiForm({
    schema: documentSchema,
    defaultValues: emptyDocument,
    fields: ["document_name", "document_number", "image"],
    errorMessage: "Erro ao anexar documento.",
  });

  function onSubmit<T extends object>(entry: ReturnType<typeof useApiForm<T>>, create: (values: T) => Promise<unknown>, successMessage: string, emptyValues: T) {
    return entry.submit(async (values) => {
      await create(values);
      entry.form.reset(emptyValues);
      toast.success(successMessage);
      await onAdded();
    });
  }

  return {
    academic: { form: academic.form, onSubmit: onSubmit(academic, (values) => createAcademic(toAcademicParams(values)), "Formação adicionada.", emptyAcademic) },
    employment: { form: employment.form, onSubmit: onSubmit(employment, (values) => createEmployment(toEmploymentParams(values)), "Experiência adicionada.", emptyEmployment) },
    professional: { form: professional.form, onSubmit: onSubmit(professional, createProfessionalLink, "Link adicionado.", emptyLink) },
    social: { form: social.form, onSubmit: onSubmit(social, createSocialLink, "Link adicionado.", emptyLink) },
    document: { form: document.form, onSubmit: onSubmit(document, (values) => createDocument(toDocumentParams(values)), "Documento adicionado.", emptyDocument) },
  };
}
