export namespace Account {
  export type Response = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    cpf: string | null;
    platform_role?: string;
    candidate_id: number | null;
    avatar_url?: string | null;
    photo_url?: string | null;
  };
}

export namespace UpdateAccount {
  // Nome e WhatsApp são da conta Maaxis (o servidor repassa ao Core); e-mail e senha só mudam no portal.
  export type Params = {
    name?: string;
    phone?: string | null;
  };

  export type Response = {
    message: string;
    user: {
      id: number;
      name: string;
      email: string;
      phone: string | null;
    };
  };
}

export namespace EmailPreferences {
  export type Category = "opportunities" | "birthday" | "digest";
  export type Preferences = Record<Category, boolean>;
  export type Response = { preferences: Preferences };
}
