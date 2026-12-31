// How a planned exercise's numbers are shown.

import { formatWeight } from "./formHelpers.js";

/** @param {import("./types.js").ProgramSubset} subset */
export function targetValues({ reps, rir, weight, percent_1rm }) {
  return [
    { label: "Reps", value: reps ?? "–" },
    { label: "RIR", value: rir ?? "–" },
    percent_1rm === null
      ? { label: "Weight", value: formatWeight(weight) }
      : { label: "% 1RM", value: `${percent_1rm}%` },
  ];
}
