// How a planned exercise's numbers are shown.

import { formatWeight } from "./formHelpers.js";
import { withUnit } from "./units.js";

/**
 * @param {import("./types.js").ProgramSubset} subset
 * @param {string | null} [unit]  The coach's, if they have chosen one.
 */
export function targetValues({ reps, rir, weight, percent_1rm }, unit = null) {
  return [
    { label: "Reps", value: reps ?? "–" },
    { label: "RIR", value: rir ?? "–" },
    percent_1rm === null
      ? { label: withUnit("Weight", unit), value: formatWeight(weight) }
      : { label: "% 1RM", value: `${percent_1rm}%` },
  ];
}
