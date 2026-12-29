// One exercise inside a set, shown as a cell of the set's column on the lift detail page.
// "Edit" turns the cell into inputs in place; Save or Cancel turns them back.

import { useState } from "react";
import { updateLiftSubset, deleteLiftSubset } from "../api.js";
import SubsetFields from "./SubsetFields.jsx";
import SubsetValues from "./SubsetValues.jsx";
import { formatWeight, numberOrNull } from "../formHelpers.js";
import { showCell } from "../showCell.js";

/**
 * exercises, muscleGroups, onChanged and onError are only needed when it is editable.
 * @param {object} props
 * @param {import("../types.js").LiftSubset} props.subset
 * @param {boolean} [props.readOnly]  The historical comparison: values only, no Edit or Delete.
 * @param {import("../types.js").Exercise[]} [props.exercises]
 * @param {import("../types.js").MuscleGroup[]} [props.muscleGroups]
 * @param {import("../types.js").OnChanged} [props.onChanged]  Reloads the lift.
 * @param {import("../types.js").OnError} [props.onError]
 */
function LiftSubsetCell({
  subset,
  readOnly = false,
  exercises,
  muscleGroups,
  onChanged,
  onError,
}) {
  const [isEditing, setIsEditing] = useState(false);

  // The edit fields start with the current values. "" stands in for null.
  const [selectedExerciseId, setSelectedExerciseId] = useState(String(subset.exercise.id));
  const [reps, setReps] = useState(subset.reps ?? "");
  const [rir, setRir] = useState(subset.rir ?? "");
  const [weight, setWeight] = useState(subset.weight ?? "");

  async function handleSave() {
    try {
      await updateLiftSubset(subset.id, {
        exercise_id: Number(selectedExerciseId),
        reps: numberOrNull(String(reps)),
        rir: numberOrNull(String(rir)),
        weight: numberOrNull(String(weight)),
      });
      setIsEditing(false);
      onChanged();
    } catch (err) {
      onError(err.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete ${subset.exercise.name} from this set?`)) {
      return;
    }
    try {
      await deleteLiftSubset(subset.id);
      onChanged();
    } catch (err) {
      onError(err.message);
    }
  }

  if (readOnly || !isEditing) {
    return (
      <li className="subset">
        <span className="subset-exercise">{subset.exercise.name}</span>
        <SubsetValues
          values={[
            { label: "Reps", value: subset.reps ?? "–" },
            { label: "RIR", value: subset.rir ?? "–" },
            { label: "Weight", value: formatWeight(subset.weight) },
          ]}
        />
        {!readOnly && (
          <div className="subset-actions">
            <button type="button" onClick={() => setIsEditing(true)}>Edit</button>
            <button type="button" className="danger" onClick={handleDelete}>Delete</button>
          </div>
        )}
      </li>
    );
  }

  return (
    <li className="subset subset--form" ref={showCell}>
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
        <button type="button" className="primary" onClick={handleSave}>Save</button>
        <button type="button" onClick={() => setIsEditing(false)}>Cancel</button>
      </div>
    </li>
  );
}

export default LiftSubsetCell;
