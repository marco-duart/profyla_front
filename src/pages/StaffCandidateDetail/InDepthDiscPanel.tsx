import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ExclusiveBadge } from "../../components/ExclusiveBadge";
import { LevelBar } from "../../components/LevelBar";
import { PlanLimitNotice } from "../../components/PlanLimitNotice";
import { useLoad } from "../../hooks/useLoad";
import { usePlanLimit } from "../../hooks/usePlanLimit";
import type { AdminCandidate } from "../../services/admin/candidates/dto";
import { cancelInDepthDiscRequest, getCandidateInDepthDisc, requestInDepthDisc } from "../../services/admin/in-depth-disc";
import type { AdminInDepthDisc } from "../../services/admin/in-depth-disc/dto";
import { getApiErrorMessage, getApiErrorStatus } from "../../utils/api-error";
import { DISC_FACTOR_NAMES, DISC_FACTORS } from "../../utils/disc";
import { formatDate } from "../../utils/format";
import { IN_DEPTH_DISC_NAME, profileTendency } from "../../utils/in-depth-disc";
import { lockedFeature, PLAN_FEATURE } from "../../utils/plan";
import { ConfirmDialog } from "../StaffKit/ConfirmDialog";
import {
  Actions,
  Badge,
  Button,
  Empty,
  Field,
  FunnelLabelRow,
  Item,
  ItemTop,
  List,
  Meta,
  Panel,
  PanelTitle,
  Select,
  TagRow,
} from "../StaffKit/styles";

const CONFLICT_STATUS = 409;

type Applications = AdminCandidate.Detail["applications"];

function AssessmentItem({ candidateId, assessment }: { candidateId: number; assessment: AdminInDepthDisc.Summary }) {
  return (
    <Item>
      <ItemTop>
        <strong>{profileTendency(assessment.profile)}</strong>
        <Meta>{formatDate(assessment.completed_at)}</Meta>
      </ItemTop>
      {assessment.consistency === "attention" ? <Badge tone="warning">Ler com atenção</Badge> : null}
      {DISC_FACTORS.map((factor) => {
        const level = assessment.levels[factor];
        return (
          <div key={factor}>
            <FunnelLabelRow>
              <span>{DISC_FACTOR_NAMES[factor]}</span>
              <span>{level.label}</span>
            </FunnelLabelRow>
            <LevelBar step={level.step} label={`${DISC_FACTOR_NAMES[factor]}: ${level.label}`} />
          </div>
        );
      })}
      <Actions data-print-hide>
        <Button as={Link} to={`/staff/candidates/${candidateId}/in-depth-disc/${assessment.id}`}>
          Abrir relatório completo
        </Button>
      </Actions>
    </Item>
  );
}

type RequestDialogProps = {
  open: boolean;
  applications: Applications;
  saving: boolean;
  onConfirm: (applicationId: number | null) => void;
  onCancel: () => void;
};

function RequestDialog({ open, applications, saving, onConfirm, onCancel }: RequestDialogProps) {
  const [applicationId, setApplicationId] = useState("");

  return (
    <ConfirmDialog
      open={open}
      title={`Pedir ${IN_DEPTH_DISC_NAME}`}
      message="O candidato recebe o convite com o nome da sua empresa e tem 30 dias para responder. Só a sua empresa vê o relatório."
      confirmLabel="Enviar convite"
      tone="brand"
      confirming={saving}
      onConfirm={() => onConfirm(applicationId ? Number(applicationId) : null)}
      onCancel={onCancel}
    >
      {applications.length > 0 ? (
        <Field>
          Vaga (opcional)
          <Select value={applicationId} onChange={(event) => setApplicationId(event.target.value)}>
            <option value="">Sem vaga específica</option>
            {applications.map((application) => (
              <option key={application.id} value={application.id}>{application.job_name}</option>
            ))}
          </Select>
        </Field>
      ) : null}
    </ConfirmDialog>
  );
}

