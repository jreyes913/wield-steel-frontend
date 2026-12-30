// A lift's sets, grouped into blocks (sets with the same exercises; see blocks.js).
// The lift detail page uses it twice:
// - normally (editable): a toolbar on top acts on the ticked sets (add an exercise,
//   copy, delete), blocks can be collapsed, each exercise has its boxes for what was
//   performed, and a last box adds a new set;
// - readOnly: the historical comparison column. Blocks can't be collapsed, and no
//   checkboxes, buttons or inputs are rendered.

import { createLiftSet, deleteLiftSet } from "../api.js";
import LiftSetColumn from "./LiftSetColumn.jsx";
import NewLiftSet from "./NewLiftSet.jsx";
import NewSetBlock from "./NewSetBlock.jsx";
import SetActionsToolbar from "./SetActionsToolbar.jsx";
import SetBlock from "./SetBlock.jsx";
import { groupSetsIntoBlocks } from "../blocks.js";
import { nextPosition } from "../formHelpers.js";
import { useSetActions } from "../setActions.js";
import { useSetSelection } from "../setSelection.js";

/**
 * results, exercises, muscleGroups, onChanged and onError are only needed when it is editable.
 * @param {object} props
 * @param {import("../types.js").Lift} props.lift  Any lift works; only id and sets are used.
 * @param {boolean} [props.readOnly]  The historical comparison: no checkboxes, buttons or inputs.
 * @param {import("../useResults.js").Results} [props.results]  What is being logged.
 * @param {import("../types.js").Exercise[]} [props.exercises]
 * @param {import("../types.js").MuscleGroup[]} [props.muscleGroups]
 * @param {import("../types.js").OnChanged} [props.onChanged]  Reloads the lift.
 * @param {import("../types.js").OnError} [props.onError]
 */
function LiftSetList({ lift, readOnly = false, results, exercises, muscleGroups, onChanged, onError }) {
  const selection = useSetSelection(lift.sets);
  const newSetPosition = nextPosition(lift.sets);
  const blocks = groupSetsIntoBlocks(lift.sets);

  const { handleCopySets, handleDeleteSets } = useSetActions({
    sets: lift.sets,
    selection,
    // A copy has the same exercises, reps, RIR and weight.
    copySet: (set, position) =>
      createLiftSet(lift.id, {
        position: position,
        subsets: set.subsets.map((subset) => ({
          exercise_id: subset.exercise.id,
          position: subset.position,
          reps: subset.reps,
          rir: subset.rir,
          weight: subset.weight,
        })),
      }),
    deleteSet: (set) => deleteLiftSet(set.id),
    onChanged,
    onError,
  });

  return (
    <>
      {lift.sets.length === 0 && (
        <p>{readOnly ? "No sets were recorded for this lift." : "No sets yet. Add the first one under New set."}</p>
      )}
      {!readOnly && lift.sets.length > 0 && (
        <SetActionsToolbar
          selection={selection}
          onCopy={handleCopySets}
          onDelete={handleDeleteSets}
        />
      )}

      {/* Keyed by the block's exercises, so a block stays collapsed or open even
          when its letter changes. */}
      {blocks.map((block) => (
        <SetBlock
          key={block.key}
          block={block}
          collapsible={!readOnly}
          forceOpen={block.sets.some((set) => set.id === selection.addingToSetId)}
          selectAll={
            readOnly
              ? undefined
              : {
                  checked: selection.areAllSelected(block.sets),
                  onChange: () => selection.toggleGroup(block.sets),
                }
          }
        >
          {block.sets.map((set) => (
            <LiftSetColumn
              key={set.id}
              set={set}
              readOnly={readOnly}
              results={results}
              isSelected={selection.isSelected(set.id)}
              onToggleSelected={() => selection.toggle(set.id)}
              isAddingExercise={selection.addingToSetId === set.id}
              onDoneAddingExercise={() => selection.setAddingToSetId(null)}
              exercises={exercises}
              muscleGroups={muscleGroups}
              onChanged={onChanged}
              onError={onError}
            />
          ))}
        </SetBlock>
      ))}

      {!readOnly && (
        <NewSetBlock>
          <NewLiftSet
            liftId={lift.id}
            position={newSetPosition}
            exercises={exercises}
            muscleGroups={muscleGroups}
            onChanged={onChanged}
            onError={onError}
          />
        </NewSetBlock>
      )}
    </>
  );
}

export default LiftSetList;
