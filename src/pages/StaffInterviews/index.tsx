import { formatDateTime } from "../../utils/format";
import { InterviewCalendar } from "./InterviewCalendar";
import { ScorecardDialog } from "./ScorecardDialog";
import { downloadInterviewCalendar } from "../../services/admin/interviews";
import { interviewMethodLabel, interviewStatusLabel, interviewTypeLabel } from "../../utils/labels";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { listAdminApplications } from "../../services/admin/applications";
import type { AdminApplication } from "../../services/admin/applications/dto";
import { getHiring, listHirings } from "../../services/admin/hirings";
import type { AdminHiring } from "../../services/admin/hirings/dto";
import { listJobs } from "../../services/admin/jobs";
import type { AdminJob } from "../../services/admin/jobs/dto";
import {
  createInterview,
  deleteInterview,
  listInterviews,
  updateInterview,
} from "../../services/admin/interviews";
import type { AdminInterview } from "../../services/admin/interviews/dto";
import { getApiErrorMessage } from "../../utils/api-error";
import { ConfirmDialog } from "../StaffKit/ConfirmDialog";
import { Actions, Badge, Button, Empty, Hero, Item, ItemTop, Lead, List, Meta, Page, Panel, PanelTitle, Tab, Tabs } from "../StaffKit/styles";
import { InterviewForm } from "./InterviewForm";

