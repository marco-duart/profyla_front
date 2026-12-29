import { styled } from "../../theme/stitches";

/** Selo de destaque (origem da novidade, função "Exclusivo"). */
export const SealTag = styled("span", {
  width: "fit-content",
  fontFamily: "$mono",
  fontSize: "$xs",
  fontWeight: "$medium",
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  padding: "$1 $3",
  borderRadius: "$sm",
  border: "1px solid $brand",
  backgroundColor: "$brandSoft",
  color: "$tint",
});
