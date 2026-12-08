import { type FormEvent, useCallback, useEffect, useState } from "react";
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
  Grid,
  Hero,
  Input,
  Item,
  ItemTop,
  Lead,
  List,
  Meta,
  Page,
  Panel,
  PanelTitle,
  Select,
  Textarea,
} from "../StaffKit/styles";

type ExamFormState = {
  title: string;
  description: string;
  department: string;
};

const emptyExamForm: ExamFormState = {
  title: "",
  description: "",
  department: "",
};

type QuestionFormState = {
  text: string;
  question_type: string;
  alt1: string;
  alt2: string;
  alt3: string;
  alt4: string;
  correctIndex: string;
};

const emptyQuestionForm: QuestionFormState = {
  text: "",
  question_type: "multiple_choice",
  alt1: "",
  alt2: "",
  alt3: "",
  alt4: "",
  correctIndex: "0",
};

// Na área da empresa: as provas dela (editáveis, só pelo administrador) e os modelos da plataforma (só leitura, com
// "Duplicar para minha empresa"). Na área da plataforma: os modelos globais, que a equipe Maaxis mantém.
export function StaffExamsPage({ scope = "company" }: { scope?: TemplateScope }) {
  const { isCompanyAdmin } = useAuth();
  const exams = scope === "platform" ? platformExams : companyExams;
  const canCreate = scope === "platform" || isCompanyAdmin;
  const [items, setItems] = useState<AdminExam.Item[]>([]);
  const [form, setForm] = useState<ExamFormState>(emptyExamForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [pendingDeleteExamId, setPendingDeleteExamId] = useState<number | null>(null);
  const [deletingExam, setDeletingExam] = useState(false);
  const [pendingDeleteQuestionId, setPendingDeleteQuestionId] = useState<number | null>(null);
  const [deletingQuestion, setDeletingQuestion] = useState(false);

  const [selectedExamId, setSelectedExamId] = useState<string>("");
  const [selectedExam, setSelectedExam] = useState<AdminExam.Item | null>(null);
  const [questionForm, setQuestionForm] = useState<QuestionFormState>(emptyQuestionForm);
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);

  const loadExams = useCallback(async () => {
    const response = await exams.list();
    setItems(response);
  }, [exams]);

  useEffect(() => {
    void loadExams();
  }, [loadExams]);

  useEffect(() => {
    setEditingQuestionId(null);
    setQuestionForm(emptyQuestionForm);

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

  function beginEdit(item: AdminExam.Item) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      description: item.description,
      department: item.department,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyExamForm);
  }

  async function handleExamSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      if (editingId) {
        await exams.update(editingId, form);
        toast.success("Prova atualizada.");
      } else {
        await exams.create(form);
        toast.success("Prova criada.");
      }

      resetForm();
      await loadExams();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao salvar prova."));
    }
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

  function beginEditQuestion(question: AdminExam.Question) {
    const alternatives = question.alternatives;
    const correctIndex = alternatives.findIndex((alternative) => alternative.correct);
    setEditingQuestionId(question.id);
    setQuestionForm({
      text: question.text,
      question_type: question.question_type,
      alt1: alternatives[0]?.text ?? "",
      alt2: alternatives[1]?.text ?? "",
      alt3: alternatives[2]?.text ?? "",
      alt4: alternatives[3]?.text ?? "",
      correctIndex: String(Math.max(correctIndex, 0)),
    });
  }

  function resetQuestionForm() {
    setEditingQuestionId(null);
    setQuestionForm(emptyQuestionForm);
  }

  async function handleQuestionSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedExamId) {
      toast.error("Selecione uma prova para adicionar questão.");
      return;
    }

    const alternatives = [
      questionForm.alt1,
      questionForm.alt2,
      questionForm.alt3,
      questionForm.alt4,
    ]
      .map((text, index) => ({ text, correct: index === Number(questionForm.correctIndex) }))
      .filter((item) => item.text.trim().length > 0);

    if (alternatives.length < 2) {
      toast.error("Informe ao menos duas alternativas.");
      return;
    }

    try {
      if (editingQuestionId) {
        await exams.updateQuestion(Number(selectedExamId), editingQuestionId, {
          text: questionForm.text,
          question_type: questionForm.question_type,
          alternatives_attributes: alternatives,
        });
        toast.success("Questão atualizada.");
      } else {
        await exams.createQuestion(Number(selectedExamId), {
          text: questionForm.text,
          question_type: questionForm.question_type,
          alternatives_attributes: alternatives,
        });
        toast.success("Questão adicionada.");
      }
      resetQuestionForm();
      const detail = await exams.get(Number(selectedExamId));
      setSelectedExam(detail);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao salvar questão."));
    }
  }

  async function confirmDeleteQuestion() {
    if (!selectedExamId || !pendingDeleteQuestionId) return;
    setDeletingQuestion(true);

    try {
      await exams.removeQuestion(Number(selectedExamId), pendingDeleteQuestionId);
      toast.success("Questão removida.");
      if (editingQuestionId === pendingDeleteQuestionId) {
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
        <PanelTitle>{editingId ? "Editar prova" : "Nova prova"}</PanelTitle>
        <form onSubmit={handleExamSubmit}>
          <Grid>
            <Field>
              Título
              <Input
                required
                value={form.title}
                onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
              />
            </Field>
            <Field>
              Departamento
              <Input
                required
                value={form.department}
                onChange={(event) => setForm((prev) => ({ ...prev, department: event.target.value }))}
              />
            </Field>
          </Grid>

          <Field>
            Descrição
            <Textarea
              required
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            />
          </Field>

          <Actions>
            <Button tone="brand" type="submit">
              {editingId ? "Salvar" : "Criar prova"}
            </Button>
            <Button type="button" tone="ghost" onClick={resetForm}>
              Limpar
            </Button>
          </Actions>
        </form>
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
                        <Button type="button" onClick={() => beginEdit(item)}>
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
            <form onSubmit={handleQuestionSubmit}>
              <Grid>
                <Field>
                  Pergunta
                  <Textarea
                    required
                    value={questionForm.text}
                    onChange={(event) => setQuestionForm((prev) => ({ ...prev, text: event.target.value }))}
                  />
                </Field>
                <Field>
                  Tipo
                  <Input
                    value={questionForm.question_type}
                    onChange={(event) =>
                      setQuestionForm((prev) => ({ ...prev, question_type: event.target.value }))
                    }
                  />
                </Field>
                <Field>
                  Alternativa A
                  <Input
                    required
                    value={questionForm.alt1}
                    onChange={(event) => setQuestionForm((prev) => ({ ...prev, alt1: event.target.value }))}
                  />
                </Field>
                <Field>
                  Alternativa B
                  <Input
                    required
                    value={questionForm.alt2}
                    onChange={(event) => setQuestionForm((prev) => ({ ...prev, alt2: event.target.value }))}
                  />
                </Field>
                <Field>
                  Alternativa C
                  <Input
                    value={questionForm.alt3}
                    onChange={(event) => setQuestionForm((prev) => ({ ...prev, alt3: event.target.value }))}
                  />
                </Field>
                <Field>
                  Alternativa D
                  <Input
                    value={questionForm.alt4}
                    onChange={(event) => setQuestionForm((prev) => ({ ...prev, alt4: event.target.value }))}
                  />
                </Field>
                <Field>
                  Indice da correta
                  <Select
                    value={questionForm.correctIndex}
                    onChange={(event) =>
                      setQuestionForm((prev) => ({ ...prev, correctIndex: event.target.value }))
                    }
                  >
                    <option value="0">A</option>
                    <option value="1">B</option>
                    <option value="2">C</option>
                    <option value="3">D</option>
                  </Select>
                </Field>
              </Grid>

              <Actions>
                <Button tone="brand" type="submit">
                  {editingQuestionId ? "Salvar edição" : "Adicionar questão"}
                </Button>
                {editingQuestionId ? (
                  <Button type="button" tone="ghost" onClick={resetQuestionForm}>
                    Cancelar edição
                  </Button>
                ) : null}
              </Actions>
            </form>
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
                          <Button type="button" onClick={() => beginEditQuestion(question)}>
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
