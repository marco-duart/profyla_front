import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { companyExams, duplicateExam, platformExams } from "../../services/admin/exams";
import type { AdminExam } from "../../services/admin/exams/dto";
import type { TemplateScope } from "../../services/admin/forms";
import { useAuth } from "../../hooks/useAuth";
import { getApiErrorMessage } from "../../utils/api-error";
import { canDuplicateTemplate, canEditTemplate, isGlobalTemplate, TEMPLATE_BADGE } from "../../utils/templates";
import { ConfirmDialog } from "../StaffKit/ConfirmDialog";
import {
  Actions,
  Badge,
  Button,
  Empty,
  Field,
  Hero,
  Item,
  ItemTop,
  Lead,
  List,
  Meta,
  Page,
  Panel,
  PanelTitle,
  Select,
} from "../StaffKit/styles";
import { TemplateForm } from "../StaffKit/TemplateForm";
import { QuestionForm } from "./QuestionForm";

// Na área da empresa: as provas dela (editáveis, só pelo administrador) e os modelos da plataforma (só leitura, com
// "Duplicar para minha empresa"). Na área da plataforma: os modelos globais, que a equipe Maaxis mantém.
export function StaffExamsPage({ scope = "company" }: { scope?: TemplateScope }) {
  const { isCompanyAdmin } = useAuth();
  const exams = scope === "platform" ? platformExams : companyExams;
  const canCreate = scope === "platform" || isCompanyAdmin;
  const [items, setItems] = useState<AdminExam.Item[]>([]);
  const [editingExam, setEditingExam] = useState<AdminExam.Item | null>(null);
  // Cada limpeza ou gravação monta um formulário novo.
  const [examFormVersion, setExamFormVersion] = useState(0);
  const [pendingDeleteExamId, setPendingDeleteExamId] = useState<number | null>(null);
  const [deletingExam, setDeletingExam] = useState(false);
  const [pendingDeleteQuestionId, setPendingDeleteQuestionId] = useState<number | null>(null);
  const [deletingQuestion, setDeletingQuestion] = useState(false);

  const [selectedExamId, setSelectedExamId] = useState<string>("");
  const [selectedExam, setSelectedExam] = useState<AdminExam.Item | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<AdminExam.Question | null>(null);
  const [questionFormVersion, setQuestionFormVersion] = useState(0);

  const loadExams = useCallback(async () => {
    const response = await exams.list();
    setItems(response);
  }, [exams]);

  useEffect(() => {
    void loadExams();
  }, [loadExams]);

  useEffect(() => {
    setEditingQuestion(null);

    if (!selectedExamId) {
      setSelectedExam(null);
      return;
    }

    async function loadDetail() {
      try {
        const detail = await exams.get(Number(selectedExamId));
        setSelectedExam(detail);
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Erro ao carregar prova."));
      }
    }

    void loadDetail();
  }, [selectedExamId, exams]);

  function resetForm() {
    setEditingExam(null);
    setExamFormVersion((version) => version + 1);
  }

  async function saveExam(values: AdminExam.UpsertParams) {
    if (editingExam) {
      await exams.update(editingExam.id, values);
      toast.success("Prova atualizada.");
    } else {
      await exams.create(values);
      toast.success("Prova criada.");
    }

    resetForm();
    await loadExams();
  }

  async function confirmDeleteExam() {
    if (!pendingDeleteExamId) return;
    setDeletingExam(true);

    try {
      await exams.remove(pendingDeleteExamId);
      toast.success("Prova removida.");
      setSelectedExamId((current) => (current === String(pendingDeleteExamId) ? "" : current));
      setPendingDeleteExamId(null);
      await loadExams();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao remover prova."));
    } finally {
      setDeletingExam(false);
    }
  }

  async function handleDuplicate(item: AdminExam.Item) {
    try {
      const copy = await duplicateExam(item.id);
      toast.success("Modelo duplicado para a sua empresa. Agora você pode editar a cópia.");
      await loadExams();
      setSelectedExamId(String(copy.id));
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível duplicar o modelo."));
    }
  }

  function resetQuestionForm() {
    setEditingQuestion(null);
    setQuestionFormVersion((version) => version + 1);
  }

  async function saveQuestion(params: AdminExam.CreateQuestionParams) {
    if (editingQuestion) {
      await exams.updateQuestion(Number(selectedExamId), editingQuestion.id, params);
      toast.success("Questão atualizada.");
    } else {
      await exams.createQuestion(Number(selectedExamId), params);
      toast.success("Questão adicionada.");
    }
    resetQuestionForm();
    const detail = await exams.get(Number(selectedExamId));
    setSelectedExam(detail);
  }

  async function confirmDeleteQuestion() {
    if (!selectedExamId || !pendingDeleteQuestionId) return;
    setDeletingQuestion(true);

    try {
      await exams.removeQuestion(Number(selectedExamId), pendingDeleteQuestionId);
      toast.success("Questão removida.");
      if (editingQuestion?.id === pendingDeleteQuestionId) {
        resetQuestionForm();
      }
      setPendingDeleteQuestionId(null);
      const detail = await exams.get(Number(selectedExamId));
      setSelectedExam(detail);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao remover questão."));
    } finally {
      setDeletingQuestion(false);
    }
  }

  const selectedEditable = selectedExam ? canEditTemplate(selectedExam, scope, isCompanyAdmin) : false;

  return (
    <Page>
      <Hero>
        <h2>{scope === "platform" ? "Modelos de prova da plataforma" : "Testes dinâmicos"}</h2>
        <Lead>
          {scope === "platform"
            ? "Estes modelos aparecem para todas as empresas, só para leitura. Elas podem duplicar um modelo e editar a cópia."
            : "Crie provas, modele questões e alternativas corretas, e use esses modelos ao criar processos seletivos. Os modelos Profyla são da plataforma: duplique para editar."}
        </Lead>
      </Hero>

      {canCreate ? (
      <Panel>
        <PanelTitle>{editingExam ? "Editar prova" : "Nova prova"}</PanelTitle>
        <TemplateForm
          key={`${editingExam?.id ?? "new"}-${examFormVersion}`}
          item={editingExam}
          submitLabel={editingExam ? "Salvar" : "Criar prova"}
          errorMessage="Erro ao salvar prova."
          onSave={saveExam}
          onClear={resetForm}
        />
      </Panel>
      ) : null}

      <Panel>
        <PanelTitle>Provas cadastradas</PanelTitle>
        {items.length === 0 ? (
          <Empty>Nenhuma prova cadastrada.</Empty>
        ) : (
          <List>
            {items.map((item) => (
              <Item key={item.id}>
                <ItemTop>
                  <strong>{item.title}</strong>
                  <Actions>
                    {scope === "company" && isGlobalTemplate(item) ? <Badge tone="neutral">{TEMPLATE_BADGE}</Badge> : null}
                    <Button type="button" onClick={() => setSelectedExamId(String(item.id))}>
                      Visualizar
                    </Button>
                    {canDuplicateTemplate(scope, isCompanyAdmin) && isGlobalTemplate(item) ? (
                      <Button type="button" tone="brand" onClick={() => void handleDuplicate(item)}>
                        Duplicar para minha empresa
                      </Button>
                    ) : null}
                    {canEditTemplate(item, scope, isCompanyAdmin) ? (
                      <>
                        <Button type="button" onClick={() => setEditingExam(item)}>
                          Editar
                        </Button>
                        <Button type="button" tone="danger" onClick={() => setPendingDeleteExamId(item.id)}>
                          Excluir
                        </Button>
                      </>
                    ) : null}
                  </Actions>
                </ItemTop>
                <Meta>{item.department}</Meta>
              </Item>
            ))}
          </List>
        )}
      </Panel>

      <Panel>
        <PanelTitle>Modelo da prova (questões)</PanelTitle>
        <Field>
          Prova para gerenciar perguntas
          <Select value={selectedExamId} onChange={(event) => setSelectedExamId(event.target.value)}>
            <option value="">Selecione</option>
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </Select>
        </Field>

        {selectedExam ? (
          <>
            {selectedEditable ? (
            <QuestionForm
              key={`${selectedExam.id}-${editingQuestion?.id ?? "new"}-${questionFormVersion}`}
              question={editingQuestion}
              onSave={saveQuestion}
              onCancel={resetQuestionForm}
            />
            ) : (
              <Meta>Modelo da plataforma: só leitura. Duplique para a sua empresa para editar as questões.</Meta>
            )}

            {selectedExam.questions?.length ? (
              <List>
                {selectedExam.questions.map((question) => (
                  <Item key={question.id}>
                    <ItemTop>
                      <strong>{question.text}</strong>
                      {selectedEditable ? (
                        <Actions>
                          <Button type="button" onClick={() => setEditingQuestion(question)}>
                            Editar
                          </Button>
                          <Button type="button" tone="danger" onClick={() => setPendingDeleteQuestionId(question.id)}>
                            Excluir
                          </Button>
                        </Actions>
                      ) : null}
                    </ItemTop>
                    {question.alternatives.map((alternative) => (
                      <Meta key={alternative.id}>
                        {alternative.correct ? "[Correta]" : "[Opção]"} {alternative.text}
                      </Meta>
                    ))}
                  </Item>
                ))}
              </List>
            ) : (
              <Empty>Essa prova ainda não possui questões.</Empty>
            )}
          </>
        ) : (
          <Empty>Selecione uma prova para visualizar e editar o modelo.</Empty>
        )}
      </Panel>

      <ConfirmDialog
        open={pendingDeleteExamId !== null}
        title="Excluir prova"
        message="Essa ação não pode ser desfeita. As perguntas dessa prova também serão removidas."
        confirming={deletingExam}
        onConfirm={() => void confirmDeleteExam()}
        onCancel={() => setPendingDeleteExamId(null)}
      />

      <ConfirmDialog
        open={pendingDeleteQuestionId !== null}
        title="Excluir questão"
        message="Essa ação não pode ser desfeita."
        confirming={deletingQuestion}
        onConfirm={() => void confirmDeleteQuestion()}
        onCancel={() => setPendingDeleteQuestionId(null)}
      />
    </Page>
  );
}
