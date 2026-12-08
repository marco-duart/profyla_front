import { authStore } from "../../auth/instance";
import api from "../../configs/api";
import { companyFixture, meFixture } from "../../test/fixtures";
import { novidadesService } from "./index";

const get = vi.spyOn(api, "get");
const post = vi.spyOn(api, "post");
const item = { id: "0192f0a1-7c1e-7b8a-9a51-3f1f0f6a2b10", slug: "promo-dita", kind: "SYSTEM_PROMO", title: "Atenda no WhatsApp com o Dita" };

const user = (coreUserId: string) => ({ ...meFixture().user, coreUserId });
const signIn = (coreUserId: string, orgId = "org-1") =>
  authStore.setMe(meFixture({ user: user(coreUserId), companies: [companyFixture({ coreOrgId: orgId })] }));
const at = (pathname: string) => Object.defineProperty(window, "location", { value: { pathname }, configurable: true });

describe("novidadesService", () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    post.mockResolvedValue({ data: null });
    authStore.setStatus("signedOut");
    at("/candidate/home");
  });

  it("pede o placement ao backend do Profyla e guarda por 5 minutos", async () => {
    signIn("user-ana");
    get.mockResolvedValue({ data: { data: [item], placement: "web.dashboard" } });

    const first = await novidadesService.list("web.dashboard");
    const second = await novidadesService.list("web.dashboard");

    expect(first.map((n) => n.title)).toEqual(["Atenda no WhatsApp com o Dita"]);
    expect(second).toEqual(first);
    expect(get).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledWith("/api/novidades", { params: { placement: "web.dashboard" } });
  });

  it("o cache não passa de um usuário para outro (candidato x equipe veem feeds diferentes)", async () => {
    get.mockResolvedValueOnce({ data: { data: [item] } }).mockResolvedValueOnce({ data: { data: [] } });

    signIn("user-candidata");
    expect(await novidadesService.list("web.novidades")).toHaveLength(1);
    signIn("user-recrutadora");
    expect(await novidadesService.list("web.novidades")).toHaveLength(0);

    expect(get).toHaveBeenCalledTimes(2);
  });

  it("na área da empresa, trocar de empresa busca de novo (o público do aviso muda)", async () => {
    at("/staff/home");
    get.mockResolvedValueOnce({ data: { data: [item] } }).mockResolvedValueOnce({ data: { data: [] } });

    signIn("user-gestora", "org-1");
    expect(await novidadesService.list("web.dashboard")).toHaveLength(1);
    signIn("user-gestora", "org-2");
    expect(await novidadesService.list("web.dashboard")).toHaveLength(0);

    expect(get).toHaveBeenCalledTimes(2);
  });

  it("erro do backend vira lista vazia, sem lançar", async () => {
    signIn("user-falha");
    get.mockRejectedValue(new Error("500"));

    await expect(novidadesService.list("web.dashboard")).resolves.toEqual([]);
  });

  it("o clique é enviado na hora, em lote, para /api/novidades/events", () => {
    novidadesService.click(item.id, "web.novidades");

    expect(post).toHaveBeenCalledWith("/api/novidades/events", { events: [{ announcementId: item.id, placement: "web.novidades", type: "CLICK" }] });
  });
});
