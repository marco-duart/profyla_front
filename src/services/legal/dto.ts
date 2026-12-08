export namespace Legal {
  // Termos de uso e privacidade gerais são do portal da conta Maaxis; aqui ficam só os textos do Profyla.
  export type Kind = "assessment_notice" | "talent_pool";

  // A política de privacidade do Profyla mora no próprio site (content/legal/privacy.ts), fora da API.
  export type Document = {
    kind: Kind | "privacy";
    version: string;
    content: string;
    published_at: string;
  };

  export type ConsentItem = {
    kind: Kind;
    version: string;
    accepted: boolean;
    accepted_at: string | null;
  };

  export type Consents = {
    documents: ConsentItem[];
    pending: Kind[];
  };
}
