// The exercise list and muscle groups, which the lift, program and athlete pages all need.
// They don't change while a page is open, so each page loads them once.

import { useEffect, useState } from "react";
import { getExercises, getMuscleGroups } from "./api.js";

/** @param {import("./types.js").OnError} onError  The same function every render, such as a state setter. */
export function useExercises(onError) {
  const [exercises, setExercises] = useState(/** @type {import("./types.js").Exercise[]} */ ([]));
  const [muscleGroups, setMuscleGroups] = useState(/** @type {import("./types.js").MuscleGroup[]} */ ([]));

  useEffect(() => {
    async function load() {
      try {
        const [loaded, groups] = await Promise.all([getExercises(), getMuscleGroups()]);
        setExercises(loaded);
        setMuscleGroups(groups);
      } catch (err) {
        onError(err.message);
      }
    }
    load();
  }, [onError]);

  return { exercises, muscleGroups };
}
