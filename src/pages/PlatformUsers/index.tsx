import { type FormEvent, useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { PageSkeleton } from "../../components/PageSkeleton";
import { banUser, listUsersPage, unbanUser } from "../../services/platform";
import type { Platform } from "../../services/platform/dto";
import type { Pagination as PaginationData } from "../../services/pagination";
import { getApiErrorMessage } from "../../utils/api-error";
import { ConfirmDialog } from "../StaffKit/ConfirmDialog";
import { Pagination } from "../StaffKit/Pagination";
import {
  Actions,
  Badge,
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
  Textarea,
} from "../StaffKit/styles";

/** Candidatos e contas: a equipe Maaxis bloqueia (com motivo) e desbloqueia. Não dá para bloquear a si mesmo. */
export function PlatformUsersPage() {
  const [users, setUsers] = useState<Platform.User[] | null>(null);
  const [pagination, setPagination] = useState<PaginationData | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [applied, setApplied] = useState("");
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const [toBan, setToBan] = useState<Platform.User | null>(null);
  const [reason, setReason] = useState("");
  const [working, setWorking] = useState(false);

  const load = useCallback(async (nextPage: number, term: string) => {
    setLoading(true);
    try {
      const result = await listUsersPage(nextPage, term);
      setUsers(result.records);
      setPagination(result.pagination);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(page, applied);
  }, [load, page, applied]);

  if (failed && !users) return <Page><Meta>Não foi possível carregar as contas agora. Tente de novo em instantes.</Meta></Page>;
  if (!users) return <PageSkeleton kit="staff" rows={4} />;

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setApplied(search.trim());
  }

  async function handleBan() {
    if (!toBan) return;
    setWorking(true);
    try {
      await banUser(toBan.id, reason.trim());
      toast.success("Conta bloqueada.");
      setToBan(null);
      setReason("");
      await load(page, applied);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível bloquear essa conta."));
    } finally {
      setWorking(false);
    }
  }

  async function handleUnban(user: Platform.User) {
    try {
      await unbanUser(user.id);
      toast.success("Conta desbloqueada.");
      await load(page, applied);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível desbloquear essa conta."));
    }
  }

  return (
    <Page>
      <Hero>
        <h2>Candidatos e contas</h2>
        <Lead>Bloqueie quem descumpre as regras. A pessoa vê o motivo ao entrar.</Lead>
      </Hero>

      <Panel>
        <form onSubmit={handleSearch} style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "end" }}>
          <Field style={{ flex: 1, minWidth: "220px" }}>
            Buscar por nome ou e-mail
            <Input value={search} onChange={(event) => setSearch(event.target.value)} />
          </Field>
          <Button type="submit" disabled={loading}>Buscar</Button>
        </form>
      </Panel>

      {users.length === 0 ? (
        <Empty>Nenhuma conta encontrada.</Empty>
      ) : (
        <List>
          {users.map((user) => (
            <Item key={user.id}>
              <ItemTop>
                <div>
                  <strong>{user.name}</strong>
                  <Meta>{user.email}</Meta>
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {user.has_candidate ? <Badge>Candidato</Badge> : null}
                  {user.is_recruiter ? <Badge>Empresa</Badge> : null}
                  {user.banned ? <Badge tone="negative">Bloqueada</Badge> : null}
                </div>
              </ItemTop>
              {user.banned && user.ban_reason ? <Meta>Motivo: {user.ban_reason}</Meta> : null}
              <Actions>
                {user.banned ? (
                  <Button type="button" onClick={() => void handleUnban(user)}>Desbloquear</Button>
                ) : (
                  <Button type="button" tone="danger" onClick={() => setToBan(user)}>Bloquear</Button>
                )}
              </Actions>
            </Item>
          ))}
        </List>
      )}
      <Pagination pagination={pagination} loading={loading} onChange={setPage} />

      <ConfirmDialog
        open={toBan !== null}
        title="Bloquear conta"
        message={toBan ? `${toBan.name} não vai mais conseguir usar o Profyla.` : undefined}
        confirmLabel="Bloquear"
        confirming={working}
        confirmDisabled={reason.trim().length < 3}
        onConfirm={() => void handleBan()}
        onCancel={() => {
          setToBan(null);
          setReason("");
        }}
      >
        <Field>
          Motivo (a pessoa vai ler)
          <Textarea rows={3} value={reason} onChange={(event) => setReason(event.target.value)} />
        </Field>
      </ConfirmDialog>
    </Page>
  );
}
