import { useCallback, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { PageSkeleton } from "../../components/PageSkeleton";
import { useLoad } from "../../hooks/useLoad";
import { getInDepthDiscReport } from "../../services/admin/in-depth-disc";
import type { AdminInDepthDisc } from "../../services/admin/in-depth-disc/dto";
import { formatDate } from "../../utils/format";
import { IN_DEPTH_DISC_NAME, profileTendency } from "../../utils/in-depth-disc";
import { Actions, Button, Hero, Lead, Meta, Page, Panel, PanelTitle } from "../StaffKit/styles";
import { DecisionStyleBlock, FactorsBlock, MomentBlock, SectionBlock } from "./ReportBlocks";
import { Document, Index, Layout, printPageStyles, ReportPage } from "./styles";

type Entry = { id: string; title: string; content: ReactNode };

function reportEntries(report: AdminInDepthDisc.Report): Entry[] {
  return [
    { id: "fatores", title: "Fatores", content: <FactorsBlock id="fatores" factors={report.factors} /> },
    { id: "momento", title: "Momento atual", content: <MomentBlock id="momento" moment={report.moment} /> },
    { id: "decisao", title: "Estilo de decisão", content: <DecisionStyleBlock id="decisao" style={report.decision_style} /> },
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
        <Lead>{profileTendency(report.profile)}</Lead>
        <Actions>
          <Button type="button" tone="brand" onClick={() => window.print()}>Imprimir / salvar PDF</Button>
        </Actions>
      </Hero>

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
