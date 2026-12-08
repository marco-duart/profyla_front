import { type FormEvent, useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { PageSkeleton } from "../../components/PageSkeleton";
import { createCatalogEntry, deleteCatalogEntry, listCatalog } from "../../services/platform";
import type { Platform } from "../../services/platform/dto";
import { getApiErrorMessage } from "../../utils/api-error";
import { ConfirmDialog } from "../StaffKit/ConfirmDialog";
import {
  Actions,
  Button,
  Empty,
  Field,
  Hero,
  Input,
  Item,
  ItemTop,
  Lead,
  List,
  Meta,
  Page,
  Panel,
  Tab,
  Tabs,
} from "../StaffKit/styles";

const KINDS: Array<{ kind: Platform.CatalogKind; label: string; singular: string }> = [
  { kind: "skills", label: "Competências", singular: "competência" },
  { kind: "knowledges", label: "Conhecimentos", singular: "conhecimento" },
  { kind: "profiles", label: "Perfis", singular: "perfil" },
];

/** Catálogos globais que as empresas só leem: competências, conhecimentos e perfis. */
export function PlatformCatalogPage() {
  const [kind, setKind] = useState<Platform.CatalogKind>("skills");
  const [entries, setEntries] = useState<Platform.CatalogEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Platform.CatalogEntry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const current = KINDS.find((item) => item.kind === kind) ?? KINDS[0];

  const load = useCallback(async (which: Platform.CatalogKind) => {
    setEntries(null);
    try {
      setEntries(await listCatalog(which));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load(kind);
  }, [load, kind]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = title.trim();
    if (!value) return;
    setSaving(true);
    try {
      await createCatalogEntry(kind, value);
      setTitle("");
      toast.success("Adicionado.");
      await load(kind);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível adicionar."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteCatalogEntry(kind, toDelete.id);
      toast.success("Removido.");
      setToDelete(null);
      await load(kind);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível remover. O item pode estar em uso."));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Page>
      <Hero>
        <h2>Competências e perfis</h2>
        <Lead>As listas que todas as empresas usam nas vagas e nos currículos.</Lead>
      </Hero>

      <Tabs role="tablist">
        {KINDS.map((item) => (
          <Tab
            key={item.kind}
            type="button"
            role="tab"
            aria-selected={item.kind === kind}
            active={item.kind === kind}
            onClick={() => setKind(item.kind)}
          >
            {item.label}
          </Tab>
        ))}
      </Tabs>

      <Panel>
        <form onSubmit={handleCreate} style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "end" }}>
          <Field style={{ flex: 1, minWidth: "220px" }}>
            Novo item ({current.singular})
            <Input value={title} onChange={(event) => setTitle(event.target.value)} />
          </Field>
          <Button type="submit" tone="brand" disabled={saving || title.trim() === ""}>
            {saving ? "Salvando..." : "Adicionar"}
          </Button>
        </form>
      </Panel>

      {failed ? (
        <Meta>Não foi possível carregar a lista agora. Tente de novo em instantes.</Meta>
      ) : !entries ? (
        <PageSkeleton kit="staff" rows={3} />
      ) : entries.length === 0 ? (
        <Empty>Nada cadastrado ainda.</Empty>
      ) : (
        <List>
          {entries.map((entry) => (
            <Item key={entry.id}>
              <ItemTop>
                <strong>{entry.title}</strong>
                <Actions>
                  <Button type="button" tone="danger" onClick={() => setToDelete(entry)}>Remover</Button>
                </Actions>
              </ItemTop>
            </Item>
          ))}
        </List>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Remover item"
        message={toDelete ? `Remover "${toDelete.title}" da lista?` : undefined}
        confirmLabel="Remover"
        confirming={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setToDelete(null)}
      />
    </Page>
  );
}
