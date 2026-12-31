// A session's date and body weight, on its page.

import { useState } from "react";
import SavedNote from "./SavedNote.jsx";
import { updateLift } from "../api.js";
import { parseEntry } from "../formHelpers.js";
import { useUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";

/**
 * @param {object} props
 * @param {import("../types.js").Lift} props.lift
 * @param {import("../types.js").OnChanged} props.onChanged  Reloads the session.
 * @param {() => void} props.onDelete
 */
function SessionForm({ lift, onChanged, onDelete }) {
  const [date, setDate] = useState(lift.date);
  const [bodyWeight, setBodyWeight] = useState(String(lift.body_weight ?? ""));
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const { busy, run } = useAction(setError);

  const changed = date !== lift.date || bodyWeight !== String(lift.body_weight ?? "");
  useUnsaved(changed);

  async function handleSubmit(event) {
    event.preventDefault();
    const weight = parseEntry(bodyWeight, true);
    if (weight === undefined) {
      setError("Body weight must be a whole number, such as 180.");
      return;
    }
    const worked = await run(async () => {
      await updateLift(lift.id, { date, body_weight: weight });
      await onChanged();
    });
    if (worked) {
      setBodyWeight(String(weight ?? ""));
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
        Body weight (whole number, optional)
        <input
          inputMode="numeric"
          autoComplete="off"
          value={bodyWeight}
          onChange={(e) => { setError(""); setBodyWeight(e.target.value); }}
        />
      </label>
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
