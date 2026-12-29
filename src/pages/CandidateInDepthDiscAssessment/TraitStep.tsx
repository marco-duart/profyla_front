import { useState } from "react";
import type { InDepthDisc } from "../../services/assessments/in-depth-disc/dto";
import { toggleTrait } from "../../utils/in-depth-disc";
import { Button, Meta, StepCount, StepFill, StepTrack } from "../CandidateKit/styles";
import { StepHeading } from "./StepHeading";
import { ActionBar, ActionRow, ChoiceCard, Counter, ErrorText, Fieldset, TraitGrid } from "./styles";

type TraitStepProps = {
  step: InDepthDisc.Step;
  position: number;
  total: number;
  traits: InDepthDisc.Trait[];
  minSelections: number;
  recommendedSelections: number;
  selected: string[];
  onChange: (selected: string[]) => void;
  onBack: () => void;
  onNext: () => void;
};

function selectionSummary(count: number, minimum: number, recommended: number): string {
  const marked = `${count} ${count === 1 ? "marcada" : "marcadas"}`;
  if (count >= recommended) return `${marked} · ótima quantidade`;
  const goal = `${marked} · recomendado: ${recommended} ou mais`;
  return count < minimum ? `${goal} · mínimo ${minimum}` : goal;
}

export function TraitStep({ step, position, total, traits, ...props }: TraitStepProps) {
  const { minSelections, recommendedSelections, selected, onChange, onBack, onNext } = props;
  const [attempted, setAttempted] = useState(false);
  const missing = selected.length < minSelections;

  function handleNext() {
    if (missing) {
      setAttempted(true);
      return;
    }
    onNext();
  }

  return (
    <>
      <div>
        <StepTrack>
          <StepFill style={{ width: `${(position / total) * 100}%` }} />
        </StepTrack>
        <StepCount>Etapa {position} de {total}</StepCount>
      </div>
      <div>
        <StepHeading>{step.title}</StepHeading>
        <Meta>{step.instruction}</Meta>
        <Meta>Marque cerca de {recommendedSelections} características ou mais: assim a leitura fica mais fiel.</Meta>
      </div>
      <Fieldset>
        <legend>{step.prefix}</legend>
        <TraitGrid>
          {traits.map((trait) => {
            const checked = selected.includes(trait.id);
            return (
              <ChoiceCard key={trait.id} checked={checked}>
                <input type="checkbox" checked={checked} onChange={() => onChange(toggleTrait(selected, trait.id))} />
                {trait.label}
              </ChoiceCard>
            );
          })}
        </TraitGrid>
      </Fieldset>
      <ActionBar>
        {attempted && missing ? (
          <ErrorText role="alert">Marque pelo menos {minSelections} características para continuar.</ErrorText>
        ) : null}
        <ActionRow>
          <Button type="button" tone="ghost" onClick={onBack}>Voltar</Button>
          <Counter aria-live="polite">
            {selectionSummary(selected.length, minSelections, recommendedSelections)}
          </Counter>
          <Button type="button" tone="brand" onClick={handleNext}>Continuar</Button>
        </ActionRow>
      </ActionBar>
    </>
  );
}
