// The number boxes of a program exercise: reps, RIR, and either a weight or a share of
// the athlete's 1RM. Used when editing one and when adding one.

import { useState } from "react";
import { formatWeight, numberOrNull } from "./formHelpers.js";

const asText = (value) => String(value ?? "");

/** @param {Partial<import("./types.js").ProgramSubset>} [initial] */
export function useTargetFields(initial = {}) {
  const [reps, setReps] = useState(asText(initial.reps));
  const [rir, setRir] = useState(asText(initial.rir));
  const [weight, setWeight] = useState(asText(initial.weight));
  const [percent, setPercent] = useState(asText(initial.percent_1rm));

  return {
    /** For SubsetFields. Typing in Weight or % 1RM empties the other. */
    numbers: [
      { label: "Reps", step: "1", value: reps, onChange: setReps },
      { label: "RIR", step: "1", value: rir, onChange: setRir },
      {
        label: "Weight",
        step: "any",
        value: weight,
        onChange: (value) => {
          setWeight(value);
          if (value !== "") setPercent("");
        },
      },
      {
        label: "% 1RM",
        step: "any",
        value: percent,
        onChange: (value) => {
          setPercent(value);
          if (value !== "") setWeight("");
        },
      },
    ],
    /** For the request body. */
    values: () => ({
      reps: numberOrNull(reps),
      rir: numberOrNull(rir),
      weight: numberOrNull(weight),
      percent_1rm: numberOrNull(percent),
    }),
    reset: () => {
      setReps("");
      setRir("");
      setWeight("");
      setPercent("");
    },
  };
}

/** A plan's numbers for display. @param {import("./types.js").ProgramSubset} subset */
export function targetValues({ reps, rir, weight, percent_1rm }) {
  return [
    { label: "Reps", value: reps ?? "–" },
    { label: "RIR", value: rir ?? "–" },
    { label: "Load", value: percent_1rm === null ? formatWeight(weight) : `${percent_1rm}%` },
  ];
}
