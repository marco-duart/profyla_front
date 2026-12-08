import { screen } from "@testing-library/react";
import { companyFixture } from "../../test/fixtures";
import { renderPage, signedInAuth } from "../../test/render";
import { lockedFeature, PLAN_FEATURE } from "../../utils/plan";
import { PlanLimitNotice } from "./index";

describe("PlanLimitNotice", () => {
  const auth = signedInAuth({ currentCompany: companyFixture({ name: "Padaria Pão Quente" }) });

  it("diz 'Disponível com o Suporte Axis' e leva ao WhatsApp da M.A. Axis", () => {
    renderPage(<PlanLimitNotice limit={lockedFeature(PLAN_FEATURE.export)} />, { auth });

    expect(screen.getByText("Disponível com o Suporte Axis")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Falar com a M.A. Axis" });
    expect(link.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/5562994069668\?text=/);
    expect(decodeURIComponent(link.getAttribute("href") ?? "")).toContain("Padaria Pão Quente");
  });

  it("explica o limite de processos em palavras simples", () => {
    renderPage(<PlanLimitNotice limit={{ feature: PLAN_FEATURE.maxOpenProcesses, limit: 1, current: 1 }} />, { auth });

    expect(screen.getByText(/limite de 1 processo aberto/)).toBeInTheDocument();
    expect(screen.getByText(/continua funcionando/)).toBeInTheDocument();
  });
});
