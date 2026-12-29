import { Link } from "react-router-dom";
import { useLoad } from "../../hooks/useLoad";
import { getInDepthDiscOverview } from "../../services/assessments/in-depth-disc";
import { IN_DEPTH_DISC_NAME, inDepthDiscPath } from "../../utils/in-depth-disc";
import { Card, InlineLink, Title } from "./styles";

/** Convite pendente no painel inicial; sem convite, não ocupa espaço. */
export function InDepthDiscNotice() {
  const { data, error } = useLoad(getInDepthDiscOverview, "Não foi possível verificar os convites de teste.");

  if (error) return <p role="alert">{error}</p>;
  if (!data || data.pending.length === 0) return null;

  return (
    <Card style={{ marginBlock: "16px" }} aria-label="Convites pendentes">
      <Title>Convite pendente</Title>
      {data.pending.map((invite) => (
        <p key={invite.id}>
          {invite.company_name} pediu que você faça o {IN_DEPTH_DISC_NAME}.{" "}
          <Link to={inDepthDiscPath(invite.id)}>
            <InlineLink>Responder</InlineLink>
          </Link>
        </p>
      ))}
    </Card>
  );
}
