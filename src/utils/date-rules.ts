export const END_BEFORE_START_MESSAGE = "O encerramento não pode ser antes do início.";

/** Datas "AAAA-MM-DD" (ordem de texto = ordem do calendário). Vazio em qualquer ponta não tem o que comparar. */
export const endsBeforeStart = (start: string, end: string) => Boolean(start && end) && end < start;
