// One exercise inside a program set, shown as a cell of the set's column on the program detail page.
// "Edit" turns the cell into inputs in place; Save or Cancel turns them back.

import { useState } from "react";
import { updateProgramSubset, deleteProgramSubset } from "../api.js";
import SubsetForm from "./SubsetForm.jsx";
import SubsetValues from "./SubsetValues.jsx";
import { targetValues } from "../programFields.js";
import { showCell } from "../showCell.js";
import { TARGET_FIELDS } from "../subsetFields.js";
import { useUnit } from "../coach.js";
import { offerUndo } from "../undo.js";
import { useAction } from "../useAction.js";

/**
 * @param {object} props
 * @param {import("../types.js").ProgramSubset} props.subset
 * @param {number} props.setPosition
 * @param {import("../types.js").Exercise[]} [props.exercises]
 * @param {import("../types.js").MuscleGroup[]} [props.muscleGroups]
 * @param {import("../types.js").OnChanged} [props.onChanged]  Reloads the program.
 * @param {import("../types.js").OnError} [props.onError]
 */
function ProgramSubsetCell({
  subset,
  setPosition,
  exercises,
  muscleGroups,
  onChanged,
  onError,
}) {
  const unit = useUnit();
  const [isEditing, setIsEditing] = useState(false);
  const { busy, run } = useAction(onError);

  async function handleSave(values) {
    await updateProgramSubset(subset.id, values);
    setIsEditing(false);
    await onChanged();
  }

  function handleDelete() {
    run(async () => {
      const { undo_id } = await deleteProgramSubset(subset.id);
      offerUndo(undo_id, `${subset.exercise.name} from set ${setPosition}`);
      await onChanged();
    });
  }

  if (!isEditing) {
    return (
      <li className="subset">
        <span className="subset-exercise">{subset.exercise.name}</span>
        <SubsetValues values={targetValues(subset, unit)} />
        <div className="subset-actions">
          <button type="button" onClick={() => setIsEditing(true)}>Edit</button>
          <button type="button" className="danger" disabled={busy} onClick={handleDelete}>Delete</button>
        </div>
      </li>
    );
  }

  return (
    <li className="subset subset--form" ref={showCell}>
      <SubsetForm
        exercises={exercises}
        muscleGroups={muscleGroups}
        fields={TARGET_FIELDS}
        subset={subset}
        submitLabel="Save"
        onSubmit={handleSave}
        onCancel={() => setIsEditing(false)}
      />
    </li>
  );
}

export default ProgramSubsetCell;
