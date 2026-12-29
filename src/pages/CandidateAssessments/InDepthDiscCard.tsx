import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useLoad } from "../../hooks/useLoad";
import { declineInDepthDisc, getInDepthDiscOverview } from "../../services/assessments/in-depth-disc";
import type { InDepthDisc } from "../../services/assessments/in-depth-disc/dto";
import { getApiErrorMessage } from "../../utils/api-error";
import { formatDate } from "../../utils/format";
import { clearProgress, IN_DEPTH_DISC_NAME, inDepthDiscPath } from "../../utils/in-depth-disc";
import { ConfirmDialog } from "../CandidateKit/ConfirmDialog";
import { Actions, Button, Item, List, Meta, Panel, PanelTitle } from "../CandidateKit/styles";

export function InDepthDiscCard() {
  const { data, error, reload } = useLoad(getInDepthDiscOverview, "Não foi possível carregar os convites.");
  const [declining, setDeclining] = useState<InDepthDisc.Invite | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleDecline(invite: InDepthDisc.Invite) {
    setSaving(true);
    try {
      await declineInDepthDisc(invite.id);
      clearProgress(invite.id);
      toast.success("Convite recusado.");
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError, "Não foi possível recusar o convite."));
    } finally {
      setSaving(false);
      setDeclining(null);
      reload();
    }
  }

  return (
    <Panel>
      <PanelTitle>{IN_DEPTH_DISC_NAME}</PanelTitle>
      {error ? (
        <>
          <Meta role="alert">{error}</Meta>
          <Button type="button" onClick={reload}>Tentar de novo</Button>
        </>
      ) : null}
      {data && data.pending.length === 0 ? (
        <Meta>Esse teste é feito a pedido de uma empresa. Quando uma pedir, o convite aparece aqui.</Meta>
      ) : null}
      {data && data.pending.length > 0 ? (
        <List>
          {data.pending.map((invite) => (
            <Item key={invite.id}>
              <strong>{invite.company_name} pediu que você faça o {IN_DEPTH_DISC_NAME}</strong>
              {invite.job_title ? <Meta>Vaga: {invite.job_title}</Meta> : null}
              <Meta>Responda até {formatDate(invite.expires_at)}</Meta>
              <Actions>
                <Button as={Link} to={inDepthDiscPath(invite.id)} tone="brand">Responder</Button>
                <Button type="button" tone="ghost" onClick={() => setDeclining(invite)}>Recusar</Button>
              </Actions>
            </Item>
          ))}
        </List>
      ) : null}
      {data && data.history.length > 0 ? (
        <>
          <Meta>Testes que você já respondeu</Meta>
          <List>
            {data.history.map((entry) => (
              <Item key={entry.id}>
                <strong>{entry.company_name}</strong>
                <Meta>Respondido em {formatDate(entry.completed_at)}</Meta>
              </Item>
            ))}
          </List>
        </>
      ) : null}

      <ConfirmDialog
        open={declining !== null}
        title="Recusar o convite?"
        message={declining ? `${declining.company_name} vai saber que você não quis fazer o teste.` : ""}
        confirmLabel="Recusar convite"
        confirming={saving}
        onConfirm={() => declining && void handleDecline(declining)}
        onCancel={() => setDeclining(null)}
      />
    </Panel>
  );
}
