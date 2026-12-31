// One set of a program day, as a column of its block: its checkbox and number, then its
// exercises stacked in the order they are performed (more than one in a superset). When
// the toolbar's "Add exercise" is used on this set, an input cell appears at the bottom.

import { createProgramSubset } from "../api.js";
import ProgramSubsetCell from "./ProgramSubsetCell.jsx";
import SetLead from "./SetLead.jsx";
import SubsetForm from "./SubsetForm.jsx";
import { nextPosition } from "../formHelpers.js";
import { showCell } from "../showCell.js";
import { TARGET_FIELDS } from "../subsetFields.js";
import { UnsavedScope } from "../unsaved.js";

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
  async function handleAddExercise(values) {
    await createProgramSubset(set.id, { position: nextPosition(set.subsets), ...values });
    onDoneAddingExercise();
    await onChanged();
  }

  const showAddCell = isAddingExercise;

  return (
    <UnsavedScope name={`set-${set.id}`}>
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
              setPosition={set.position}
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
                fields={TARGET_FIELDS}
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

export default ProgramSetColumn;
