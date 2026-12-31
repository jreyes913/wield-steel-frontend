// The "New set" box under a lift's blocks: one input cell that adds a new set
// with its first exercise.

import { createLiftSet } from "../api.js";
import SubsetForm from "./SubsetForm.jsx";
import { PERFORMED_FIELDS } from "../subsetFields.js";

/**
 * @param {object} props
 * @param {number} props.liftId  The lift the set is added to.
 * @param {number} props.position  Computed by the page, so the user never types it.
 * @param {import("../types.js").Exercise[]} props.exercises
 * @param {import("../types.js").MuscleGroup[]} props.muscleGroups
 * @param {import("../types.js").OnChanged} props.onChanged  Reloads the lift.
 */
function NewLiftSet({ liftId, position, exercises, muscleGroups, onChanged }) {
  async function handleAddSet(values) {
    await createLiftSet(liftId, { position, subsets: [{ position: 1, ...values }] });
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
            fields={PERFORMED_FIELDS}
            submitLabel="Add set"
            onSubmit={handleAddSet}
          />
        </div>
      </div>
    </div>
  );
}

export default NewLiftSet;
