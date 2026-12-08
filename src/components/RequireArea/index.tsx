import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Splash } from "../AuthCard";
import { useAuth } from "../../hooks/useAuth";
import { BannedScreen } from "../../pages/Auth/BannedScreen";
import { ChooseCompanyScreen, CompanyProblemScreen, OnboardingScreen } from "../../pages/Auth/CompanyGateScreens";
import { EntryScreen } from "../../pages/Auth/EntryScreen";
import { SessionProblem } from "../../pages/Auth/SessionProblem";
import { decideGuard, type GuardArea } from "./guard";

/**
 * Porta de cada área: exige login (Maaxis) e o papel da área. Sem isso, mostra a tela certa (entrar, ativar o
 * Profyla, escolher a empresa, conta suspensa...), sem formulário de senha em lugar nenhum.
 */
export function RequireArea({ area, children }: { area: GuardArea; children: ReactNode }) {
  const { status, isPlatformAdmin, banned, companyFlow } = useAuth();
  const location = useLocation();
  const action = decideGuard({ area, status, platformAdmin: isPlatformAdmin, banned, companyFlow });

  switch (action.kind) {
    case "wait":
      return <Splash />;
    case "entry":
      return <EntryScreen returnTo={`${location.pathname}${location.search}`} />;
    case "problem":
      return <SessionProblem kind={action.problem} />;
    case "redirect-home":
      return <Navigate to="/" replace />;
    case "banned":
      return <BannedScreen reason={action.reason} />;
    case "company-flow": {
      const flow = action.flow;
      if (flow.step === "onboarding") return <OnboardingScreen />;
      if (flow.step === "choose-company") return <ChooseCompanyScreen />;
      return <CompanyProblemScreen kind={flow.step} orgId={flow.orgId} />;
    }
    case "allow":
      return <>{children}</>;
  }
}
