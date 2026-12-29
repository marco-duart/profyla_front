/** Os quatro fatores, na ordem em que aparecem em todas as telas. */
export const DISC_FACTORS = ["D", "I", "S", "C"] as const;

export type DiscFactor = (typeof DISC_FACTORS)[number];

export const DISC_FACTOR_NAMES: Record<DiscFactor, string> = {
  D: "Dominância",
  I: "Influência",
  S: "Estabilidade",
  C: "Conformidade",
};
