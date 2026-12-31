// The boxes for adding or editing one exercise of a set: which ones there are, and turning
// what was typed into numbers. SubsetForm.jsx draws them.

import { parseEntry } from "./formHelpers.js";

/**
 * @typedef {object} NumberField
 * @property {string} name  The backend's name for it.
 * @property {string} label
 * @property {boolean} whole
 * @property {string} [clears]  Another field that is emptied when this one is typed in.
 */

/** What was performed. @type {NumberField[]} */
export const PERFORMED_FIELDS = [
  { name: "reps", label: "Reps", whole: true },
  { name: "rir", label: "RIR", whole: true },
  { name: "weight", label: "Weight", whole: false },
];

/** What is planned: either a weight or a share of the 1RM. @type {NumberField[]} */
export const TARGET_FIELDS = [
  { name: "reps", label: "Reps", whole: true },
  { name: "rir", label: "RIR", whole: true },
  { name: "weight", label: "Weight", whole: false, clears: "percent_1rm" },
  { name: "percent_1rm", label: "% 1RM", whole: false, clears: "weight" },
];

const MAX_PERCENT = 200;

/**
 * @param {NumberField[]} fields
 * @param {Record<string, string>} typed  By field name, with the exercise's id under "exercise".
 * @returns {{ values: Record<string, number | null>, error?: undefined } | { error: string, values?: undefined }}
 */
export function readSubset(fields, typed) {
  if (typed.exercise === "") return { error: "Choose an exercise first." };
  const values = { exercise_id: Number(typed.exercise) };
  for (const { name, label, whole } of fields) {
    const value = parseEntry(typed[name], whole);
    if (value === undefined) {
      return { error: `${label} must be ${whole ? "a whole number" : "a number"}, 0 or more.` };
    }
    if (name === "percent_1rm" && value !== null && (value === 0 || value > MAX_PERCENT)) {
      return { error: `% 1RM must be more than 0 and at most ${MAX_PERCENT}.` };
    }
    values[name] = value;
  }
  return { values };
}
