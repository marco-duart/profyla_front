import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { useAssessmentNotice } from "../../components/AssessmentNotice";
import { getInDepthDiscOverview, getInDepthDiscQuestions, submitInDepthDisc } from "../../services/assessments/in-depth-disc";
import type { InDepthDisc } from "../../services/assessments/in-depth-disc/dto";
import { getApiErrorCode, getApiErrorMessage, getApiErrorStatus, isNetworkError } from "../../utils/api-error";
import {
  clearProgress,
  elapsedSeconds,
  EMPTY_PROGRESS,
  keepKnownTraits,
  loadProgress,
  saveProgress,
  type Progress,
} from "../../utils/in-depth-disc";

const CONSENT_REQUIRED_CODE = "assessment_consent_required";
// Convite que deixou de existir para este candidato: não é dele (404) ou já não está pendente (409).
const GONE_STATUSES = [404, 409];

export type FlowState =
  | { phase: "loading" }
  | { phase: "error"; message: string }
  | { phase: "gone" }
  | { phase: "notice"; invite: InDepthDisc.Invite }
  | { phase: "filling"; invite: InDepthDisc.Invite; questions: InDepthDisc.Questions }
  | { phase: "done"; receipt: InDepthDisc.Receipt };

function submitErrorMessage(error: unknown): string {
  if (isNetworkError(error)) {
    return "Sem conexão. Suas respostas continuam guardadas aqui. Tente enviar de novo.";
  }
  return getApiErrorMessage(error, "Não foi possível enviar as respostas. Tente de novo.");
}

export function useInDepthDiscFlow(requestedId: number | null) {
  const { ensureAccepted, dialog } = useAssessmentNotice();
  const [state, setState] = useState<FlowState>({ phase: "loading" });
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const started = useRef(false);

  const invite = state.phase === "filling" ? state.invite : null;

  useEffect(() => {
    if (invite) saveProgress(invite.id, progress);
  }, [invite, progress]);

  const openQuestions = useCallback(
    async (target: InDepthDisc.Invite) => {
      if (!(await ensureAccepted())) {
        setState({ phase: "notice", invite: target });
        return;
      }
      try {
        const questions = await getInDepthDiscQuestions();
        setProgress(keepKnownTraits(loadProgress(target.id), questions.traits));
        setState({ phase: "filling", invite: target, questions });
      } catch (error) {
        if (getApiErrorCode(error) === CONSENT_REQUIRED_CODE) {
          setState({ phase: "notice", invite: target });
          return;
        }
        setState({ phase: "error", message: getApiErrorMessage(error, "Não foi possível carregar o teste.") });
      }
    },
    [ensureAccepted],
  );

  async function load() {
    setState({ phase: "loading" });
    try {
      const { pending } = await getInDepthDiscOverview();
      const target = requestedId === null ? pending[0] : pending.find((entry) => entry.id === requestedId);
      if (!target) {
        if (requestedId !== null) clearProgress(requestedId);
        setState({ phase: "gone" });
        return;
      }
      await openQuestions(target);
    } catch (error) {
      setState({ phase: "error", message: getApiErrorMessage(error, "Não foi possível carregar o convite.") });
    }
  }

  const loadOnce = useEffectEvent(() => {
    // O aviso dos testes guarda uma única resposta pendente: abrir duas vezes travaria o aceite.
    if (started.current) return;
    started.current = true;
    void load();
  });

  useEffect(() => loadOnce(), []);

  const update = useCallback((changes: Partial<Progress>) => {
    setSubmitError(null);
    setProgress((current) => ({ ...current, ...changes }));
  }, []);

  async function submit(target: InDepthDisc.Invite) {
    if (!progress.gender) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const receipt = await submitInDepthDisc(target.id, {
        natural: progress.natural,
        adapted: progress.adapted,
        duration_seconds: elapsedSeconds(progress.startedAt, Date.now()),
        grammatical_gender: progress.gender,
        share_consent: true,
      });
      clearProgress(target.id);
      setState({ phase: "done", receipt });
    } catch (error) {
      if (GONE_STATUSES.includes(getApiErrorStatus(error) ?? 0)) {
        clearProgress(target.id);
        setState({ phase: "gone" });
      } else if (getApiErrorCode(error) === CONSENT_REQUIRED_CODE) {
        setState({ phase: "notice", invite: target });
      } else {
        setSubmitError(submitErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return { state, progress, update, submit, submitting, submitError, reload: load, openQuestions, noticeDialog: dialog };
}
