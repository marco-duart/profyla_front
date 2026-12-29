import { useEffect, useRef, type ReactNode } from "react";
import { StepQuestion } from "../CandidateKit/styles";

/** Título de cada passo: recebe o foco ao aparecer, o que também leva a página ao topo. */
export function StepHeading({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => ref.current?.focus(), []);

  return (
    <StepQuestion ref={ref} tabIndex={-1}>
      {children}
    </StepQuestion>
  );
}
