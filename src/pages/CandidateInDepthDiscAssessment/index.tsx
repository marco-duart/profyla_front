import { Link, useSearchParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { PageSkeleton } from "../../components/PageSkeleton";
import type { InDepthDisc } from "../../services/assessments/in-depth-disc/dto";
import { formatDate } from "../../utils/format";
import { IN_DEPTH_DISC_NAME, type FlowStage, type Progress } from "../../utils/in-depth-disc";
import { Actions, Button, Meta, Panel, PanelTitle } from "../CandidateKit/styles";
import { ConfirmStep } from "./ConfirmStep";
import { GenderStep } from "./GenderStep";
import { IntroStep } from "./IntroStep";
import { TraitStep } from "./TraitStep";
import { Flow } from "./styles";
import { useInDepthDiscFlow } from "./useInDepthDiscFlow";

type FillingProps = {
  invite: InDepthDisc.Invite;
  questions: InDepthDisc.Questions;
  progress: Progress;
  submitting: boolean;
  submitError: string | null;
  update: (changes: Partial<Progress>) => void;
  onSubmit: () => void;
};

function FillingStage({ invite, questions, progress, submitting, submitError, update, onSubmit }: FillingProps) {
  const stages: FlowStage[] = ["intro", "gender", ...questions.steps.map((step) => step.key), "confirm"];
  const index = stages.indexOf(progress.stage);
  const goBack = () => update({ stage: stages[index - 1] });
  const goNext = () => update({ stage: stages[index + 1] });

  if (progress.stage === "intro") {
    return <IntroStep invite={invite} onStart={() => update({ stage: "gender", startedAt: progress.startedAt ?? Date.now() })} />;
  }
  if (progress.stage === "gender") {
    return <GenderStep value={progress.gender} onChange={(gender) => update({ gender })} onBack={goBack} onNext={goNext} />;
  }
  if (progress.stage === "confirm") {
    return (
      <ConfirmStep
        companyName={invite.company_name}
        submitting={submitting}
        error={submitError}
        onBack={goBack}
        onSubmit={onSubmit}
      />
    );
  }

  const stepKey = progress.stage;
  const position = questions.steps.findIndex((step) => step.key === stepKey);
  return (
    <TraitStep
      key={stepKey}
      step={questions.steps[position]}
      position={position + 1}
      total={questions.steps.length}
      traits={questions.traits}
      minSelections={questions.min_selections}
      recommendedSelections={questions.recommended_selections}
      selected={progress[stepKey]}
      onChange={(selected) => update({ [stepKey]: selected })}
      onBack={goBack}
      onNext={goNext}
    />
  );
}

export function CandidateInDepthDiscAssessmentPage() {
  const [searchParams] = useSearchParams();
  const requested = searchParams.get("request");
  const { state, progress, update, submit, submitting, submitError, reload, openQuestions, noticeDialog } =
    useInDepthDiscFlow(requested === null ? null : Number(requested));

  return (
    <Flow>
      <div>
        <Button as={Link} to="/candidate/assessments" tone="ghost"><FiArrowLeft /> Voltar para avaliações</Button>
      </div>

      {state.phase === "loading" ? <PageSkeleton kit="candidate" /> : null}

      {state.phase === "error" ? (
        <Panel>
          <Meta role="alert">{state.message}</Meta>
          <Actions><Button type="button" onClick={() => void reload()}>Tentar de novo</Button></Actions>
        </Panel>
      ) : null}

      {state.phase === "gone" ? (
        <Panel>
          <PanelTitle>Este convite não está mais disponível</PanelTitle>
          <Meta>Ele pode ter vencido, sido cancelado ou já respondido. Se precisar, fale com a empresa que pediu o teste.</Meta>
        </Panel>
      ) : null}

      {state.phase === "notice" ? (
        <Panel>
          <PanelTitle>{IN_DEPTH_DISC_NAME}</PanelTitle>
          <Meta>Para responder, é preciso ler e aceitar o aviso dos testes.</Meta>
          <Actions>
            <Button type="button" tone="brand" onClick={() => void openQuestions(state.invite)}>Ler o aviso</Button>
          </Actions>
        </Panel>
      ) : null}

      {state.phase === "filling" ? (
        <FillingStage
          invite={state.invite}
          questions={state.questions}
          progress={progress}
          submitting={submitting}
          submitError={submitError}
          update={update}
          onSubmit={() => void submit(state.invite)}
        />
      ) : null}

      {state.phase === "done" ? (
        <Panel>
          <PanelTitle>Respostas enviadas</PanelTitle>
          <Meta>
            {state.receipt.company_name} recebeu o relatório em {formatDate(state.receipt.completed_at)}. Obrigado por responder.
          </Meta>
        </Panel>
      ) : null}

      {noticeDialog}
    </Flow>
  );
}
