import { Navigate, useNavigate } from "react-router-dom";
import { areaHome, writeLastArea, type Area } from "../../auth/areas";
import { localStore } from "../../auth/storage";
import { AuthCard, Splash } from "../../components/AuthCard";
import { ActionButton, Actions, OptionButton, OptionGrid, OptionHint, OptionLabel } from "../../components/AuthCard/styles";
import { useAuth } from "../../hooks/useAuth";

const OPTIONS: Record<Area, { label: string; hint: string }> = {
  candidate: { label: "Quero me candidatar", hint: "Currículo, vagas abertas e as minhas candidaturas." },
  company: { label: "Quero contratar", hint: "Vagas, processos seletivos e candidatos da empresa." },
  platform: { label: "Equipe Maaxis", hint: "Catálogos, modelos e moderação do Profyla." },
};

/** `/escolher`: a pessoa tem mais de um papel (candidata e recrutadora, por exemplo) e escolhe por onde entrar. */
export function ChooseAreaPage() {
  const { status, roles, logout } = useAuth();
  const navigate = useNavigate();

  if (status === "loading") return <Splash />;
  if (status !== "signedIn") return <Navigate to="/entrar" replace />;
  if (roles.length === 1) return <Navigate to={areaHome(roles[0])} replace />;

  const open = (area: Area) => {
    writeLastArea(localStore(), area);
    navigate(areaHome(area), { replace: true });
  };

  return (
    <AuthCard title="Como você quer entrar?" subtitle="Você pode trocar a qualquer momento, no menu.">
      <OptionGrid>
        {roles.map((area) => (
          <OptionButton key={area} type="button" onClick={() => open(area)}>
            <OptionLabel>{OPTIONS[area].label}</OptionLabel>
            <OptionHint>{OPTIONS[area].hint}</OptionHint>
          </OptionButton>
        ))}
      </OptionGrid>
      <Actions>
        <ActionButton type="button" variant="ghost" onClick={() => void logout()}>
          Sair
        </ActionButton>
      </Actions>
    </AuthCard>
  );
}
