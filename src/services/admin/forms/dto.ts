export namespace AdminForm {
  export type Field = {
    id: number;
    question: string;
    response_type: "text" | "string" | "number" | "boolean" | "date";
  };

  export type Item = {
    id: number;
    title: string;
    description: string;
    department: string;
    // Modelo da plataforma (company_id nulo): a empresa só lê e duplica. A lista do servidor traz `company_id`
    // (nulo = global); o detalhe e a cópia trazem `global`.
    global?: boolean;
    company_id?: number | null;
    // O detalhe do servidor devolve as perguntas em `questions` (`fields` é o nome antigo).
    questions?: Field[];
    fields?: Field[];
  };

  export type UpsertParams = { title: string; description: string; department: string };
  export type FieldParams = { question: string; response_type: Field["response_type"] };
}
