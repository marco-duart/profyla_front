import { styled } from "../../theme/stitches";

const LEVEL_STEPS = 6;

const Track = styled("div", {
  display: "grid",
  gridTemplateColumns: `repeat(${LEVEL_STEPS}, 1fr)`,
  gap: "3px",
});

// A impressão apaga os fundos da página; sem as regras próprias a barra sumiria do PDF.
const Segment = styled("span", {
  height: "8px",
  backgroundColor: "$surfaceStrong",
  "@media print": {
    border: "1px solid #777 !important",
    printColorAdjust: "exact",
    WebkitPrintColorAdjust: "exact",
  },
  variants: {
    filled: {
      true: {
        backgroundColor: "$brand",
        "@media print": { backgroundColor: "#333333 !important" },
      },
    },
  },
});

/** Nível de 1 a 6, sempre acompanhado do rótulo: a tela não mostra número nem porcentagem. */
export function LevelBar({ step, label }: { step: number; label: string }) {
  return (
    <Track role="img" aria-label={label}>
      {Array.from({ length: LEVEL_STEPS }, (_, index) => (
        <Segment key={index} filled={index < step} />
      ))}
    </Track>
  );
}
