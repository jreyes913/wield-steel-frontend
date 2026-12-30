// One set of a lift, as a column of its block: its checkbox and number, then its
// exercises stacked in the order they are performed (more than one in a superset). When
// the toolbar's "Add exercise" is used on this set, an input cell appears at the bottom.
// "Save" in the head stores what was performed in this set.

import { useState } from "react";
import { createLiftSubset } from "../api.js";
import LiftSubsetCell from "./LiftSubsetCell.jsx";
import SetLead from "./SetLead.jsx";
import SubsetFields from "./SubsetFields.jsx";
import { numberOrNull, nextPosition } from "../formHelpers.js";
import { showCell } from "../showCell.js";

/**
 * exercises, muscleGroups, onChanged and onError are only needed when it is editable.
 * @param {object} props
 * @param {import("../types.js").LiftSet} props.set
 * @param {boolean} [props.readOnly]  The historical comparison: no checkboxes, buttons or inputs.
 * @param {import("../useResults.js").Results} [props.results]
 * @param {boolean} [props.isSelected]  Whether the set is ticked.
 * @param {() => void} [props.onToggleSelected]
 * @param {boolean} [props.isAddingExercise]  Show the "add exercise" cell at the end of the set.
 * @param {() => void} [props.onDoneAddingExercise]  Called when that exercise is added or cancelled.
 * @param {import("../types.js").Exercise[]} [props.exercises]
 * @param {import("../types.js").MuscleGroup[]} [props.muscleGroups]
 * @param {import("../types.js").OnChanged} [props.onChanged]  Reloads the lift.
 * @param {import("../types.js").OnError} [props.onError]
 */
function LiftSetColumn({
  set,
  readOnly = false,
  results,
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
  const [reps, setReps] = useState("");
  const [rir, setRir] = useState("");
  const [weight, setWeight] = useState("");

  function resetNewExercise() {
    setSelectedExerciseId("");
    setReps("");
    setRir("");
    setWeight("");
  }

  async function handleAddExercise() {
    if (selectedExerciseId === "") {
      onError("Choose an exercise first.");
      return;
    }
    try {
      await createLiftSubset(set.id, {
        exercise_id: Number(selectedExerciseId),
        position: nextPosition(set.subsets),
        reps: numberOrNull(reps),
        rir: numberOrNull(rir),
        weight: numberOrNull(weight),
      });
      resetNewExercise();
      onDoneAddingExercise();
      onChanged();
    } catch (err) {
      onError(err.message);
    }
  }

  function handleCancelAdd() {
    resetNewExercise();
    onDoneAddingExercise();
  }

  const showAddCell = !readOnly && isAddingExercise;
  const hasUnsaved = !readOnly && set.subsets.some((s) => results.entries.get(s.id).isUnsaved);

  return (
    <li className={isSelected ? "set set--selected" : "set"}>
      <SetLead
        set={set}
        readOnly={readOnly}
        isSelected={isSelected}
        onToggleSelected={onToggleSelected}
      >
        {hasUnsaved && (
          <button
            type="button"
            className="set-save"
            aria-label={`Save set ${set.position}`}
            disabled={results.saving}
            onClick={() => results.save(set.subsets)}
          >
            Save
          </button>
        )}
      </SetLead>

      {set.subsets.length === 0 && !showAddCell ? (
        <p className="set-empty">No exercises</p>
      ) : (
        <ol className="subset-list">
          {set.subsets.map((subset) => (
            <LiftSubsetCell
              key={subset.id}
              subset={subset}
              setPosition={set.position}
              readOnly={readOnly}
              results={results}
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
                numbers={[
                  { label: "Reps", step: "1", value: reps, onChange: setReps },
                  { label: "RIR", step: "1", value: rir, onChange: setRir },
                  { label: "Weight", step: "any", value: weight, onChange: setWeight },
                ]}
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

export default LiftSetColumn;
