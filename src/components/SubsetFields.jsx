// The inputs of a subset cell: the exercise dropdown, then its number boxes. They take
// the same places as the name and values of a cell that is only being read.
// Used wherever an exercise is edited or added, on lifts and programs.

import ExerciseSelect from "./ExerciseSelect.jsx";

/**
 * @param {object} props
 * @param {import("../types.js").Exercise[]} props.exercises
 * @param {import("../types.js").MuscleGroup[]} props.muscleGroups
 * @param {string} props.exerciseId  The chosen exercise's id as text, or "" for none.
 * @param {(exerciseId: string) => void} props.onExerciseChange
 * @param {{ label: string, step: string, value: string | number, onChange: (value: string) => void }[]} props.numbers
 *   One box each, such as Reps.
 */
function SubsetFields({ exercises, muscleGroups, exerciseId, onExerciseChange, numbers }) {
  return (
    <>
      <div className="subset-exercise">
        <ExerciseSelect
          exercises={exercises}
          muscleGroups={muscleGroups}
          value={exerciseId}
          onChange={onExerciseChange}
        />
      </div>
      <div className="subset-values">
        {numbers.map(({ label, step, value, onChange }) => (
          <label key={label}>
            {label}
            <input
              type="number"
              step={step}
              min="0"
              inputMode={step === "1" ? "numeric" : "decimal"}
              value={value}
              onChange={(e) => onChange(e.target.value)}
            />
          </label>
        ))}
      </div>
    </>
  );
}

export default SubsetFields;
