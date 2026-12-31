// One set of a lift, as a column of its block: its checkbox and number, then its
// exercises stacked in the order they are performed (more than one in a superset). When
// the toolbar's "Add exercise" is used on this set, an input cell appears at the bottom.
// "Save" in the head stores what was performed in this set.

import { createLiftSubset } from "../api.js";
import LiftSubsetCell from "./LiftSubsetCell.jsx";
import SetLead from "./SetLead.jsx";
import SubsetForm from "./SubsetForm.jsx";
import { nextPosition } from "../formHelpers.js";
import { showCell } from "../showCell.js";
import { PERFORMED_FIELDS } from "../subsetFields.js";
import { UnsavedScope } from "../unsaved.js";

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
  async function handleAddExercise(values) {
    await createLiftSubset(set.id, { position: nextPosition(set.subsets), ...values });
    onDoneAddingExercise();
    await onChanged();
  }

  const showAddCell = !readOnly && isAddingExercise;
  const hasUnsaved = !readOnly && set.subsets.some((s) => results.entries.get(s.id).isUnsaved);

  return (
    <UnsavedScope name={`set-${set.id}`}>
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
              <SubsetForm
                exercises={exercises}
                muscleGroups={muscleGroups}
                fields={PERFORMED_FIELDS}
                submitLabel="Add exercise"
                onSubmit={handleAddExercise}
                onCancel={onDoneAddingExercise}
              />
            </li>
          )}
        </ol>
      )}
    </li>
    </UnsavedScope>
  );
}

export default LiftSetColumn;
