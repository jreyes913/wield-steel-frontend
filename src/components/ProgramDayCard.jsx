// One day of a program: a name bar (rename or delete the day) above its sets, in
// collapsible blocks (sets with the same exercises; see blocks.js). A
// toolbar on top acts on the ticked sets (add an exercise, copy, delete), and a
// last strip adds a new set. Blocks start at A on every day.
// readOnly (a friend's program): just the day's name and its blocks, with no buttons,
// checkboxes or inputs, and the blocks can't be collapsed.

import { useState } from "react";
import { updateProgramDay, deleteProgramDay, createProgramSet, deleteProgramSet } from "../api.js";
import NewProgramSet from "./NewProgramSet.jsx";
import NewSetBlock from "./NewSetBlock.jsx";
import ProgramSetStrip from "./ProgramSetStrip.jsx";
import SetActionsToolbar from "./SetActionsToolbar.jsx";
import SetBlock from "./SetBlock.jsx";
import SetsSummary from "./SetsSummary.jsx";
import { groupSetsIntoBlocks } from "../blocks.js";
import { nextPosition } from "../formHelpers.js";
import { useSetActions } from "../setActions.js";
import { useSetSelection } from "../setSelection.js";

/**
 * muscleGroups, onChanged and onError are only needed when it is editable.
 * @param {object} props
 * @param {import("../types.js").ProgramDay} props.day
 * @param {boolean} [props.readOnly]  A friend's program: no rename or delete, no toolbar,
 *   checkboxes, per-exercise buttons or new-set strip.
 * @param {import("../types.js").Exercise[]} props.exercises
 * @param {import("../types.js").MuscleGroup[]} [props.muscleGroups]
 * @param {import("../types.js").OnChanged} [props.onChanged]  Reloads the program.
 * @param {import("../types.js").OnError} [props.onError]
 */
function ProgramDayCard({ day, readOnly = false, exercises, muscleGroups, onChanged, onError }) {
  const [dayName, setDayName] = useState(day.name);

  const selection = useSetSelection(day.sets);
  const { handleCopySets, handleDeleteSets } = useSetActions({
    sets: day.sets,
    selection,
    // A copy has the same exercises and reps.
    copySet: (set, position) =>
      createProgramSet(day.id, {
        position: position,
        subsets: set.subsets.map((subset) => ({
          exercise_id: subset.exercise.id,
          position: subset.position,
          reps: subset.reps,
        })),
      }),
    deleteSet: (set) => deleteProgramSet(set.id),
    onChanged,
    onError,
  });

  async function handleRename(event) {
    event.preventDefault();
    try {
      await updateProgramDay(day.id, dayName);
      onChanged();
    } catch (err) {
      onError(err.message);
    }
  }

  async function handleDeleteDay() {
    if (!window.confirm(`Delete day "${day.name}" and its sets?`)) {
      return;
    }
    try {
      await deleteProgramDay(day.id);
      onChanged();
    } catch (err) {
      onError(err.message);
    }
  }

  return (
    <div className="card">
      {readOnly ? (
        <h4>{day.name}</h4>
      ) : (
        <form onSubmit={handleRename} className="inline-form">
          <input
            aria-label="Day name"
            value={dayName}
            onChange={(e) => setDayName(e.target.value)}
            required
          />
          <button type="submit" className="secondary">Rename</button>
          <button type="button" className="danger" onClick={handleDeleteDay}>Delete day</button>
        </form>
      )}

      <SetsSummary sets={day.sets} exercises={exercises} />

      {!readOnly && day.sets.length > 0 && (
        <SetActionsToolbar
          selection={selection}
          onCopy={handleCopySets}
          onDelete={handleDeleteSets}
        />
      )}

      {/* Keyed by the block's exercises, so a block stays collapsed or open even
          when its letter changes. */}
      {groupSetsIntoBlocks(day.sets).map((block) => (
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
            <ProgramSetStrip
              key={set.id}
              set={set}
              readOnly={readOnly}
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
          <NewProgramSet
            dayId={day.id}
            position={nextPosition(day.sets)}
            exercises={exercises}
            muscleGroups={muscleGroups}
            onChanged={onChanged}
            onError={onError}
          />
        </NewSetBlock>
      )}
    </div>
  );
}

export default ProgramDayCard;
