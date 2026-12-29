const env = {
  BASE_URL: import.meta.env.VITE_BASE_URL as string,
  // Login único Maaxis (contrato de integração §2.3). Os valores de produção vêm do ambiente de build.
  MAAXIS_ISSUER: (import.meta.env.VITE_MAAXIS_ISSUER as string | undefined) ?? "",
  MAAXIS_CLIENT_ID: (import.meta.env.VITE_MAAXIS_CLIENT_ID as string | undefined) || "profyla-web",
  // Portal da conta ("Minha conta" e a Conta Maaxis da empresa). O servidor devolve o endereço em /api/me; este valor é o reserva (sem login).
  MAAXIS_PORTAL_URL: (import.meta.env.VITE_MAAXIS_PORTAL_URL as string | undefined) ?? "",
};

export { env };
