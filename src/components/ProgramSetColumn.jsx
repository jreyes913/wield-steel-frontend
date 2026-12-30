// One set of a program day, as a column of its block: its checkbox and number, then its
// exercises stacked in the order they are performed (more than one in a superset). When
// the toolbar's "Add exercise" is used on this set, an input cell appears at the bottom.

import { useState } from "react";
import { createProgramSubset } from "../api.js";
import ProgramSubsetCell from "./ProgramSubsetCell.jsx";
import SetLead from "./SetLead.jsx";
import SubsetFields from "./SubsetFields.jsx";
import { nextPosition } from "../formHelpers.js";
import { useTargetFields } from "../programFields.js";
import { showCell } from "../showCell.js";

/**
 * @param {object} props
 * @param {import("../types.js").ProgramSet} props.set
 * @param {boolean} [props.isSelected]  Whether the set is ticked.
 * @param {() => void} [props.onToggleSelected]
 * @param {boolean} [props.isAddingExercise]  Show the "add exercise" cell at the end of the set.
 * @param {() => void} [props.onDoneAddingExercise]  Called when that exercise is added or cancelled.
 * @param {import("../types.js").Exercise[]} [props.exercises]
 * @param {import("../types.js").MuscleGroup[]} [props.muscleGroups]
 * @param {import("../types.js").OnChanged} [props.onChanged]  Reloads the program.
 * @param {import("../types.js").OnError} [props.onError]
 */
function ProgramSetColumn({
  set,
  isSelected,
  onToggleSelected,
  isAddingExercise,
  onDoneAddingExercise,
  exercises,
  muscleGroups,
  onChanged,
  onError,
}) {
  const [selectedExerciseId, setSelectedExerciseId] = useState("");
  const fields = useTargetFields();

  async function handleAddExercise() {
    if (selectedExerciseId === "") {
      onError("Choose an exercise first.");
      return;
    }
    try {
      await createProgramSubset(set.id, {
        exercise_id: Number(selectedExerciseId),
        position: nextPosition(set.subsets),
        ...fields.values(),
      });
      setSelectedExerciseId("");
      fields.reset();
      onDoneAddingExercise();
      onChanged();
    } catch (err) {
      onError(err.message);
    }
  }

  function handleCancelAdd() {
    setSelectedExerciseId("");
    fields.reset();
    onDoneAddingExercise();
  }

  const showAddCell = isAddingExercise;

  return (
    <li className={isSelected ? "set set--selected" : "set"}>
      <SetLead
        set={set}
        isSelected={isSelected}
        onToggleSelected={onToggleSelected}
      />

      {set.subsets.length === 0 && !showAddCell ? (
        <p className="set-empty">No exercises</p>
      ) : (
        <ol className="subset-list">
          {set.subsets.map((subset) => (
            <ProgramSubsetCell
              key={subset.id}
              subset={subset}
              exercises={exercises}
              muscleGroups={muscleGroups}
              onChanged={onChanged}
              onError={onError}
            />
          ))}

          {showAddCell && (
            <li className="subset subset--form" ref={showCell}>
              <SubsetFields
                exercises={exercises}
                muscleGroups={muscleGroups}
                exerciseId={selectedExerciseId}
                onExerciseChange={setSelectedExerciseId}
                numbers={fields.numbers}
              />
              <div className="subset-actions">
                <button type="button" className="primary" onClick={handleAddExercise}>Add</button>
                <button type="button" onClick={handleCancelAdd}>Cancel</button>
              </div>
            </li>
          )}
        </ol>
      )}
    </li>
  );
}

export default ProgramSetColumn;
