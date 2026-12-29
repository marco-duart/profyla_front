import { styled } from "../../theme/stitches";

// No celular o menu inferior ocupa 72px: a barra de ações fica acima dele.
const MOBILE_NAV_OFFSET = "calc(72px + env(safe-area-inset-bottom, 0px))";

export const Flow = styled("section", {
  display: "grid",
  gap: "$5",
  width: "100%",
  maxWidth: "960px",
  marginInline: "auto",
  "& h2:focus": { outline: "none" },
});

export const Explanation = styled("ul", {
  display: "grid",
  gap: "$3",
  paddingLeft: "$5",
});

export const Fieldset = styled("fieldset", {
  border: "none",
  display: "grid",
  gap: "$3",
  minWidth: 0,
  "& legend": { marginBottom: "$3", fontWeight: "$semibold" },
});

export const TraitGrid = styled("div", {
  display: "grid",
  gap: "$2",
  // O `min` mantém duas colunas no celular sem partir palavras longas em telas largas.
  gridTemplateColumns: "repeat(auto-fill, minmax(min(170px, 45%), 1fr))",
});

export const ChoiceCard = styled("label", {
  display: "flex",
  alignItems: "center",
  gap: "$3",
  minHeight: "48px",
  padding: "$2 $3",
  border: "1px solid $border",
  borderRadius: "$md",
  backgroundColor: "$surface",
  fontSize: "$sm",
  overflowWrap: "anywhere",
  cursor: "pointer",
  "&:hover": { borderColor: "$borderStrong" },
  "&:focus-within": { outline: "2px solid $brand", outlineOffset: "2px" },
  "& input": { width: "18px", height: "18px", flexShrink: 0, accentColor: "$colors$brand" },
  variants: {
    checked: { true: { borderColor: "$brand", backgroundColor: "$brandSoft", "&:hover": { borderColor: "$brand" } } },
  },
});

export const ActionBar = styled("div", {
  position: "sticky",
  bottom: MOBILE_NAV_OFFSET,
  zIndex: 10,
  display: "grid",
  gap: "$2",
  padding: "$3",
  border: "1px solid $border",
  borderRadius: "$md",
  backgroundColor: "$canvasAlt",
  "@md": { bottom: "$3" },
});

export const ActionRow = styled("div", {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "$2",
});

/** No celular o contador ocupa a primeira linha, para os dois botões ficarem lado a lado. */
export const Counter = styled("p", {
  order: -1,
  flexBasis: "100%",
  textAlign: "center",
  color: "$textMuted",
  fontSize: "$sm",
  "@sm": { order: 0, flexBasis: "auto" },
});

export const ErrorText = styled("p", {
  color: "$error",
  fontSize: "$sm",
  fontWeight: "$semibold",
});
