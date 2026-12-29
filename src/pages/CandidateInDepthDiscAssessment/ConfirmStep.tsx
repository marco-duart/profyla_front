import { useState } from "react";
import { Actions, Button, Meta, Panel } from "../CandidateKit/styles";
import { StepHeading } from "./StepHeading";
import { ChoiceCard, ErrorText } from "./styles";

type ConfirmStepProps = {
  companyName: string;
  submitting: boolean;
  error: string | null;
  onBack: () => void;
  onSubmit: () => void;
};

export function ConfirmStep({ companyName, submitting, error, onBack, onSubmit }: ConfirmStepProps) {
  const [agreed, setAgreed] = useState(false);

  return (
    <Panel>
      <StepHeading>Enviar respostas</StepHeading>
      <Meta>Depois de enviar, não dá para mudar as respostas deste convite. Você não verá o relatório.</Meta>
      <ChoiceCard checked={agreed}>
        <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
        Concordo em compartilhar o resultado com {companyName}.
      </ChoiceCard>
      {error ? <ErrorText role="alert">{error}</ErrorText> : null}
      <Actions>
        <Button type="button" tone="brand" onClick={onSubmit} disabled={!agreed || submitting}>
          {submitting ? "Enviando..." : "Enviar respostas"}
        </Button>
        <Button type="button" tone="ghost" onClick={onBack} disabled={submitting}>Voltar</Button>
      </Actions>
    </Panel>
  );
}
