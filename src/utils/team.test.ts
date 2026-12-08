import type { Team } from "../services/team/dto";
import { buildInvite, inviteWhatsappHref, isLastAdmin } from "./team";

const member = (overrides: Partial<Team.Member>): Team.Member => ({
  id: 1,
  core_user_id: "u1",
  name: "Ana",
  email: "ana@exemplo.com",
  phone: null,
  avatar_url: null,
  role: "admin",
  org_role: "ADMIN",
  support: false,
  expires_at: null,
  position: null,
  recruiter_id: null,
  active: true,
  self: false,
  ...overrides,
});

describe("equipe", () => {
  it("convite por e-mail confere o formato e usa minúsculas", () => {
    expect(buildInvite("email", " Bia@Exemplo.com ", "recruiter")).toEqual({ ok: true, params: { email: "bia@exemplo.com", role: "recruiter" } });
    expect(buildInvite("email", "sem-arroba", "admin").ok).toBe(false);
  });

  it("convite por WhatsApp manda o número completo", () => {
    expect(buildInvite("whatsapp", "(62) 99406-9668", "admin")).toEqual({ ok: true, params: { phone: "5562994069668", role: "admin" } });
    expect(buildInvite("whatsapp", "123", "admin").ok).toBe(false);
  });

  it("monta o link do WhatsApp com o convite escrito, ou nada se faltar dado", () => {
    const href = inviteWhatsappHref("5562994069668", "Padaria", "https://profyla.test/convite/abc");
    expect(href.startsWith("https://wa.me/5562994069668?text=")).toBe(true);
    expect(decodeURIComponent(href)).toContain("https://profyla.test/convite/abc");
    expect(inviteWhatsappHref(undefined, "Padaria", "https://x")).toBe("");
    expect(inviteWhatsappHref("5562994069668", "Padaria", undefined)).toBe("");
  });

  it("o último administrador não pode sair nem ser rebaixado", () => {
    const only = member({ id: 1 });
    const recruiter = member({ id: 2, role: "recruiter" });
    expect(isLastAdmin([only, recruiter], only)).toBe(true);
    expect(isLastAdmin([only, member({ id: 3 })], only)).toBe(false);
    expect(isLastAdmin([only, recruiter], recruiter)).toBe(false);
    // O acesso temporário do suporte não conta como administrador da empresa.
    expect(isLastAdmin([only, member({ id: 4, support: true })], only)).toBe(true);
  });
});
