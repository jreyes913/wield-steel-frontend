// The form for one exercise of a set: the exercise dropdown, its number boxes and the button.
// Used wherever an exercise is added or edited, on sessions and programs. Its errors show
// here, beside the button that was pressed.

import { useState } from "react";
import ExerciseSelect from "./ExerciseSelect.jsx";
import { useUnit } from "../coach.js";
import { boxValue } from "../formHelpers.js";
import { withUnit } from "../units.js";
import { readSubset } from "../subsetFields.js";
import { useUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";

/**
 * @param {object} props
 * @param {import("../types.js").Exercise[]} props.exercises
 * @param {import("../types.js").MuscleGroup[]} props.muscleGroups
 * @param {import("../subsetFields.js").NumberField[]} props.fields  PERFORMED_FIELDS or TARGET_FIELDS.
 * @param {import("../types.js").ProgramSubset} [props.subset]  The one being edited.
 * @param {string} props.submitLabel
 * @param {(values: any) => Promise<void>} props.onSubmit  Saves; throws to show its message here.
 * @param {() => void} [props.onCancel]
 */
function SubsetForm({ exercises, muscleGroups, fields, subset, submitLabel, onSubmit, onCancel }) {
  const start = { exercise: String(subset?.exercise.id ?? "") };
  for (const { name } of fields) start[name] = boxValue(subset?.[name]);

  const unit = useUnit();
  const [typed, setTyped] = useState(start);
  const [error, setError] = useState("");
  const { busy, run } = useAction(setError);
  useUnsaved(Object.keys(start).some((name) => typed[name] !== start[name]));

  function change(name, value) {
    setError("");
    const { clears } = fields.find((field) => field.name === name) ?? {};
    setTyped((current) => ({ ...current, [name]: value, ...(clears && value !== "" ? { [clears]: "" } : {}) }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const read = readSubset(fields, typed);
    if (read.error !== undefined) {
      setError(read.error);
      return;
    }
    if (await run(() => onSubmit(read.values))) setTyped(start);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="subset-exercise">
        <ExerciseSelect
          exercises={exercises}
          muscleGroups={muscleGroups}
          value={typed.exercise}
          onChange={(value) => change("exercise", value)}
        />
      </div>
      <div className="subset-values">
        {fields.map(({ name, label, whole }) => (
          <label key={name}>
            {name === "weight" ? withUnit(label, unit) : label}
            {/* Text boxes with a number keyboard, for the same reasons as in SubsetEntry. */}
            <input
              type="text"
              inputMode={whole ? "numeric" : "decimal"}
              autoComplete="off"
              value={typed[name]}
              onChange={(e) => change(name, e.target.value)}
            />
          </label>
        ))}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="subset-actions">
        <button type="submit" className="primary" disabled={busy}>{busy ? "Saving…" : submitLabel}</button>
        {onCancel && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

export default SubsetForm;
