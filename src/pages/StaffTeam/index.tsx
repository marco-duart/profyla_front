import { type FormEvent, useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Avatar } from "../../components/Avatar";
import { PageSkeleton } from "../../components/PageSkeleton";
import { useAuth } from "../../hooks/useAuth";
import { inviteMember, listInvitations, listTeam, removeMember, revokeInvitation, updateMember } from "../../services/team";
import type { Team } from "../../services/team/dto";
import { getApiErrorMessage } from "../../utils/api-error";
import { maskPhone } from "../../utils/masks";
import { portalCompanyUrl } from "../../utils/portal";
import { buildInvite, type InviteChannel, inviteWhatsappHref, isLastAdmin, ROLE_LABEL } from "../../utils/team";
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
} from "../StaffKit/styles";

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
}

/** Equipe da empresa: quem entra, com que papel, e os convites que ainda não foram aceitos. Só administradores. */
export function StaffTeamPage() {
  const { currentCompany, portalUrl, refresh } = useAuth();
  const [members, setMembers] = useState<Team.Member[] | null>(null);
  const [invitations, setInvitations] = useState<Team.Invitation[]>([]);
  const [failed, setFailed] = useState(false);

  const [channel, setChannel] = useState<InviteChannel>("email");
  const [contact, setContact] = useState("");
  const [role, setRole] = useState<Team.Role>("recruiter");
  const [inviteError, setInviteError] = useState("");
  const [inviting, setInviting] = useState(false);
  const [lastInvite, setLastInvite] = useState<{ result: Team.InviteResult; phone?: string } | null>(null);

  const [toRemove, setToRemove] = useState<Team.Member | null>(null);
  const [removing, setRemoving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [team, pending] = await Promise.all([listTeam(), listInvitations()]);
      setMembers(team);
      setInvitations(pending);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (failed) return <Page><Meta>Não foi possível carregar a equipe agora. Tente de novo em instantes.</Meta></Page>;
  if (!members) return <PageSkeleton kit="staff" rows={3} />;

  const companyName = currentCompany?.name ?? "sua empresa";
  const portalTeam = currentCompany ? portalCompanyUrl(portalUrl, currentCompany.coreOrgId, "equipe") : "";

  async function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const built = buildInvite(channel, contact, role);
    if (!built.ok) {
      setInviteError(built.error);
      return;
    }
    setInviteError("");
    setInviting(true);
    try {
      const result = await inviteMember(built.params);
      setLastInvite({ result, phone: built.params.phone });
      setContact("");
      toast.success(channel === "email" ? "Convite enviado por e-mail." : "Convite criado. Mande o link pelo WhatsApp.");
      await load();
    } catch (error) {
      setInviteError(getApiErrorMessage(error, "Não foi possível enviar o convite."));
    } finally {
      setInviting(false);
    }
  }

  async function handleRevoke(invitation: Team.Invitation) {
    try {
      await revokeInvitation(invitation.id);
      toast.success("Convite cancelado.");
      await load();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível cancelar o convite."));
    }
  }

  async function handleRole(member: Team.Member, next: Team.Role) {
    try {
      await updateMember(member.id, { role: next });
      toast.success("Papel atualizado.");
      await load();
      if (member.self) await refresh();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível mudar o papel."));
    }
  }

  async function handleRemove() {
    if (!toRemove) return;
    setRemoving(true);
    try {
      await removeMember(toRemove.id);
      toast.success("Pessoa removida da equipe.");
      setToRemove(null);
      await load();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível remover essa pessoa."));
    } finally {
      setRemoving(false);
    }
  }

  const whatsappHref = lastInvite
    ? inviteWhatsappHref(lastInvite.phone, companyName, lastInvite.result.invite_url)
    : "";

  return (
    <Page>
      <Hero>
        <h2>Equipe</h2>
        <Lead>Quem pode entrar no Profyla pela empresa {companyName}.</Lead>
      </Hero>

      <Panel>
        <PanelTitle>Convidar uma pessoa</PanelTitle>
        <form onSubmit={handleInvite} noValidate style={{ display: "grid", gap: "12px" }}>
          <Grid>
            <Field>
              Convidar por
              <Select
                value={channel}
                onChange={(event) => {
                  setChannel(event.target.value as InviteChannel);
                  setContact("");
                  setInviteError("");
                }}
              >
                <option value="email">E-mail</option>
                <option value="whatsapp">WhatsApp</option>
              </Select>
            </Field>
            <Field>
              {channel === "email" ? "E-mail da pessoa" : "WhatsApp da pessoa"}
              <Input
                type={channel === "email" ? "email" : "tel"}
                inputMode={channel === "email" ? "email" : "tel"}
                placeholder={channel === "email" ? "nome@empresa.com.br" : "(62) 99999-9999"}
                value={contact}
                onChange={(event) => setContact(channel === "email" ? event.target.value : maskPhone(event.target.value))}
              />
            </Field>
            <Field>
              Papel
              <Select value={role} onChange={(event) => setRole(event.target.value as Team.Role)}>
                <option value="recruiter">{ROLE_LABEL.recruiter}</option>
                <option value="admin">{ROLE_LABEL.admin}</option>
              </Select>
            </Field>
          </Grid>
          <Meta>
            {ROLE_LABEL.admin}: cuida da equipe, dos dados da empresa e dos modelos. {ROLE_LABEL.recruiter}: cuida das vagas e dos candidatos.
          </Meta>
          {inviteError ? <Meta role="alert">{inviteError}</Meta> : null}
          <Actions>
            <Button type="submit" tone="brand" disabled={inviting}>
              {inviting ? "Enviando..." : "Enviar convite"}
            </Button>
          </Actions>
        </form>

        {lastInvite?.result.invite_url ? (
          <Panel>
            <Meta>Link do convite (vale até {formatDate(lastInvite.result.expires_at) || "o prazo combinado"}):</Meta>
            <Meta style={{ wordBreak: "break-all" }}>{lastInvite.result.invite_url}</Meta>
            <Actions>
              {whatsappHref ? (
                <Button as="a" href={whatsappHref} target="_blank" rel="noreferrer" tone="brand">
                  Mandar pelo WhatsApp
                </Button>
              ) : null}
              <Button
                type="button"
                onClick={() => {
                  const url = lastInvite.result.invite_url ?? "";
                  void navigator.clipboard
                    ?.writeText(url)
                    .then(() => toast.success("Link copiado."))
                    .catch(() => toast.error("Não foi possível copiar. Selecione o link e copie."));
                }}
              >
                Copiar link
              </Button>
            </Actions>
          </Panel>
        ) : null}
      </Panel>

      <Panel>
        <PanelTitle>Pessoas na equipe</PanelTitle>
        {members.length === 0 ? (
          <Empty>Ainda não há ninguém na equipe.</Empty>
        ) : (
          <List>
            {members.map((member) => {
              const locked = member.support || isLastAdmin(members, member);
              return (
                <Item key={member.id}>
                  <ItemTop>
                    <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                      <Avatar src={member.avatar_url} name={member.name} size={40} />
                      <div>
                        <strong>{member.name}{member.self ? " (você)" : ""}</strong>
                        <Meta>{member.email}</Meta>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {member.support ? <Badge tone="warning">Suporte Axis</Badge> : <Badge>{ROLE_LABEL[member.role]}</Badge>}
                      {!member.active ? <Badge tone="negative">Inativo</Badge> : null}
                    </div>
                  </ItemTop>
                  {member.support ? (
                    <Meta>
                      Acesso temporário da equipe de suporte da Maaxis{member.expires_at ? `, até ${formatDate(member.expires_at)}` : ""}.
                    </Meta>
                  ) : (
                    <Actions>
                      <Select
                        aria-label={`Papel de ${member.name}`}
                        value={member.role}
                        disabled={locked}
                        onChange={(event) => void handleRole(member, event.target.value as Team.Role)}
                      >
                        <option value="recruiter">{ROLE_LABEL.recruiter}</option>
                        <option value="admin">{ROLE_LABEL.admin}</option>
                      </Select>
                      <Button type="button" tone="danger" disabled={locked} onClick={() => setToRemove(member)}>
                        Remover
                      </Button>
                    </Actions>
                  )}
                  {!member.support && locked ? <Meta>A empresa precisa de pelo menos um administrador.</Meta> : null}
                </Item>
              );
            })}
          </List>
        )}
      </Panel>

      <Panel>
        <PanelTitle>Convites pendentes</PanelTitle>
        {invitations.length === 0 ? (
          <Empty>Não há convites esperando resposta.</Empty>
        ) : (
          <List>
            {invitations.map((invitation) => (
              <Item key={invitation.id}>
                <ItemTop>
                  <div>
                    <strong>{invitation.email ?? (invitation.phone ? maskPhone(invitation.phone.replace(/^55/, "")) : "Convite")}</strong>
                    <Meta>
                      {ROLE_LABEL[invitation.role]}
                      {invitation.expires_at ? ` · vale até ${formatDate(invitation.expires_at)}` : ""}
                    </Meta>
                  </div>
                  <Button type="button" onClick={() => void handleRevoke(invitation)}>
                    Cancelar convite
                  </Button>
                </ItemTop>
              </Item>
            ))}
          </List>
        )}
      </Panel>

      {portalTeam ? (
        <Meta>
          A equipe vale para todos os sistemas da Maaxis que a empresa usa.{" "}
          <a href={portalTeam} target="_blank" rel="noreferrer">Ver a equipe no portal da conta Maaxis</a>
        </Meta>
      ) : null}

      <ConfirmDialog
        open={toRemove !== null}
        title="Remover da equipe"
        message={toRemove ? `${toRemove.name} não vai mais entrar no Profyla pela empresa ${companyName}.` : undefined}
        confirmLabel="Remover"
        confirming={removing}
        onConfirm={() => void handleRemove()}
        onCancel={() => setToRemove(null)}
      />
    </Page>
  );
}
