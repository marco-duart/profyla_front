import { useEffect, useState } from "react";
import { PageSkeleton } from "../../components/PageSkeleton";
import { getPlatformMetrics } from "../../services/platform";
import type { Platform } from "../../services/platform/dto";
import { Hero, Lead, Meta, Page, StatGrid, StatLabel, StatTile, StatValue } from "../StaffKit/styles";

/** Números gerais do Profyla, só para a equipe Maaxis. */
export function PlatformHomePage() {
  const [metrics, setMetrics] = useState<Platform.Metrics | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getPlatformMetrics().then(setMetrics).catch(() => setFailed(true));
  }, []);

  if (failed) return <Page><Meta>Não foi possível carregar os números agora. Tente de novo em instantes.</Meta></Page>;
  if (!metrics) return <PageSkeleton kit="staff" rows={2} />;

  const tiles: Array<{ label: string; value: number }> = [
    { label: "Empresas", value: metrics.companies.total },
    { label: "Empresas com plano de suporte", value: metrics.companies.serving },
    { label: "Contas", value: metrics.users.total },
    { label: "Contas bloqueadas", value: metrics.users.banned },
    { label: "Candidatos", value: metrics.candidates },
    { label: "Recrutadores", value: metrics.recruiters },
    { label: "Vagas", value: metrics.job_postings },
    { label: "Processos seletivos", value: metrics.hiring_processes.total },
    { label: "Processos abertos", value: metrics.hiring_processes.open },
    { label: "Candidaturas", value: metrics.applications },
  ];

  return (
    <Page>
      <Hero>
        <h2>Números gerais</h2>
        <Lead>Uma visão do Profyla inteiro.</Lead>
      </Hero>
      <StatGrid>
        {tiles.map((tile) => (
          <StatTile key={tile.label}>
            <StatLabel>{tile.label}</StatLabel>
            <StatValue>{tile.value}</StatValue>
          </StatTile>
        ))}
      </StatGrid>
    </Page>
  );
}