export function InDepthDiscPanel({ candidateId, applications }: { candidateId: number; applications: Applications }) {
  const load = useCallback(() => getCandidateInDepthDisc(candidateId), [candidateId]);
  const { data, error, reload } = useLoad(load, `Não foi possível carregar o ${IN_DEPTH_DISC_NAME}.`);
  const planLimit = usePlanLimit();
  const [dialog, setDialog] = useState<"request" | "cancel" | null>(null);
  const [saving, setSaving] = useState(false);

  async function runAction(action: () => Promise<unknown>, success: string, failure: string) {
    setSaving(true);
    try {
      await action();
      toast.success(success);
    } catch (requestError) {
      if (!planLimit.handle(requestError)) {
        const conflict = getApiErrorStatus(requestError) === CONFLICT_STATUS;
        toast.error(conflict ? "A situação do convite mudou. A ficha foi atualizada." : getApiErrorMessage(requestError, failure));
      }
    } finally {
      setSaving(false);
      setDialog(null);
      reload();
    }
  }

  const limit = planLimit.limit ?? (data && !data.enabled ? lockedFeature(PLAN_FEATURE.inDepthDisc) : null);
  const pending = data?.pending ?? null;

  return (
    <Panel>
      <TagRow style={{ alignItems: "center" }}>
        <PanelTitle>{IN_DEPTH_DISC_NAME}</PanelTitle>
        {data && !data.enabled ? <ExclusiveBadge /> : null}
      </TagRow>
      <Meta>
        Relatório detalhado, pedido pela sua empresa. É apoio à decisão: não é teste psicológico e não deve ser o único critério de seleção.
      </Meta>

      {error ? (
        <>
          <Meta role="alert">{error}</Meta>
          <Actions><Button type="button" onClick={reload}>Tentar de novo</Button></Actions>
        </>
      ) : null}
      {limit ? <PlanLimitNotice limit={limit} /> : null}

      {pending ? (
        <div>
          <Badge tone="warning">Aguardando resposta</Badge>
          <Meta>Pedido por {pending.requested_by_name} em {formatDate(pending.requested_at)}.</Meta>
          <Meta>Vale até {formatDate(pending.expires_at)}.</Meta>
          {pending.job_title ? <Meta>Vaga: {pending.job_title}</Meta> : null}
          <Actions data-print-hide>
            <Button type="button" tone="danger" onClick={() => setDialog("cancel")}>Cancelar convite</Button>
          </Actions>
        </div>
      ) : null}
      {data?.enabled && !pending ? (
        <Actions data-print-hide>
          <Button type="button" tone="brand" onClick={() => setDialog("request")}>Pedir teste</Button>
        </Actions>
      ) : null}

      {data && data.assessments.length > 0 ? (
        <List>
          {data.assessments.map((assessment) => (
            <AssessmentItem key={assessment.id} candidateId={candidateId} assessment={assessment} />
          ))}
        </List>
      ) : null}
      {data && data.assessments.length === 0 ? <Empty>Nenhum relatório ainda.</Empty> : null}

      <RequestDialog
        open={dialog === "request"}
        applications={applications}
        saving={saving}
        onCancel={() => setDialog(null)}
        onConfirm={(applicationId) =>
          void runAction(() => requestInDepthDisc(candidateId, applicationId), "Convite enviado.", "Não foi possível pedir o teste.")
        }
      />
      <ConfirmDialog
        open={dialog === "cancel"}
        title="Cancelar o convite?"
        message="O candidato não poderá mais responder este convite."
        confirmLabel="Cancelar convite"
        cancelLabel="Manter"
        confirming={saving}
        onCancel={() => setDialog(null)}
        onConfirm={() =>
          pending &&
          void runAction(() => cancelInDepthDiscRequest(pending.id), "Convite cancelado.", "Não foi possível cancelar o convite.")
        }
      />
    </Panel>
  );
}
