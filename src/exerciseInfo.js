// Helpers for the two ratings an exercise can have: Difficulty (1 to 5, how taxing it
// is to train hard) and Complexity (Low, Moderate or High, how much technique it needs).
// Either can be missing, so everything here copes with null.

/** The top of the Difficulty scale. */
export const MAX_DIFFICULTY = 5;

/**
 * An exercise's ratings in words: "Difficulty 2 of 5 · Low complexity".
 * A rating that is missing is left out, so with neither it is "".
 * @param {import("./types.js").Exercise} exercise
 * @returns {string}
 */
export function describeRatings(exercise) {
  const parts = [];
  if (exercise.difficulty !== null && exercise.difficulty !== undefined) {
    parts.push(`Difficulty ${exercise.difficulty} of ${MAX_DIFFICULTY}`);
  }
  if (exercise.complexity) {
    parts.push(`${exercise.complexity} complexity`);
  }
  return parts.join(" · ");
}
