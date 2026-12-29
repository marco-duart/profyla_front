import { listKnowledgesCatalog, listSkillsCatalog, type CatalogEntry } from "../../services/admin/catalog";
import type { Pagination as PaginationData } from "../../services/pagination";
import { Pagination } from "../StaffKit/Pagination";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { deleteJob, listJobsPage } from "../../services/admin/jobs";
import type { AdminJob } from "../../services/admin/jobs/dto";
import { getApiErrorMessage } from "../../utils/api-error";
import { ConfirmDialog } from "../StaffKit/ConfirmDialog";
import { Actions, Button, Empty, Hero, Item, ItemTop, Lead, List, Meta, Page, Panel, PanelTitle } from "../StaffKit/styles";
import { JobForm } from "./JobForm";

export function StaffJobsPage() {
  const [jobs, setJobs] = useState<AdminJob.Item[]>([]);
  const [editingJob, setEditingJob] = useState<AdminJob.Item | null>(null);
  // Cada limpeza ou gravação monta um formulário novo.
  const [formVersion, setFormVersion] = useState(0);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [skillsCatalog, setSkillsCatalog] = useState<CatalogEntry[]>([]);
  const [knowledgesCatalog, setKnowledgesCatalog] = useState<CatalogEntry[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationData | null>(null);

  // The jobs list is paged on the server and already limited to the company in use.
  async function loadData(targetPage = page) {
    const jobsResponse = await listJobsPage(targetPage);
    if (jobsResponse.records.length === 0 && targetPage > 1) {
      setPage(targetPage - 1);
      return;
    }
    setJobs(jobsResponse.records);
    setPagination(jobsResponse.pagination);
  }

  useEffect(() => {
    void listSkillsCatalog().then(setSkillsCatalog);
    void listKnowledgesCatalog().then(setKnowledgesCatalog);
  }, []);

  useEffect(() => {
    void loadData(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const filteredJobs = jobs;

  function resetForm() {
    setEditingJob(null);
    setFormVersion((version) => version + 1);
  }

  async function handleSaved() {
    resetForm();
    await loadData();
  }

  async function confirmDelete() {
    if (!pendingDeleteId) return;
    setDeleting(true);

    try {
      await deleteJob(pendingDeleteId);
      toast.success("Vaga removida.");
      setPendingDeleteId(null);
      await loadData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao excluir vaga."));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Page>
      <Hero>
        <h2>Vagas</h2>
        <Lead>Gerencie vagas pré-cadastradas e depois conecte cada uma a processos seletivos específicos.</Lead>
      </Hero>

      <Panel>
        <PanelTitle>{editingJob ? "Editar vaga" : "Nova vaga"}</PanelTitle>
        <JobForm
          key={`${editingJob?.id ?? "new"}-${formVersion}`}
          job={editingJob}
          skillsCatalog={skillsCatalog}
          knowledgesCatalog={knowledgesCatalog}
          onSaved={() => void handleSaved()}
          onClear={resetForm}
        />
      </Panel>

      <Panel>
        <PanelTitle>Lista de vagas</PanelTitle>
        {filteredJobs.length === 0 ? (
          <Empty>Nenhuma vaga encontrada para o filtro aplicado.</Empty>
        ) : (
          <List>
            {filteredJobs.map((job) => (
              <Item key={job.id}>
                <ItemTop>
                  <strong>{job.title}</strong>
                  <Actions>
                    <Button type="button" onClick={() => setEditingJob(job)}>
                      Editar
                    </Button>
                    <Button type="button" tone="danger" onClick={() => setPendingDeleteId(job.id)}>
                      Excluir
                    </Button>
                  </Actions>
                </ItemTop>
                <Meta>
                  {job.modality || "Modalidade não informada"} · {job.job_location || "Sem local"}
                </Meta>
                {job.salary ? <Meta>Faixa: {job.salary}</Meta> : null}
                {(job.skills?.length ?? 0) + (job.knowledges?.length ?? 0) > 0 ? (
                  <Meta>
                    Procura: {[...(job.skills ?? []), ...(job.knowledges ?? [])].map((entry) => `${entry.title}${entry.required ? "*" : ""}`).join(", ")}
                  </Meta>
                ) : null}
              </Item>
            ))}
          </List>
        )}
        <Pagination pagination={pagination} onChange={setPage} />
      </Panel>

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Excluir vaga"
        message="Essa ação não pode ser desfeita. Processos seletivos vinculados podem ser afetados."
        confirming={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDeleteId(null)}
      />
    </Page>
  );
}
