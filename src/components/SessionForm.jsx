// A session's date and body weight, on its page.

import { useState } from "react";
import SavedNote from "./SavedNote.jsx";
import UnitHint from "./UnitHint.jsx";
import { updateLift } from "../api.js";
import { useUnit } from "../coach.js";
import { boxValue, parseEntry } from "../formHelpers.js";
import { withUnit } from "../units.js";
import { useUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";

/**
 * @param {object} props
 * @param {import("../types.js").Lift} props.lift
 * @param {import("../types.js").OnChanged} props.onChanged  Reloads the session.
 * @param {() => void} props.onDelete
 */
function SessionForm({ lift, onChanged, onDelete }) {
  const unit = useUnit();
  const [date, setDate] = useState(lift.date);
  const [bodyWeight, setBodyWeight] = useState(boxValue(lift.body_weight));
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const { busy, run } = useAction(setError);

  const changed = date !== lift.date || bodyWeight !== boxValue(lift.body_weight);
  useUnsaved(changed);

  async function handleSubmit(event) {
    event.preventDefault();
    const weight = parseEntry(bodyWeight, false);
    if (weight === undefined) {
      setError("Body weight must be a number, such as 80.5.");
      return;
    }
    const worked = await run(async () => {
      const unchanged = bodyWeight === boxValue(lift.body_weight);
      await updateLift(lift.id, unchanged ? { date } : { date, body_weight: weight });
      await onChanged();
    });
    if (worked) {
      setBodyWeight(boxValue(weight));
      setSaved(true);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <h4>Edit session</h4>
      <label>
        Date
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </label>
      <label>
        {withUnit("Body weight", unit)}, optional
        <input
          inputMode="decimal"
          autoComplete="off"
          value={bodyWeight}
          onChange={(e) => { setError(""); setBodyWeight(e.target.value); }}
        />
      </label>
      <UnitHint />
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="button-row">
        <button type="submit" className="secondary" disabled={busy}>{busy ? "Saving…" : "Save date and weight"}</button>
        <button type="button" className="danger" onClick={onDelete}>Delete session</button>
        <SavedNote show={saved && !changed} />
      </div>
    </form>
  );
}

export default SessionForm;
