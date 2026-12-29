import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { companyForms, duplicateForm, platformForms, type TemplateScope } from "../../services/admin/forms";
import type { AdminForm } from "../../services/admin/forms/dto";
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
import { FieldForm } from "./FieldForm";

// Na área da empresa: os modelos dela (editáveis, só pelo administrador) e os da plataforma (só leitura, com "Duplicar
// para minha empresa"). Na área da plataforma: os modelos globais, que a equipe Maaxis mantém.
export function StaffFormsPage({ scope = "company" }: { scope?: TemplateScope }) {
  const { isCompanyAdmin } = useAuth();
  const forms = scope === "platform" ? platformForms : companyForms;
  const canCreate = scope === "platform" || isCompanyAdmin;
  const [items, setItems] = useState<AdminForm.Item[]>([]);
  const [editingForm, setEditingForm] = useState<AdminForm.Item | null>(null);
  // Cada limpeza ou gravação monta um formulário novo.
  const [detailsFormVersion, setDetailsFormVersion] = useState(0);

  const [selectedFormId, setSelectedFormId] = useState<string>("");
  const [selectedForm, setSelectedForm] = useState<AdminForm.Item | null>(null);
  const [editingField, setEditingField] = useState<AdminForm.Field | null>(null);
  const [fieldFormVersion, setFieldFormVersion] = useState(0);
  const [pendingDeleteFormId, setPendingDeleteFormId] = useState<number | null>(null);
  const [deletingForm, setDeletingForm] = useState(false);
  const [pendingDeleteFieldId, setPendingDeleteFieldId] = useState<number | null>(null);
  const [deletingField, setDeletingField] = useState(false);

  const loadForms = useCallback(async () => {
    const response = await forms.list();
    setItems(response);
  }, [forms]);

  useEffect(() => {
    void loadForms();
  }, [loadForms]);

  useEffect(() => {
    setEditingField(null);

    if (!selectedFormId) {
      setSelectedForm(null);
      return;
    }

    async function loadDetail() {
      try {
        const detail = await forms.get(Number(selectedFormId));
        setSelectedForm(detail);
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Erro ao carregar formulário."));
      }
    }

    void loadDetail();
  }, [selectedFormId, forms]);

  function resetForm() {
    setEditingForm(null);
    setDetailsFormVersion((version) => version + 1);
  }

  async function saveForm(values: AdminForm.UpsertParams) {
    if (editingForm) {
      await forms.update(editingForm.id, values);
      toast.success("Formulário atualizado.");
    } else {
      await forms.create(values);
      toast.success("Formulário criado.");
    }
    resetForm();
    await loadForms();
  }

  async function confirmDeleteForm() {
    if (!pendingDeleteFormId) return;
    setDeletingForm(true);

    try {
      await forms.remove(pendingDeleteFormId);
      toast.success("Formulário removido.");
      setSelectedFormId((current) => (current === String(pendingDeleteFormId) ? "" : current));
      setPendingDeleteFormId(null);
      await loadForms();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao remover formulário."));
    } finally {
      setDeletingForm(false);
    }
  }

  async function handleDuplicate(item: AdminForm.Item) {
    try {
      const copy = await duplicateForm(item.id);
      toast.success("Modelo duplicado para a sua empresa. Agora você pode editar a cópia.");
      await loadForms();
      setSelectedFormId(String(copy.id));
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível duplicar o modelo."));
    }
  }

  function resetFieldForm() {
    setEditingField(null);
    setFieldFormVersion((version) => version + 1);
  }

  async function refreshSelectedForm() {
    const detail = await forms.get(Number(selectedFormId));
    setSelectedForm(detail);
  }

  async function saveField(params: AdminForm.FieldParams) {
    if (editingField) {
      await forms.updateField(Number(selectedFormId), editingField.id, params);
      toast.success("Pergunta atualizada.");
    } else {
      await forms.createField(Number(selectedFormId), params);
      toast.success("Pergunta adicionada.");
    }
    resetFieldForm();
    await refreshSelectedForm();
  }

  async function confirmDeleteField() {
    if (!selectedFormId || !pendingDeleteFieldId) return;
    setDeletingField(true);

    try {
      await forms.removeField(Number(selectedFormId), pendingDeleteFieldId);
      toast.success("Pergunta removida.");
      if (editingField?.id === pendingDeleteFieldId) resetFieldForm();
      setPendingDeleteFieldId(null);
      await refreshSelectedForm();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao remover pergunta."));
    } finally {
      setDeletingField(false);
    }
  }

  const questions = selectedForm ? (selectedForm.questions ?? selectedForm.fields ?? []) : [];
  const selectedEditable = selectedForm ? canEditTemplate(selectedForm, scope, isCompanyAdmin) : false;

  return (
    <Page>
      <Hero>
        <h2>{scope === "platform" ? "Modelos de formulário da plataforma" : "Formulários dinâmicos"}</h2>
        <Lead>
          {scope === "platform"
            ? "Estes modelos aparecem para todas as empresas, só para leitura. Elas podem duplicar um modelo e editar a cópia."
            : "Crie formulários de triagem com perguntas personalizadas e use esses modelos ao criar processos seletivos. Os modelos Profyla são da plataforma: duplique para editar."}
        </Lead>
      </Hero>

      {canCreate ? (
      <Panel>
        <PanelTitle>{editingForm ? "Editar formulário" : "Novo formulário"}</PanelTitle>
        <TemplateForm
          key={`${editingForm?.id ?? "new"}-${detailsFormVersion}`}
          item={editingForm}
          submitLabel={editingForm ? "Salvar" : "Criar formulário"}
          errorMessage="Erro ao salvar formulário."
          onSave={saveForm}
          onClear={resetForm}
        />
      </Panel>
      ) : null}

      <Panel>
        <PanelTitle>Formulários cadastrados</PanelTitle>
        {items.length === 0 ? (
          <Empty>Nenhum formulário cadastrado.</Empty>
        ) : (
          <List>
            {items.map((item) => (
              <Item key={item.id}>
                <ItemTop>
                  <strong>{item.title}</strong>
                  <Actions>
                    {scope === "company" && isGlobalTemplate(item) ? <Badge tone="neutral">{TEMPLATE_BADGE}</Badge> : null}
                    <Button type="button" onClick={() => setSelectedFormId(String(item.id))}>Visualizar</Button>
                    {canDuplicateTemplate(scope, isCompanyAdmin) && isGlobalTemplate(item) ? (
                      <Button type="button" tone="brand" onClick={() => void handleDuplicate(item)}>Duplicar para minha empresa</Button>
                    ) : null}
                    {canEditTemplate(item, scope, isCompanyAdmin) ? (
                      <>
                        <Button type="button" onClick={() => setEditingForm(item)}>Editar</Button>
                        <Button type="button" tone="danger" onClick={() => setPendingDeleteFormId(item.id)}>Excluir</Button>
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
        <PanelTitle>Modelo do formulário (perguntas)</PanelTitle>
        <Field>
          Formulário para gerenciar perguntas
          <Select value={selectedFormId} onChange={(event) => setSelectedFormId(event.target.value)}>
            <option value="">Selecione</option>
            {items.map((item) => (
              <option key={item.id} value={item.id}>{item.title}</option>
            ))}
          </Select>
        </Field>

        {selectedForm ? (
          <>
            {selectedEditable ? (
            <FieldForm
              key={`${selectedForm.id}-${editingField?.id ?? "new"}-${fieldFormVersion}`}
              field={editingField}
              onSave={saveField}
              onCancel={resetFieldForm}
            />
            ) : (
              <Meta>Modelo da plataforma: só leitura. Duplique para a sua empresa para editar as perguntas.</Meta>
            )}

            {questions.length ? (
              <List>
                {questions.map((field) => (
                  <Item key={field.id}>
                    <ItemTop>
                      <strong>{field.question}</strong>
                      {selectedEditable ? (
                        <Actions>
                          <Button type="button" onClick={() => setEditingField(field)}>Editar</Button>
                          <Button type="button" tone="danger" onClick={() => setPendingDeleteFieldId(field.id)}>Excluir</Button>
                        </Actions>
                      ) : null}
                    </ItemTop>
                    <Meta>Tipo: {field.response_type}</Meta>
                  </Item>
                ))}
              </List>
            ) : (
              <Empty>Esse formulário ainda não possui perguntas.</Empty>
            )}
          </>
        ) : (
          <Empty>Selecione um formulário para visualizar e editar o modelo.</Empty>
        )}
      </Panel>

      <ConfirmDialog
        open={pendingDeleteFormId !== null}
        title="Excluir formulário"
        message="Essa ação não pode ser desfeita. As perguntas desse formulário também serão removidas."
        confirming={deletingForm}
        onConfirm={() => void confirmDeleteForm()}
        onCancel={() => setPendingDeleteFormId(null)}
      />

      <ConfirmDialog
        open={pendingDeleteFieldId !== null}
        title="Excluir pergunta"
        message="Essa ação não pode ser desfeita."
        confirming={deletingField}
        onConfirm={() => void confirmDeleteField()}
        onCancel={() => setPendingDeleteFieldId(null)}
      />
    </Page>
  );
}
