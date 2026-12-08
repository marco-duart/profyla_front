import { requestPolicy } from "./request-policy";

describe("requestPolicy", () => {
  it("/api/me leva o login, sem empresa", () => {
    expect(requestPolicy("/api/me")).toEqual({ auth: true, org: false });
  });

  it("cadastrar e ativar empresa acontecem antes de haver empresa em uso", () => {
    expect(requestPolicy("/api/company/organizations")).toEqual({ auth: true, org: false });
    expect(requestPolicy("/api/company/organizations/org-1/activate")).toEqual({ auth: true, org: false });
  });

  it("a área da empresa leva login e X-Org-Id", () => {
    expect(requestPolicy("/api/company/team")).toEqual({ auth: true, org: true });
    expect(requestPolicy("/api/admins/job_postings?page=2")).toEqual({ auth: true, org: true });
    expect(requestPolicy("https://api.profyla.test/api/company/profile")).toEqual({ auth: true, org: true });
  });

  it("plataforma, candidato e conta levam login, sem empresa", () => {
    for (const url of ["/api/platform/users", "/api/candidates/applications", "/api/account", "/api/account/photo"]) {
      expect(requestPolicy(url)).toEqual({ auth: true, org: false });
    }
  });

  it("novidades só levam a empresa quando a página é da área da empresa", () => {
    expect(requestPolicy("/api/novidades", "/staff/home")).toEqual({ auth: true, org: true });
    expect(requestPolicy("/api/novidades", "/candidate/novidades")).toEqual({ auth: true, org: false });
    expect(requestPolicy("/api/novidades", "")).toEqual({ auth: true, org: false });
  });

  it("vagas públicas, textos legais e descadastro nunca levam nada", () => {
    for (const url of ["/api/job_postings", "/api/public/jobs/10", "/api/legal/talent_pool", "/api/email_preferences/unsubscribe", "/api/companyx"]) {
      expect(requestPolicy(url)).toEqual({ auth: false, org: false });
    }
    expect(requestPolicy(undefined)).toEqual({ auth: false, org: false });
  });
});
