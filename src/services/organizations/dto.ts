export namespace Organization {
  // `POST /api/company/organizations`: nome, WhatsApp e CNPJ (os dados são da conta Maaxis, valem para todos os apps).
  export type CreateParams = {
    company_name: string;
    whatsapp: string;
    document?: string;
    document_type?: "CNPJ" | "CPF";
  };
}
