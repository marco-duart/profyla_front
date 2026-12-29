import { AXIS_WHATSAPP, featureEnabled, featureValue, formatPlanDate, isPremium, lockedFeature, openProcessLimit, PLAN_FEATURE, planLabel, planLimitCta, planLimitText } from "./plan";
import type { Me } from "../services/me/dto";

const free: Me.Plan = { planKey: null, effectivePlan: null, validUntil: null, features: {} };
const premium: Me.Plan = {
  planKey: "suporte-axis",
  effectivePlan: "suporte-axis",
  validUntil: "2026-12-31T12:00:00Z",
  features: { "profyla.max_open_processes": -1, "profyla.export": true, "profyla.talent_pool": true, "support.priority": true },
};

describe("plano da empresa", () => {
  it("sem os direitos do servidor, vale o plano gratuito", () => {
    expect(openProcessLimit(null)).toBe(1);
    expect(openProcessLimit(free)).toBe(1);
    expect(featureEnabled(free, PLAN_FEATURE.export)).toBe(false);
    expect(featureEnabled(null, PLAN_FEATURE.talentPool)).toBe(false);
    expect(featureValue(free, "outra.coisa")).toBeUndefined();
  });

  it("no Suporte Axis, -1 é sem limite e as funções ficam liberadas", () => {
    expect(openProcessLimit(premium)).toBeNull();
    expect(featureEnabled(premium, PLAN_FEATURE.export)).toBe(true);
    expect(featureEnabled(premium, PLAN_FEATURE.talentPool)).toBe(true);
  });

  it("um limite numérico do servidor vale como está", () => {
    expect(openProcessLimit({ ...free, features: { "profyla.max_open_processes": 5 } })).toBe(5);
  });

  it("diz o plano em palavras, com a validade no fuso de Brasília", () => {
    expect(isPremium(premium)).toBe(true);
    expect(isPremium(free)).toBe(false);
    expect(planLabel(free)).toBe("Gratuito");
    expect(planLabel(premium)).toBe("Suporte Axis até 31/12/2026");
    expect(planLabel({ ...premium, validUntil: null })).toBe("Suporte Axis");
    // Meia-noite UTC ainda é o dia anterior em Brasília.
    expect(formatPlanDate("2027-01-01T01:00:00Z")).toBe("31/12/2026");
    expect(formatPlanDate("lixo")).toBe("");
  });

  describe("aviso de limite", () => {
    it("fala do limite de processos, no singular e no plural", () => {
      expect(planLimitText({ feature: PLAN_FEATURE.maxOpenProcesses, limit: 1, current: 1 })).toBe(
        "Você chegou ao limite de 1 processo aberto do seu plano.",
      );
      expect(planLimitText({ feature: PLAN_FEATURE.maxOpenProcesses, limit: 3, current: 3 })).toBe(
        "Você chegou ao limite de 3 processos abertos do seu plano.",
      );
    });

    it("diz o que só existe no Suporte Axis", () => {
      expect(planLimitText(lockedFeature(PLAN_FEATURE.export))).toMatch(/exportação.*só no Suporte Axis/);
      expect(planLimitText(lockedFeature(PLAN_FEATURE.talentPool))).toMatch(/banco de talentos/i);
      expect(planLimitText({ feature: null, limit: null, current: null })).toMatch(/só no Suporte Axis/);
    });

    it("o botão leva ao WhatsApp da M.A. Axis com a empresa na mensagem", () => {
      const cta = planLimitCta(free, lockedFeature(PLAN_FEATURE.export), "Padaria Pão Quente");
      expect(cta.label).toBe("Falar com a M.A. Axis");
      expect(cta.href.startsWith(`https://wa.me/${AXIS_WHATSAPP}?text=`)).toBe(true);
      expect(decodeURIComponent(cta.href)).toContain("Padaria Pão Quente");
    });

    it("quem já tem o Suporte, em qualquer nível, pede ajuda em vez de ver a oferta", () => {
      const essencial = { ...premium, features: { ...premium.features, "support.priority": false } };
      expect(planLimitCta(premium, lockedFeature(PLAN_FEATURE.export), "X").label).toBe("Pedir ajuda ao Suporte Axis");
      expect(planLimitCta(essencial, lockedFeature(PLAN_FEATURE.export), "X").label).toBe("Pedir ajuda ao Suporte Axis");
    });
  });
});
