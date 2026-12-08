import { styled } from "../../theme/stitches";

export const Page = styled("main", {
  minHeight: "100dvh",
  display: "grid",
  placeItems: "center",
  padding: "$6",
});

export const Panel = styled("section", {
  width: "100%",
  maxWidth: "460px",
  backgroundColor: "$surface",
  border: "1px solid $border",
  borderRadius: "$lg",
  boxShadow: "$medium",
  padding: "$8",
  display: "grid",
  gap: "$4",
});

export const Logo = styled("img", {
  display: "block",
  width: "140px",
  height: "140px",
  margin: "0 auto",
});

export const Title = styled("h1", {
  fontFamily: "$display",
  fontSize: "$xl",
  lineHeight: 1.2,
  textAlign: "center",
});

export const Subtitle = styled("p", {
  fontSize: "$md",
  color: "$textMuted",
  textAlign: "center",
});

export const Body = styled("div", { display: "grid", gap: "$4" });

export const Form = styled("form", { display: "grid", gap: "$4" });

export const FieldGroup = styled("label", {
  display: "grid",
  gap: "$2",
  fontWeight: "$medium",
  fontSize: "$sm",
});

export const Hint = styled("span", {
  color: "$textMuted",
  fontSize: "$xs",
  fontWeight: "$regular",
});

const controlBase = {
  border: "1px solid $border",
  borderRadius: "$md",
  padding: "$4",
  backgroundColor: "$surface",
  color: "$text",
  outline: "none",
  transition: "border-color 140ms ease",
  "&:focus": { borderColor: "$brand" },
} as const;

export const Input = styled("input", controlBase);
export const Select = styled("select", controlBase);

export const ErrorMessage = styled("p", {
  color: "$error",
  fontSize: "$sm",
});

export const Note = styled("p", {
  color: "$textMuted",
  fontSize: "$sm",
  textAlign: "center",
});

export const Actions = styled("div", { display: "grid", gap: "$3" });

const buttonBase = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: "$pill",
  fontWeight: "$bold",
  padding: "$4 $6",
  fontSize: "$md",
  textDecoration: "none",
  cursor: "pointer",
  transition: "transform 140ms ease, background-color 140ms ease",
  "&:disabled": { opacity: 0.6, cursor: "not-allowed" },
} as const;

export const ActionButton = styled("button", {
  ...buttonBase,
  border: "1px solid transparent",
  variants: {
    variant: {
      primary: {
        backgroundColor: "$brand",
        color: "$text",
        "&:hover:not(:disabled)": { transform: "translateY(-1px)", backgroundColor: "$brandStrong" },
      },
      secondary: {
        backgroundColor: "transparent",
        color: "$text",
        borderColor: "$borderStrong",
        "&:hover:not(:disabled)": { backgroundColor: "$surfaceStrong" },
      },
      ghost: {
        backgroundColor: "transparent",
        color: "$textMuted",
        "&:hover:not(:disabled)": { color: "$text" },
      },
    },
  },
  defaultVariants: { variant: "primary" },
});

export const ActionLink = styled("a", {
  ...buttonBase,
  border: "1px solid transparent",
  backgroundColor: "$brand",
  color: "$text",
  "&:hover": { transform: "translateY(-1px)", backgroundColor: "$brandStrong" },
});

export const OptionGrid = styled("div", { display: "grid", gap: "$3" });

export const OptionButton = styled("button", {
  display: "grid",
  gap: "$1",
  textAlign: "left",
  padding: "$4",
  border: "1px solid $border",
  borderRadius: "$md",
  backgroundColor: "$surface",
  color: "$text",
  cursor: "pointer",
  "&:hover:not(:disabled)": { borderColor: "$brand", backgroundColor: "$surfaceStrong" },
  "&:disabled": { opacity: 0.6, cursor: "not-allowed" },
});

export const OptionLabel = styled("strong", { fontSize: "$md" });
export const OptionHint = styled("span", { fontSize: "$sm", color: "$textMuted" });
