import { FiLock } from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";
import { styled } from "../../theme/stitches";
import type { PlanLimitInfo } from "../../utils/api-error";
import { planLimitCta, planLimitText } from "../../utils/plan";

const Box = styled("div", {
  display: "flex",
  gap: "$3",
  alignItems: "flex-start",
  padding: "$4",
  border: "1px solid $warning",
  borderRadius: "$md",
  backgroundColor: "$warningSubtle",
  color: "$text",
  fontSize: "$sm",
});

const Body = styled("div", { display: "grid", gap: "$2", flex: 1 });
const Actions = styled("div", { display: "flex", gap: "$2", flexWrap: "wrap" });

const CtaLink = styled("a", {
  display: "inline-flex",
  alignItems: "center",
  padding: "$2 $4",
  borderRadius: "$md",
  backgroundColor: "$brand",
  color: "$text",
  fontWeight: "$semibold",
  fontSize: "$sm",
  textDecoration: "none",
  "&:hover": { backgroundColor: "$brandStrong" },
});

const Dismiss = styled("button", {
  border: "none",
  background: "none",
  cursor: "pointer",
  padding: "$2 $3",
  borderRadius: "$md",
  color: "$textMuted",
  fontSize: "$sm",
  "&:hover": { color: "$text" },
});

/**
 * Aviso amigável quando o plano não deixa fazer mais (`403 PLAN_LIMIT`): diz o que aconteceu, que o que já existe
 * continua funcionando e leva para falar com a M.A. Axis pelo WhatsApp (contrato §9).
 */
export function PlanLimitNotice({ limit, onDismiss }: { limit: PlanLimitInfo; onDismiss?: () => void }) {
  const { currentCompany } = useAuth();
  const cta = planLimitCta(currentCompany?.plan, limit, currentCompany?.name ?? "minha empresa");

  return (
    <Box role="status">
      <FiLock size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
      <Body>
        <strong>Disponível com o Suporte Axis</strong>
        <span>{planLimitText(limit)} O que você já criou continua funcionando normalmente.</span>
        <Actions>
          <CtaLink href={cta.href} target="_blank" rel="noreferrer">
            {cta.label}
          </CtaLink>
          {onDismiss ? (
            <Dismiss type="button" onClick={onDismiss}>
              Agora não
            </Dismiss>
          ) : null}
        </Actions>
      </Body>
    </Box>
  );
}
