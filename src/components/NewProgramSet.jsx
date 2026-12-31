// The "New set" box under a program day's blocks: one input cell that adds a new set
// with its first exercise.

import { createProgramSet } from "../api.js";
import SubsetForm from "./SubsetForm.jsx";
import { TARGET_FIELDS } from "../subsetFields.js";

/**
 * @param {object} props
 * @param {number} props.dayId  The program day the set is added to.
 * @param {number} props.position  Computed by the day, so the user never types it.
 * @param {import("../types.js").Exercise[]} props.exercises
 * @param {import("../types.js").MuscleGroup[]} props.muscleGroups
 * @param {import("../types.js").OnChanged} props.onChanged  Reloads the program.
 */
function NewProgramSet({ dayId, position, exercises, muscleGroups, onChanged }) {
  async function handleAddSet(values) {
    await createProgramSet(dayId, { position, subsets: [{ position: 1, ...values }] });
    await onChanged();
  }

  return (
    <div className="set set--new">
      <div className="set-lead">
        <span className="set-number">New</span>
      </div>
      <div className="subset-list">
        <div className="subset subset--form">
          <SubsetForm
            exercises={exercises}
            muscleGroups={muscleGroups}
            fields={TARGET_FIELDS}
            submitLabel="Add set"
            onSubmit={handleAddSet}
          />
        </div>
      </div>
    </div>
  );
}

export default NewProgramSet;
