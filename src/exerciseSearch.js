// The exercise picker's search: which exercises match what was typed.

/** @typedef {import("./types.js").Exercise} Exercise */
/** @typedef {import("./types.js").MuscleGroup} MuscleGroup */

/**
 * The matching exercises under their muscle groups. Case is ignored, the words may come in
 * any order, and each word has to be in the exercise's name or its muscle group's.
 * Groups with no match are left out; an empty search gives everything.
 * @param {Exercise[]} exercises
 * @param {MuscleGroup[]} muscleGroups
 * @param {string} query
 * @returns {{ id: number, name: string, exercises: Exercise[] }[]}
 */
export function searchExercises(exercises, muscleGroups, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return muscleGroups
    .map((group) => ({
      id: group.id,
      name: group.name,
      exercises: exercises.filter((exercise) => {
        if (exercise.muscle_group_id !== group.id) return false;
        const text = `${exercise.name} ${group.name}`.toLowerCase();
        return words.every((word) => text.includes(word));
      }),
    }))
    .filter((group) => group.exercises.length > 0);
}
