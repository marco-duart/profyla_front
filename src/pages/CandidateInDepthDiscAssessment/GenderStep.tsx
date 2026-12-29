import type { InDepthDisc } from "../../services/assessments/in-depth-disc/dto";
import { Actions, Button, Meta, Panel } from "../CandidateKit/styles";
import { StepHeading } from "./StepHeading";
import { ChoiceCard, Fieldset, TraitGrid } from "./styles";

const OPTIONS: { value: InDepthDisc.GrammaticalGender; label: string }[] = [
  { value: "feminine", label: "Feminino" },
  { value: "masculine", label: "Masculino" },
];

type GenderStepProps = {
  value: InDepthDisc.GrammaticalGender | null;
  onChange: (value: InDepthDisc.GrammaticalGender) => void;
  onBack: () => void;
  onNext: () => void;
};

export function GenderStep({ value, onChange, onBack, onNext }: GenderStepProps) {
  return (
    <Panel>
      <StepHeading>Como o relatório deve ser escrito?</StepHeading>
      <Meta>Isso serve só para a escrita do texto (concordância). Não muda o resultado.</Meta>
      <Fieldset>
        <legend>Concordância do relatório</legend>
        <TraitGrid>
          {OPTIONS.map((option) => (
            <ChoiceCard key={option.value} checked={value === option.value}>
              <input type="radio" name="grammatical-gender" checked={value === option.value} onChange={() => onChange(option.value)} />
              {option.label}
            </ChoiceCard>
          ))}
        </TraitGrid>
      </Fieldset>
      <Actions>
        <Button type="button" tone="brand" onClick={onNext} disabled={value === null}>Continuar</Button>
        <Button type="button" tone="ghost" onClick={onBack}>Voltar</Button>
      </Actions>
    </Panel>
  );
}
