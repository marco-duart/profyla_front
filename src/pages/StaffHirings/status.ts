export const STATUS_OPTIONS = [
  { value: "draft", label: "Rascunho", tone: "neutral" },
  { value: "open", label: "Aberto", tone: "positive" },
  { value: "paused", label: "Pausado", tone: "warning" },
  { value: "closed", label: "Encerrado", tone: "negative" },
] as const;

export const statusOption = (value: string) => STATUS_OPTIONS.find((option) => option.value === value);
