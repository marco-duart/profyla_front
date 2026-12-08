import { validateCompanyForm } from "./company-form";

describe("validateCompanyForm", () => {
  it("monta o corpo com o WhatsApp completo e sem CNPJ quando ele é opcional", () => {
    expect(validateCompanyForm({ name: "  Padaria Pão Quente ", whatsapp: "(62) 99406-9668", cnpj: "" })).toEqual({
      ok: true,
      params: { company_name: "Padaria Pão Quente", whatsapp: "5562994069668" },
    });
  });

  it("com CNPJ certo, manda só os números e o tipo", () => {
    expect(validateCompanyForm({ name: "Padaria", whatsapp: "62994069668", cnpj: "11.222.333/0001-81" })).toEqual({
      ok: true,
      params: { company_name: "Padaria", whatsapp: "5562994069668", document: "11222333000181", document_type: "CNPJ" },
    });
  });

  it("aponta cada campo errado, em português simples", () => {
    const result = validateCompanyForm({ name: "P", whatsapp: "123", cnpj: "11.222.333/0001-82" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(["cnpj", "name", "whatsapp"]);
    expect(Object.values(result.errors).join(" ")).not.toMatch(/organiza|token/i);
  });
});
