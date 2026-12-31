// One day of a program: a name bar (rename or delete the day) above its sets, in
// collapsible blocks (sets with the same exercises; see blocks.js). A
// toolbar on top acts on the ticked sets (add an exercise, copy, delete), and a
// last box adds a new set. Blocks start at A on every day.

import { useState } from "react";
import { updateProgramDay, deleteProgramDay, createProgramSet, deleteProgramSets } from "../api.js";
import NewProgramSet from "./NewProgramSet.jsx";
import NewSetBlock from "./NewSetBlock.jsx";
import ProgramSetColumn from "./ProgramSetColumn.jsx";
import SetActionsToolbar from "./SetActionsToolbar.jsx";
import SetBlock from "./SetBlock.jsx";
import SetsSummary from "./SetsSummary.jsx";
import { groupSetsIntoBlocks } from "../blocks.js";
import { nextPosition } from "../formHelpers.js";
import { useSetActions } from "../setActions.js";
import { useSetSelection } from "../setSelection.js";
import { offerUndo } from "../undo.js";
import { confirmLosingTyped, hasUnsavedIn, UnsavedScope, useUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";

/**
 * @param {object} props
 * @param {import("../types.js").ProgramDay} props.day
 * @param {import("../types.js").Exercise[]} props.exercises
 * @param {import("../types.js").MuscleGroup[]} props.muscleGroups
 * @param {import("../types.js").OnChanged} props.onChanged  Reloads the program.
 * @param {import("../types.js").OnError} props.onError
 */
function ProgramDayCard({ day, exercises, muscleGroups, onChanged, onError }) {
  const [dayName, setDayName] = useState(day.name);
  const isRenamed = dayName !== day.name;
  useUnsaved(isRenamed);
  const dayAction = useAction(onError);

  const selection = useSetSelection(day.sets);
  const { handleCopySets, handleDeleteSets, busy } = useSetActions({
    sets: day.sets,
    selection,
    // A copy has the same exercises and targets.
    copySet: (set, position) =>
      createProgramSet(day.id, {
        position: position,
        subsets: set.subsets.map((subset) => ({
          exercise_id: subset.exercise.id,
          position: subset.position,
          reps: subset.reps,
          rir: subset.rir,
          weight: subset.weight,
          percent_1rm: subset.percent_1rm,
        })),
      }),
    deleteSets: (setIds) => deleteProgramSets(day.id, setIds),
    losesTyping: (sets) => sets.some((set) => hasUnsavedIn(`set-${set.id}`)),
    onChanged,
    onError,
  });

  function handleRename(event) {
    event.preventDefault();
    const name = dayName.trim();
    dayAction.run(async () => {
      await updateProgramDay(day.id, name);
      setDayName(name);
      await onChanged();
    });
  }

  function handleDeleteDay() {
    if ((isRenamed || hasUnsavedIn(`day-${day.id}`)) && !confirmLosingTyped()) return;
    dayAction.run(async () => {
      const { undo_id } = await deleteProgramDay(day.id);
      offerUndo(undo_id, `the day “${day.name}”`);
      await onChanged();
    });
  }

  return (
    <UnsavedScope name={`day-${day.id}`}>
    <div className="card">
      <form onSubmit={handleRename} className="inline-form">
        <input
          aria-label="Day name"
          value={dayName}
          onChange={(e) => setDayName(e.target.value)}
          maxLength={100}
          required
        />
        <button type="submit" className="secondary" disabled={!isRenamed || dayAction.busy}>Rename day</button>
        <button type="button" className="danger" disabled={dayAction.busy} onClick={handleDeleteDay}>Delete day</button>
      </form>

      <SetsSummary sets={day.sets} exercises={exercises} />

      {day.sets.length > 0 && (
        <SetActionsToolbar
          selection={selection}
          busy={busy}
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
          collapsible
          forceOpen={block.sets.some((set) => set.id === selection.addingToSetId)}
          selectAll={{
            checked: selection.areAllSelected(block.sets),
            onChange: () => selection.toggleGroup(block.sets),
          }}
        >
          {block.sets.map((set) => (
            <ProgramSetColumn
              key={set.id}
              set={set}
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

      <NewSetBlock>
        <NewProgramSet
          dayId={day.id}
          position={nextPosition(day.sets)}
          exercises={exercises}
          muscleGroups={muscleGroups}
          onChanged={onChanged}
        />
      </NewSetBlock>
    </div>
    </UnsavedScope>
  );
}

export default ProgramDayCard;
