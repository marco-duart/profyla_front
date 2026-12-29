import { globalCss, styled } from "../../theme/stitches";
import { Page } from "../StaffKit/styles";

export const printPageStyles = globalCss({ "@page": { margin: "16mm" } });

// A regra global evita quebrar `section` na impressão; o relatório inteiro não cabe em uma folha.
export const ReportPage = styled(Page, {
  "@media print": { display: "block", breakInside: "auto", "& > * + *": { marginTop: "$4" } },
});

export const Layout = styled("div", {
  display: "grid",
  gap: "$5",
  alignItems: "start",
  "@lg": { gridTemplateColumns: "240px minmax(0, 1fr)" },
  "@media print": { display: "block" },
});

export const Index = styled("nav", {
  "& ol": { display: "flex", flexWrap: "wrap", gap: "$2", listStyle: "none" },
  "& a": {
    display: "block",
    padding: "$1 $3",
    border: "1px solid $border",
    borderRadius: "$sm",
    color: "$textMuted",
    fontSize: "$sm",
    textDecoration: "none",
  },
  "& a:hover": { color: "$text", borderColor: "$brand" },
  "@lg": {
    position: "sticky",
    top: "$4",
    maxHeight: "calc(100dvh - 2rem)",
    overflowY: "auto",
    "& ol": { display: "grid", gap: "$1" },
    "& a": { border: "none" },
  },
});

export const Document = styled("div", {
  display: "grid",
  gap: "$5",
  minWidth: 0,
  lineHeight: 1.65,
  "@media print": { display: "block" },
});

export const Block = styled("section", {
  display: "grid",
  gap: "$3",
  padding: "$5",
  border: "1px solid $border",
  borderRadius: "$md",
  backgroundColor: "$surface",
  scrollMarginTop: "$8",
  overflowWrap: "break-word",
  "& p": { whiteSpace: "pre-line", maxWidth: "75ch" },
  "& ul": { display: "grid", gap: "$2", paddingLeft: "$5" },
  // Seções longas podem continuar na página seguinte; o título não fica sozinho no fim da folha.
  "@media print": {
    display: "block",
    breakInside: "auto",
    border: "none",
    padding: "0",
    marginBottom: "$6",
    "& > * + *": { marginTop: "$3" },
    "& h2, & h3": { breakAfter: "avoid" },
  },
});

export const Cards = styled("div", {
  display: "grid",
  gap: "$3",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  "@media print": { display: "block" },
});

export const Card = styled("div", {
  display: "grid",
  alignContent: "start",
  gap: "$2",
  padding: "$4",
  border: "1px solid $border",
  borderRadius: "$sm",
  backgroundColor: "$canvasAlt",
  "@media print": { breakInside: "avoid", marginBottom: "$3" },
});

export const Notice = styled("div", {
  padding: "$3 $4",
  border: "1px solid $warning",
  borderRadius: "$sm",
  backgroundColor: "$warningSubtle",
  fontSize: "$sm",
});
