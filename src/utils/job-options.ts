// Mesmos valores gravados pelo app da empresa: a API guarda texto livre.
export const REMOTE_MODALITY = "Remoto";
export const MODALITIES = ["Presencial", "Híbrido", REMOTE_MODALITY];
export const REGIMES = ["CLT", "PJ", "Estágio", "Temporário", "Freelancer", "Jovem aprendiz"];

export const OPEN_ENDED_LABEL = "Em aberto";

export const isRemoteModality = (modality: string) => modality.trim().toLowerCase() === REMOTE_MODALITY.toLowerCase();

/** Valores antigos, fora da lista, continuam aparecendo (e são preservados) na edição. */
export const optionsIncluding = (options: string[], current: string) =>
  current && !options.includes(current) ? [current, ...options] : options;
