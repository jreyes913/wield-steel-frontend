// The rules for logging a session: what each box starts with, and what counts as unsaved.
//
// A set nobody has filled in yet starts with its plan (target reps and RIR, and the target
// weight or, if there is none, the weight used last time). Those are suggestions: they look
// unsaved until Save set or Save all stores them. A set with anything saved shows exactly
// what is saved.

import { parseEntry } from "./formHelpers.js";
import { amount } from "./units.js";
import { PERFORMED_FIELDS } from "./subsetFields.js";

/** @typedef {import("./types.js").Lift} Lift */
/** @typedef {import("./types.js").LiftSubset} LiftSubset */
/** @typedef {"reps" | "rir" | "weight"} Field */
/** @typedef {Record<number, Partial<Record<Field, string>>>} Edits  What was typed, by subset id. */
/** @typedef {{ reps: number | null, rir: number | null, weight: number | null }} Result */

export const FIELDS = /** @type {{ name: Field, label: string, whole: boolean }[]} */ (PERFORMED_FIELDS);

const text = (value) => (value === null || value === undefined ? "" : String(value));

/**
 * The athlete's last result for each subset of the lift: the first Squat set here matches
 * their first Squat set last time, and so on (extra sets match the last one).
 * @param {Lift} lift
 * @returns {Map<number, Result>}
 */
export function lastResults(lift) {
  const previous = new Map(lift.previous.map((p) => [p.exercise_id, p.sets]));
  const seen = new Map();
  const results = new Map();
  for (const set of lift.sets) {
    for (const subset of set.subsets) {
      const n = seen.get(subset.exercise.id) ?? 0;
      seen.set(subset.exercise.id, n + 1);
      const sets = previous.get(subset.exercise.id);
      if (sets?.length) {
        results.set(subset.id, sets[Math.min(n, sets.length - 1)]);
      }
    }
  }
  return results;
}

/** @param {LiftSubset} subset */
const hasPlan = (subset) =>
  subset.target_reps !== null || subset.target_rir !== null || subset.target_weight !== null;

/**
 * @param {LiftSubset} subset
 * @param {Result | undefined} last
 * @param {Edits} edits
 */
export function entryFor(subset, last, edits) {
  const untouched = subset.reps === null && subset.rir === null && subset.weight === null;
  const suggestion = untouched
    ? {
        reps: subset.target_reps,
        rir: subset.target_rir,
        weight: subset.target_weight ?? last?.weight ?? null,
      }
    : { reps: null, rir: null, weight: null };
  const typed = edits[subset.id] ?? {};

  const values = /** @type {Record<Field, string>} */ ({});
  const unsaved = /** @type {Record<Field, boolean>} */ ({});
  for (const { name } of FIELDS) {
    values[name] = typed[name] ?? text(subset[name] ?? suggestion[name]);
    unsaved[name] = values[name] !== text(subset[name]);
  }
  const isUnsaved = FIELDS.some(({ name }) => unsaved[name]);
  return {
    values,
    unsaved,
    isUnsaved,
    // Leaving should warn when something typed, or a planned set, hasn't been stored. A lone
    // "last weight used" suggestion on an unplanned set isn't an entry anyone made.
    needsSaving: isUnsaved && (hasPlan(subset) || edits[subset.id] !== undefined),
  };
}

/**
 * The boxes of one subset as numbers, or an error message.
 * @param {Record<Field, string>} values
 * @returns {{ result: Result, error?: undefined } | { error: string, result?: undefined }}
 */
export function parseValues(values) {
  const result = /** @type {Result} */ ({});
  for (const { name, label, whole } of FIELDS) {
    const value = parseEntry(values[name], whole);
    if (value === undefined) {
      return { error: `${label} must be ${whole ? "a whole number" : "a number"}, 0 or more` };
    }
    result[name] = value;
  }
  return { result };
}

/**
 * "5 × 225 lb, RIR 2" for a target or a past result; "" when there is nothing.
 * @param {{ reps: number | null, rir: number | null, weight: number | null }} values
 * @param {string | null} [unit]  The coach's, if they have chosen one.
 */
export function describeSet({ reps, rir, weight }, unit = null) {
  if (reps === null && rir === null && weight === null) return "";
  let out = `${reps ?? "–"} × ${amount(weight, unit)}`;
  if (rir !== null) out += `, RIR ${rir}`;
  return out;
}

/**
 * How a planned set went.
 * @param {LiftSubset} subset  One with target_reps.
 * @returns {{ status: "met" | "missed" | "skipped", text: string }}
 */
export function outcome(subset) {
  if (subset.reps === null) return { status: "skipped", text: "Skipped" };
  const short = subset.target_reps - subset.reps;
  if (short > 0) return { status: "missed", text: `Missed ${short} rep${short === 1 ? "" : "s"}` };
  return { status: "met", text: "Done" };
}
