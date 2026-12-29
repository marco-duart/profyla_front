import type { InDepthDisc } from "../services/assessments/in-depth-disc/dto";

export const IN_DEPTH_DISC_NAME = "DISC aprofundado";
export const IN_DEPTH_DISC_PATH = "/candidate/assessments/in-depth-disc";

export const inDepthDiscPath = (requestId: number) => `${IN_DEPTH_DISC_PATH}?request=${requestId}`;

/** O código é uma tendência das respostas, não um diagnóstico: a tela sempre o apresenta assim. */
export const profileTendency = (profile: { code: string; name: string }) => `Tendência de perfil ${profile.code}: ${profile.name}`;

export type FlowStage = "intro" | "gender" | InDepthDisc.StepKey | "confirm";

export type Progress = {
  stage: FlowStage;
  gender: InDepthDisc.GrammaticalGender | null;
  natural: string[];
  adapted: string[];
  /** Momento (ms) em que a pessoa começou a responder; `null` enquanto está na explicação. */
  startedAt: number | null;
};

export const EMPTY_PROGRESS: Progress = { stage: "intro", gender: null, natural: [], adapted: [], startedAt: null };

const STORAGE_PREFIX = "profyla:in-depth-disc:";
const storageKey = (requestId: number) => `${STORAGE_PREFIX}${requestId}`;

export function toggleTrait(selected: string[], traitId: string): string[] {
  return selected.includes(traitId) ? selected.filter((id) => id !== traitId) : [...selected, traitId];
}

export function elapsedSeconds(startedAt: number | null, now: number): number {
  return startedAt === null ? 0 : Math.max(0, Math.round((now - startedAt) / 1000));
}

export function loadProgress(requestId: number): Progress {
  const stored = sessionStorage.getItem(storageKey(requestId));
  if (!stored) return EMPTY_PROGRESS;
  try {
    return { ...EMPTY_PROGRESS, ...(JSON.parse(stored) as Partial<Progress>) };
  } catch {
    // Conteúdo corrompido não tem conserto: descarta e a pessoa começa de novo.
    clearProgress(requestId);
    return EMPTY_PROGRESS;
  }
}

/** Devolve `false` quando o navegador não deixa guardar (cota cheia ou armazenamento bloqueado). */
export function saveProgress(requestId: number, progress: Progress): boolean {
  try {
    sessionStorage.setItem(storageKey(requestId), JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress(requestId: number): void {
  sessionStorage.removeItem(storageKey(requestId));
}

/** Ao sair da conta: nenhuma resposta fica para a próxima pessoa no mesmo navegador. */
export function clearAllProgress(): void {
  const keys = Array.from({ length: sessionStorage.length }, (_, index) => sessionStorage.key(index));
  keys.filter((key) => key?.startsWith(STORAGE_PREFIX)).forEach((key) => sessionStorage.removeItem(key!));
}

/** Respostas guardadas de outra versão do questionário não podem ser enviadas. */
export function keepKnownTraits(progress: Progress, traits: InDepthDisc.Trait[]): Progress {
  const known = new Set(traits.map((trait) => trait.id));
  const keep = (ids: string[]) => ids.filter((id) => known.has(id));
  return { ...progress, natural: keep(progress.natural), adapted: keep(progress.adapted) };
}
