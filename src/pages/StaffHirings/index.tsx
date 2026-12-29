import type { Pagination as PaginationData } from "../../services/pagination";
import { Pagination } from "../StaffKit/Pagination";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { listExams } from "../../services/admin/exams";
import type { AdminExam } from "../../services/admin/exams/dto";
import { getCriteria, saveCriteria } from "../../services/admin/scorecards";
import { alertCompatibleCandidates, exportHiringApplicationsCsv, deleteHiring, listHiringsPage, updateHiring } from "../../services/admin/hirings";
import type { AdminHiring } from "../../services/admin/hirings/dto";
import { listJobs } from "../../services/admin/jobs";
import type { AdminJob } from "../../services/admin/jobs/dto";
import { listForms } from "../../services/admin/forms";
import type { AdminForm } from "../../services/admin/forms/dto";
import { listRecruiters } from "../../services/admin/recruiters";
import type { AdminRecruiter } from "../../services/admin/recruiters/dto";
import { PlanLimitNotice } from "../../components/PlanLimitNotice";
import { useAuth } from "../../hooks/useAuth";
import { usePlanLimit } from "../../hooks/usePlanLimit";
import { getApiErrorMessage } from "../../utils/api-error";
import { formatDate } from "../../utils/format";
import { OPEN_ENDED_LABEL } from "../../utils/job-options";
import { featureEnabled, lockedFeature, PLAN_FEATURE } from "../../utils/plan";
import { ConfirmDialog } from "../StaffKit/ConfirmDialog";
import { Actions, Badge, Button, Empty, Field, Hero, Item, ItemTop, Lead, List, Meta, Page, Panel, PanelTitle, Select, Textarea } from "../StaffKit/styles";
import { HiringForm } from "./HiringForm";
import { statusOption } from "./status";

