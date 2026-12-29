import { Link } from "react-router-dom";
import type { InDepthDisc } from "../../services/assessments/in-depth-disc/dto";
import { formatDate } from "../../utils/format";
import { IN_DEPTH_DISC_NAME } from "../../utils/in-depth-disc";
import { Actions, Button, Meta, Panel } from "../CandidateKit/styles";
import { StepHeading } from "./StepHeading";
import { Explanation } from "./styles";

export function IntroStep({ invite, onStart }: { invite: InDepthDisc.Invite; onStart: () => void }) {
  return (
    <Panel>
      <StepHeading>Antes de responder o {IN_DEPTH_DISC_NAME}</StepHeading>
      <Explanation>
        <li>
          Quem pediu: <strong>{invite.company_name}</strong>
          {invite.job_title ? `, para a vaga ${invite.job_title}` : ""}.
        </li>
        <li>O relatório vai para a empresa. Você não vê o resultado.</li>
        <li>Não é um teste psicológico nem eliminatório.</li>
        <li>Leva cerca de 10 minutos, em duas etapas. Não há resposta certa ou errada.</li>
      </Explanation>
      <Meta>Você pode responder até {formatDate(invite.expires_at)}.</Meta>
      <Actions>
        <Button type="button" tone="brand" onClick={onStart}>Começar</Button>
        <Button as={Link} to="/candidate/assessments" tone="ghost">Agora não</Button>
      </Actions>
    </Panel>
  );
}
