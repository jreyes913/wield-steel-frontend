// The "New set" strip under a lift's blocks: one input cell that adds a new set
// with its first exercise.

import { useState } from "react";
import { createLiftSet } from "../api.js";
import SubsetFields from "./SubsetFields.jsx";
import { numberOrNull } from "../formHelpers.js";

/**
 * @param {object} props
 * @param {number} props.liftId  The lift the set is added to.
 * @param {number} props.position  Computed by the page, so the user never types it.
 * @param {import("../types.js").Exercise[]} props.exercises
 * @param {import("../types.js").MuscleGroup[]} props.muscleGroups
 * @param {import("../types.js").OnChanged} props.onChanged  Reloads the lift.
 * @param {import("../types.js").OnError} props.onError  Shows a message on the page.
 */
function NewLiftSet({ liftId, position, exercises, muscleGroups, onChanged, onError }) {
  const [selectedExerciseId, setSelectedExerciseId] = useState("");
  const [reps, setReps] = useState("");
  const [rir, setRir] = useState("");
  const [weight, setWeight] = useState("");

  async function handleAddSet() {
    if (selectedExerciseId === "") {
      onError("Choose an exercise first.");
      return;
    }
    try {
      await createLiftSet(liftId, {
        position: position,
        subsets: [
          {
            exercise_id: Number(selectedExerciseId),
            position: 1,
            reps: numberOrNull(reps),
            rir: numberOrNull(rir),
            weight: numberOrNull(weight),
          },
        ],
      });
      setSelectedExerciseId("");
      setReps("");
      setRir("");
      setWeight("");
      onChanged();
    } catch (err) {
      onError(err.message);
    }
  }

  return (
    <div className="set set--new">
      <div className="set-lead">
        <span className="set-number">New</span>
      </div>
      <div className="subset-list">
        <div className="subset subset--form">
          <SubsetFields
            exercises={exercises}
            muscleGroups={muscleGroups}
            exerciseId={selectedExerciseId}
            onExerciseChange={setSelectedExerciseId}
            numbers={[
              { label: "Reps", step: "1", value: reps, onChange: setReps },
              { label: "RIR", step: "1", value: rir, onChange: setRir },
              { label: "Weight", step: "any", value: weight, onChange: setWeight },
            ]}
          />
          <div className="subset-actions">
            <button type="button" className="primary" onClick={handleAddSet}>Add set</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NewLiftSet;
