// One exercise inside a program set, shown as a cell of the set's column on the program detail page.
// "Edit" turns the cell into inputs in place; Save or Cancel turns them back.

import { useState } from "react";
import { updateProgramSubset, deleteProgramSubset } from "../api.js";
import SubsetFields from "./SubsetFields.jsx";
import SubsetValues from "./SubsetValues.jsx";
import { targetValues, useTargetFields } from "../programFields.js";
import { showCell } from "../showCell.js";

/**
 * @param {object} props
 * @param {import("../types.js").ProgramSubset} props.subset
 * @param {import("../types.js").Exercise[]} [props.exercises]
 * @param {import("../types.js").MuscleGroup[]} [props.muscleGroups]
 * @param {import("../types.js").OnChanged} [props.onChanged]  Reloads the program.
 * @param {import("../types.js").OnError} [props.onError]
 */
function ProgramSubsetCell({
  subset,
  exercises,
  muscleGroups,
  onChanged,
  onError,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedExerciseId, setSelectedExerciseId] = useState(String(subset.exercise.id));
  const fields = useTargetFields(subset);

  async function handleSave() {
    try {
      await updateProgramSubset(subset.id, {
        exercise_id: Number(selectedExerciseId),
        ...fields.values(),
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
      await deleteProgramSubset(subset.id);
      onChanged();
    } catch (err) {
      onError(err.message);
    }
  }

  if (!isEditing) {
    return (
      <li className="subset">
        <span className="subset-exercise">{subset.exercise.name}</span>
        <SubsetValues values={targetValues(subset)} />
        <div className="subset-actions">
          <button type="button" onClick={() => setIsEditing(true)}>Edit</button>
          <button type="button" className="danger" onClick={handleDelete}>Delete</button>
        </div>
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
        numbers={fields.numbers}
      />
      <div className="subset-actions">
        <button type="button" className="primary" onClick={handleSave}>Save</button>
        <button type="button" onClick={() => setIsEditing(false)}>Cancel</button>
      </div>
    </li>
  );
}

export default ProgramSubsetCell;
