import { Link } from "react-router-dom";
import { styled } from "../../theme/stitches";
import { ACCOUNT_DELETION_PATH } from "../../utils/account-deletion";

const Row = styled("p", {
  display: "flex",
  gap: "$3",
  flexWrap: "wrap",
  fontSize: "$xs",
  color: "$textMuted",
  '& a': { color: "$textMuted", textDecoration: "underline" },
  '& a:hover': { color: "$text" },
});

export function LegalLinks() {
  return (
    <Row>
      <Link to="/privacidade">Política de Privacidade</Link>
      <Link to={ACCOUNT_DELETION_PATH}>Exclusão de conta</Link>
    </Row>
  );
}
