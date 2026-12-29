import { useCallback, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { PageSkeleton } from "../../components/PageSkeleton";
import { useLoad } from "../../hooks/useLoad";
import { getInDepthDiscReport } from "../../services/admin/in-depth-disc";
import type { AdminInDepthDisc } from "../../services/admin/in-depth-disc/dto";
import { formatDate } from "../../utils/format";
import { IN_DEPTH_DISC_NAME, profileTendency } from "../../utils/in-depth-disc";
import { Actions, Badge, Button, Hero, Lead, Meta, Page, Panel, PanelTitle } from "../StaffKit/styles";
import { ConsistencyBlock, DecisionStyleBlock, FactorsBlock, MomentBlock, SectionBlock } from "./ReportBlocks";
import { Document, Index, Layout, Notice, printPageStyles, ReportPage } from "./styles";

// Só os sinais que mudam a forma de ler o perfil; os demais ficam nas observações de consistência.
const CAUTION_BY_FLAG: Record<string, string> = {
  undifferentiated: "As respostas não destacaram um estilo, então leia o perfil com cautela.",
  few_cautions: "Quase nenhum ponto de atenção foi marcado. Vale conversar sobre isso para completar a leitura.",
};

const cautions = (flags: string[]) => flags.flatMap((flag) => CAUTION_BY_FLAG[flag] ?? []);

type Entry = { id: string; title: string; content: ReactNode };

function reportEntries(report: AdminInDepthDisc.Report): Entry[] {
  const notes: Entry[] = report.consistency_notes.length
    ? [{ id: "consistencia", title: "Observações de consistência", content: <ConsistencyBlock id="consistencia" notes={report.consistency_notes} /> }]
    : [];

  return [
    { id: "fatores", title: "Fatores", content: <FactorsBlock id="fatores" factors={report.factors} /> },
    { id: "momento", title: "Momento atual", content: <MomentBlock id="momento" moment={report.moment} /> },
    { id: "decisao", title: "Estilo de decisão", content: <DecisionStyleBlock id="decisao" style={report.decision_style} /> },
    ...notes,
    ...report.sections.map((section, index) => {
      const id = `secao-${index + 1}`;
      return { id, title: section.title, content: <SectionBlock id={id} section={section} /> };
    }),
  ];
}

export function StaffInDepthDiscReportPage() {
  printPageStyles();
  const { id, assessmentId } = useParams<{ id: string; assessmentId: string }>();
  const load = useCallback(() => getInDepthDiscReport(Number(assessmentId)), [assessmentId]);
  const { data: report, error, reload } = useLoad(load, "Não foi possível abrir o relatório.");

  const back = (
    <div data-print-hide>
      <Button as={Link} to={`/staff/candidates/${id}`}><FiArrowLeft /> Voltar para a ficha</Button>
    </div>
  );

  if (error) {
    return (
      <Page>
        {back}
        <Panel>
          <Meta role="alert">{error}</Meta>
          <Actions><Button type="button" onClick={reload}>Tentar de novo</Button></Actions>
        </Panel>
      </Page>
    );
  }

  if (!report) return <PageSkeleton kit="staff" rows={4} />;

  const entries = reportEntries(report);

  return (
    <ReportPage>
      {back}
      <Hero>
        <Meta>Relatório de {IN_DEPTH_DISC_NAME}, respondido em {formatDate(report.completed_at)}</Meta>
        <PanelTitle as="h1">{report.candidate_name}</PanelTitle>
        {cautions(report.consistency_flags).map((caution) => (
          <Notice key={caution} role="note">{caution}</Notice>
        ))}
        <Lead>{profileTendency(report.profile)}</Lead>
        {report.consistency === "attention" ? <Badge tone="warning">Ler com atenção</Badge> : null}
        <Actions>
          <Button type="button" tone="brand" onClick={() => window.print()}>Imprimir / salvar PDF</Button>
        </Actions>
      </Hero>
      <Notice role="note">{report.disclaimer}</Notice>

      <Layout>
        <Index aria-label="Índice do relatório">
          <ol>
            {entries.map((entry) => (
              <li key={entry.id}><a href={`#${entry.id}`}>{entry.title}</a></li>
            ))}
          </ol>
        </Index>
        <Document>
          {entries.map((entry) => (
            <div key={entry.id}>{entry.content}</div>
          ))}
        </Document>
      </Layout>
    </ReportPage>
  );
}
