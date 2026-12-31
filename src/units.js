// The coach's unit is only a label: "kg" goes with cm, "lb" with inches. Nothing is ever
// converted. Until a coach chooses one (null), numbers are shown without a unit.

import { formatWeight } from "./formHelpers.js";

/** @typedef {import("./types.js").WeightUnit} WeightUnit */

/** @param {WeightUnit} unit @returns {"cm" | "in" | null} What heights are in. */
export const heightUnit = (unit) => (unit === "kg" ? "cm" : unit === "lb" ? "in" : null);

/** "Weight (kg)", or just "Weight". @param {string} label @param {string | null} unit */
export const withUnit = (label, unit) => (unit ? `${label} (${unit})` : label);

/**
 * A weight or height for reading: "80.5 kg", "80.5" before a unit is chosen, "–" for none.
 * @param {number | null | undefined} value
 * @param {string | null} unit
 */
export function amount(value, unit) {
  const number = formatWeight(value);
  return unit && value !== null && value !== undefined ? `${number} ${unit}` : number;
}