export function StaffHiringsPage() {
  const { currentCompany } = useAuth();
  const planLimit = usePlanLimit();
  const [items, setItems] = useState<AdminHiring.Item[]>([]);
  const [jobs, setJobs] = useState<AdminJob.Item[]>([]);
  const [forms, setForms] = useState<AdminForm.Item[]>([]);
  const [exams, setExams] = useState<AdminExam.Item[]>([]);
  const [recruiters, setRecruiters] = useState<AdminRecruiter.Item[]>([]);
  const [editingProcess, setEditingProcess] = useState<AdminHiring.Item | null>(null);
  // Cada limpeza ou gravação monta um formulário novo.
  const [formVersion, setFormVersion] = useState(0);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [pendingAlertId, setPendingAlertId] = useState<number | null>(null);
  const [criteriaFor, setCriteriaFor] = useState<number | null>(null);
  const [criteriaText, setCriteriaText] = useState("");
  const [savingCriteria, setSavingCriteria] = useState(false);
  const [alerting, setAlerting] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string>("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationData | null>(null);

  async function loadData(targetPage = page) {
    const [hiringsResponse, jobsResponse, formsResponse, examsResponse, recruitersResponse] = await Promise.all([
      listHiringsPage(targetPage, selectedJobId ? Number(selectedJobId) : undefined),
      listJobs(),
      listForms(),
      listExams(),
      listRecruiters(),
    ]);

    if (hiringsResponse.records.length === 0 && targetPage > 1) {
      setPage(targetPage - 1);
      return;
    }
    setItems(hiringsResponse.records);
    setPagination(hiringsResponse.pagination);
    setJobs(jobsResponse);
    setForms(formsResponse);
    setExams(examsResponse);
    setRecruiters(recruitersResponse);
  }

  useEffect(() => {
    void loadData(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, selectedJobId]);

  const filteredItems = items;

  const jobTitleById = useMemo(() => {
    const map = new Map<number, string>();
    for (const job of jobs) map.set(job.id, job.title);
    return map;
  }, [jobs]);

  const recruiterNameById = useMemo(() => {
    const map = new Map<number, string>();
    for (const recruiter of recruiters) map.set(recruiter.recruiter_id, recruiter.name);
    return map;
  }, [recruiters]);

  function resetForm() {
    setEditingProcess(null);
    setFormVersion((version) => version + 1);
  }

  async function handleSaved() {
    resetForm();
    await loadData();
  }

  // Exportar é do plano com `profyla.export`: sem ele, o aviso do plano no lugar do arquivo.
  async function exportCsv(id: number) {
    planLimit.clear();
    if (!featureEnabled(currentCompany?.plan, PLAN_FEATURE.export)) {
      planLimit.show(lockedFeature(PLAN_FEATURE.export));
      return;
    }
    try {
      await exportHiringApplicationsCsv(id);
    } catch (error) {
      if (!planLimit.handle(error)) toast.error(getApiErrorMessage(error, "Não foi possível exportar."));
    }
  }

  async function openCriteria(id: number) {
    try {
      const current = await getCriteria(id);
      setCriteriaText(current.length > 0 ? current.map((criterion) => criterion.name).join("\n") : "Comunicação\nConhecimento técnico\nAlinhamento cultural");
      setCriteriaFor(id);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao carregar os critérios."));
    }
  }

  async function confirmCriteria() {
    if (!criteriaFor) return;
    setSavingCriteria(true);
    try {
      await saveCriteria(criteriaFor, criteriaText.split("\n"));
      toast.success("Critérios salvos.");
      setCriteriaFor(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível salvar os critérios."));
    } finally {
      setSavingCriteria(false);
    }
  }

  async function confirmAlert() {
    if (!pendingAlertId) return;
    setAlerting(true);
    try {
      const result = await alertCompatibleCandidates(pendingAlertId);
      toast.success(`${result.sent} candidato(s) avisado(s). ${result.below_threshold} abaixo do mínimo de aderência (${result.threshold}%), ${result.already_applied} já candidatado(s).`);
      setPendingAlertId(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível enviar o alerta."));
    } finally {
      setAlerting(false);
    }
  }

  async function changeStatus(item: AdminHiring.Item, status: string) {
    planLimit.clear();
    try {
      await updateHiring(item.id, { status });
      toast.success(status === "closed" ? "Processo encerrado." : "Processo aberto.");
      await loadData();
    } catch (error) {
      // Reabrir acima do limite do plano: o aviso do plano explica e leva ao Suporte Axis.
      if (!planLimit.handle(error)) toast.error(getApiErrorMessage(error, "Não foi possível alterar o status."));
    }
  }

  async function confirmDelete() {
    if (!pendingDeleteId) return;
    setDeleting(true);

    try {
      await deleteHiring(pendingDeleteId);
      toast.success("Processo removido.");
      setPendingDeleteId(null);
      await loadData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao remover processo."));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Page>
      <Hero>
        <h2>Processos seletivos</h2>
        <Lead>
          Uma vaga pode gerar vários processos. Configure período, status e vincule formulário/prova para automatizar as etapas.
        </Lead>
      </Hero>

      {planLimit.limit ? <PlanLimitNotice limit={planLimit.limit} onDismiss={planLimit.clear} /> : null}

      <Panel>
        <PanelTitle>{editingProcess ? "Editar processo" : "Novo processo"}</PanelTitle>
        <HiringForm
          key={`${editingProcess?.id ?? "new"}-${formVersion}`}
          process={editingProcess}
          jobs={jobs}
          forms={forms}
          exams={exams}
          planLimit={planLimit}
          onSaved={() => void handleSaved()}
          onClear={resetForm}
        />
      </Panel>

      <Panel>
        <PanelTitle>Processos cadastrados</PanelTitle>
        <Field>
          Filtrar por vaga
          <Select value={selectedJobId} onChange={(event) => { setSelectedJobId(event.target.value); setPage(1); }}>
            <option value="">Todos</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </Select>
        </Field>

        {filteredItems.length === 0 ? (
          <Empty>Nenhum processo encontrado para os filtros aplicados.</Empty>
        ) : (
          <List>
            {filteredItems.map((item) => (
              <Item key={item.id}>
                <ItemTop>
                  <strong>{jobTitleById.get(item.job_posting_id) ?? `Processo #${item.id}`}</strong>
                  <Actions>
                    {item.status === "open" ? (
                      <Button type="button" onClick={() => void changeStatus(item, "closed")}>
                        Encerrar
                      </Button>
                    ) : (
                      <Button type="button" onClick={() => void changeStatus(item, "open")}>
                        {item.status === "closed" ? "Reabrir" : "Abrir"}
                      </Button>
                    )}
                    {item.status === "open" ? (
                      <Button type="button" onClick={() => setPendingAlertId(item.id)}>Alertar compatíveis</Button>
                    ) : null}
                    <Button type="button" onClick={() => void openCriteria(item.id)}>Critérios</Button>
                    <Button type="button" onClick={() => void exportCsv(item.id)}>
                      Exportar CSV
                    </Button>
                    <Button type="button" onClick={() => setEditingProcess(item)}>
                      Editar
                    </Button>
                    <Button type="button" tone="danger" onClick={() => setPendingDeleteId(item.id)}>
                      Excluir
                    </Button>
                  </Actions>
                </ItemTop>
                <Meta>
                  <Badge tone={statusOption(item.status)?.tone ?? "neutral"}>
                    {statusOption(item.status)?.label ?? item.status}
                  </Badge>{" "}
                  · Recrutador: {recruiterNameById.get(item.recruiter_id) ?? `#${item.recruiter_id}`}
                </Meta>
                <Meta>
                  Início: {formatDate(item.start_date?.slice(0, 10))} · Encerramento: {formatDate(item.end_date?.slice(0, 10), OPEN_ENDED_LABEL)}
                </Meta>
              </Item>
            ))}
          </List>
        )}
      <Pagination pagination={pagination} onChange={setPage} />
      </Panel>

      <ConfirmDialog
        open={criteriaFor !== null}
        title="Critérios de avaliação das entrevistas"
        message="Um critério por linha (de 1 a 10). Cada entrevistador dará nota de 1 a 5 em cada um. Remover um critério apaga as notas dele."
        confirmLabel="Salvar critérios"
        tone="brand"
        confirming={savingCriteria}
        onConfirm={() => void confirmCriteria()}
        onCancel={() => setCriteriaFor(null)}
      >
        <Textarea value={criteriaText} onChange={(event) => setCriteriaText(event.target.value)} rows={6} aria-label="Critérios, um por linha" />
      </ConfirmDialog>

      <ConfirmDialog
        open={pendingAlertId !== null}
        title="Alertar candidatos compatíveis"
        message="Envia um e-mail só para candidatos que têm as habilidades desejadas da vaga (aderência mínima configurada no servidor), aceitam e-mails de oportunidades e ainda não se candidataram. A vaga precisa ter habilidades ou conhecimentos cadastrados."
        confirmLabel="Enviar alerta"
        tone="brand"
        confirming={alerting}
        onConfirm={() => void confirmAlert()}
        onCancel={() => setPendingAlertId(null)}
      />

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Excluir processo seletivo"
        message="Essa ação não pode ser desfeita. Candidaturas e etapas vinculadas podem ser afetadas."
        confirming={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDeleteId(null)}
      />
    </Page>
  );
}