export function StaffInterviewsPage() {
  const [items, setItems] = useState<AdminInterview.Item[]>([]);
  const [applications, setApplications] = useState<AdminApplication.Item[]>([]);
  const [hirings, setHirings] = useState<AdminHiring.Item[]>([]);
  const [jobs, setJobs] = useState<AdminJob.Item[]>([]);
  const [stages, setStages] = useState<AdminHiring.Stage[]>([]);
  const [selectedHiringId, setSelectedHiringId] = useState<string>("");
  const [editing, setEditing] = useState<AdminInterview.Item | null>(null);
  // Cada limpeza ou gravação monta um formulário novo.
  const [formVersion, setFormVersion] = useState(0);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [view, setView] = useState<"list" | "agenda">("list");
  const [scorecardFor, setScorecardFor] = useState<AdminInterview.Item | null>(null);

  async function loadData() {
    const [interviewsResponse, applicationsResponse, hiringsResponse, jobsResponse] = await Promise.all([
      listInterviews(),
      listAdminApplications(),
      listHirings(),
      listJobs(),
    ]);

    setItems(interviewsResponse);
    setApplications(applicationsResponse);
    setHirings(hiringsResponse);
    setJobs(jobsResponse);
  }

  useEffect(() => {
    void loadData();
  }, []);

  const jobTitleById = useMemo(() => {
    const map = new Map<number, string>();
    for (const job of jobs) map.set(job.id, job.title);
    return map;
  }, [jobs]);

  useEffect(() => {
    if (!selectedHiringId) {
      setStages([]);
      return;
    }

    async function loadStages() {
      const detail = await getHiring(Number(selectedHiringId));
      setStages(detail.stages ?? []);
    }

    void loadStages();
  }, [selectedHiringId]);

  function resetForm() {
    setEditing(null);
    setFormVersion((version) => version + 1);
  }

  async function saveInterview(payload: AdminInterview.UpsertParams) {
    if (editing) {
      await updateInterview(editing.id, payload);
      toast.success("Entrevista atualizada.");
    } else {
      await createInterview(payload);
      toast.success("Entrevista criada.");
    }

    resetForm();
    await loadData();
  }

  const processOptions = hirings.map((hiring) => ({
    id: hiring.id,
    title: jobTitleById.get(hiring.job_posting_id) ?? `Processo #${hiring.id}`,
  }));

  // Accepting the candidate's suggestion = moving the interview to that date. The candidate is
  // e-mailed about the change and answers again.
  async function acceptSuggestion(item: AdminInterview.Item) {
    if (!item.suggested_datetime) return;
    try {
      await updateInterview(item.id, { date_time: item.suggested_datetime });
      toast.success("Entrevista reagendada para o horário sugerido.");
      await loadData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao reagendar a entrevista."));
    }
  }

  async function confirmDelete() {
    if (!pendingDeleteId) return;
    setDeleting(true);

    try {
      await deleteInterview(pendingDeleteId);
      toast.success("Entrevista removida.");
      setPendingDeleteId(null);
      await loadData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao remover entrevista."));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Page>
      <Hero>
        <h2>Entrevistas</h2>
        <Lead>Agende entrevistas por etapa, associando opcionalmente a uma candidatura específica.</Lead>
      </Hero>

      <Panel>
        <PanelTitle>{editing ? "Editar entrevista" : "Nova entrevista"}</PanelTitle>
        <InterviewForm
          key={`${editing?.id ?? "new"}-${formVersion}`}
          interview={editing}
          processPicker={{ value: selectedHiringId, options: processOptions, onChange: setSelectedHiringId }}
          stages={stages}
          applications={applications}
          onSave={saveInterview}
          onClear={resetForm}
        />
      </Panel>

      <Actions css={{ justifyContent: "space-between", alignItems: "center" }}>
        <PanelTitle>Entrevistas</PanelTitle>
        <Tabs role="group" aria-label="Modo de exibição">
          <Tab type="button" active={view === "list"} aria-pressed={view === "list"} onClick={() => setView("list")}>Lista</Tab>
          <Tab type="button" active={view === "agenda"} aria-pressed={view === "agenda"} onClick={() => setView("agenda")}>Agenda</Tab>
        </Tabs>
      </Actions>

      {view === "agenda" ? (
        <InterviewCalendar
          interviews={items}
          onDownloadIcs={(interview) =>
            void downloadInterviewCalendar(interview.id).catch((error) => toast.error(getApiErrorMessage(error, "Não foi possível baixar o arquivo de agenda.")))
          }
        />
      ) : (
      <Panel>
        <PanelTitle>Entrevistas agendadas</PanelTitle>
        {items.length === 0 ? (
          <Empty>Nenhuma entrevista cadastrada.</Empty>
        ) : (
          <List>
            {items.map((item) => (
              <Item key={item.id}>
                <ItemTop>
                  <strong>{item.candidate_name || "Sem candidato associado"}</strong>
                  <Actions>
                    {item.application_status_id ? (
                      <Button type="button" onClick={() => setScorecardFor(item)}>Avaliar</Button>
                    ) : null}
                    <Button type="button" onClick={() => setEditing(item)}>
                      Editar
                    </Button>
                    <Button type="button" tone="danger" onClick={() => setPendingDeleteId(item.id)}>
                      Excluir
                    </Button>
                  </Actions>
                </ItemTop>
                <Meta>
                  Etapa: {item.stage_title || item.stage_id} · {formatDateTime(item.date_time)}
                </Meta>
                <Meta>
                  Tipo: {interviewTypeLabel(item.interview_type)} · Método: {interviewMethodLabel(item.interview_method)} · Entrevistador: {item.interviewer}
                </Meta>
                {item.application_status_id && item.status ? (
                  <Badge tone={item.status === "aceita" ? "positive" : item.status === "recusada" ? "negative" : item.status === "reagendamento_solicitado" ? "warning" : "neutral"}>
                    {interviewStatusLabel(item.status, "staff")}
                  </Badge>
                ) : null}
                {item.status === "reagendamento_solicitado" ? (
                  <>
                    {item.suggested_datetime ? <Meta>Horário sugerido: <strong>{formatDateTime(item.suggested_datetime)}</strong></Meta> : null}
                    {item.candidate_message ? <Meta>Mensagem do candidato: {item.candidate_message}</Meta> : null}
                    {item.suggested_datetime ? (
                      <Actions>
                        <Button type="button" tone="brand" onClick={() => void acceptSuggestion(item)}>Aceitar sugestão</Button>
                      </Actions>
                    ) : null}
                  </>
                ) : null}
              </Item>
            ))}
          </List>
        )}
      </Panel>
      )}

      <ScorecardDialog
        interviewId={scorecardFor?.id ?? null}
        candidateName={scorecardFor?.candidate_name}
        onClose={() => setScorecardFor(null)}
        onSaved={() => void loadData()}
      />

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Excluir entrevista"
        message="Essa ação não pode ser desfeita."
        confirming={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDeleteId(null)}
      />
    </Page>
  );
}
