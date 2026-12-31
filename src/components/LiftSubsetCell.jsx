// One exercise inside a set, shown as a cell of the set's column on the lift page. The
// boxes for what was performed are always open; "Change exercise" swaps which exercise it is.
// In the comparison column (read-only) it is just the numbers.

import { useState } from "react";
import { updateLiftSubset, deleteLiftSubset } from "../api.js";
import ExerciseSelect from "./ExerciseSelect.jsx";
import SubsetEntry from "./SubsetEntry.jsx";
import SubsetValues from "./SubsetValues.jsx";
import { useUnit } from "../coach.js";
import { formatWeight } from "../formHelpers.js";
import { offerUndo } from "../undo.js";
import { confirmLosingTyped } from "../unsaved.js";
import { useAction } from "../useAction.js";
import { withUnit } from "../units.js";

/**
 * Everything but subset is only needed when it is editable.
 * @param {object} props
 * @param {import("../types.js").LiftSubset} props.subset
 * @param {number} [props.setPosition]
 * @param {boolean} [props.readOnly]  The historical comparison: values only.
 * @param {import("../useResults.js").Results} [props.results]
 * @param {import("../types.js").Exercise[]} [props.exercises]
 * @param {import("../types.js").MuscleGroup[]} [props.muscleGroups]
 * @param {import("../types.js").OnChanged} [props.onChanged]  Reloads the lift.
 * @param {import("../types.js").OnError} [props.onError]
 */
function LiftSubsetCell({
  subset,
  setPosition,
  readOnly = false,
  results,
  exercises,
  muscleGroups,
  onChanged,
  onError,
}) {
  const unit = useUnit();
  const [isChanging, setIsChanging] = useState(false);

  const { busy, run } = useAction(onError);
  const changeId = `change-exercise-${subset.id}`;

  function handleExercise(exerciseId) {
    if (exerciseId === "") return;
    run(async () => {
      await updateLiftSubset(subset.id, { exercise_id: Number(exerciseId) });
      setIsChanging(false);
      await onChanged();
      // The picker's button is gone, and a new exercise can move the set to another block,
      // so the focus goes to "Change exercise" wherever it now is.
      requestAnimationFrame(() => {
        if (document.activeElement === document.body) document.getElementById(changeId)?.focus();
      });
    });
  }

  function handleDelete() {
    if (results.hasTyped([subset]) && !confirmLosingTyped()) return;
    run(async () => {
      const { undo_id } = await deleteLiftSubset(subset.id);
      offerUndo(undo_id, `${subset.exercise.name} from set ${setPosition}`);
      await onChanged();
    });
  }

  if (readOnly) {
    return (
      <li className="subset">
        <span className="subset-exercise">{subset.exercise.name}</span>
        <SubsetValues
          values={[
            { label: "Reps", value: subset.reps ?? "–" },
            { label: "RIR", value: subset.rir ?? "–" },
            { label: withUnit("Weight", unit), value: formatWeight(subset.weight) },
          ]}
        />
      </li>
    );
  }

  return (
    <li className="subset subset--entry">
      {isChanging ? (
        <div className="subset-exercise">
          <ExerciseSelect
            exercises={exercises}
            muscleGroups={muscleGroups}
            value={String(subset.exercise.id)}
            onChange={handleExercise}
          />
        </div>
      ) : (
        <span className="subset-exercise">{subset.exercise.name}</span>
      )}
      <SubsetEntry subset={subset} setPosition={setPosition} results={results} />
      <div className="subset-actions">
        <button type="button" id={changeId} onClick={() => setIsChanging(!isChanging)}>
          {isChanging ? "Cancel" : "Change exercise"}
        </button>
        <button type="button" className="danger" disabled={busy} onClick={handleDelete}>Delete</button>
      </div>
    </li>
  );
}

export default LiftSubsetCell;
