// A program's name and dates, for creating one and for editing one.

import { useState } from "react";
import SavedNote from "./SavedNote.jsx";
import { useUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";

/**
 * @param {object} props
 * @param {import("../types.js").ProgramSummary} [props.program]  The one being edited.
 * @param {string} props.submitLabel
 * @param {(fields: { name: string, start_date: string | null, end_date: string | null }) => Promise<void>} props.onSubmit
 *   Throws to show its message on the form.
 */
function ProgramForm({ program, submitLabel, onSubmit }) {
  const [name, setName] = useState(program?.name ?? "");
  const [startDate, setStartDate] = useState(program?.start_date ?? "");
  const [endDate, setEndDate] = useState(program?.end_date ?? "");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const { busy, run } = useAction(setError);

  const changed =
    name !== (program?.name ?? "") ||
    startDate !== (program?.start_date ?? "") ||
    endDate !== (program?.end_date ?? "");
  useUnsaved(changed);

  async function handleSubmit(event) {
    event.preventDefault();
    // Dates are YYYY-MM-DD, so comparing the strings compares the dates.
    if (startDate && endDate && endDate < startDate) {
      setError("The end date is before the start date.");
      return;
    }
    const trimmed = name.trim();
    const worked = await run(() =>
      // Dates are optional; the backend wants null, not an empty string.
      onSubmit({ name: trimmed, start_date: startDate || null, end_date: endDate || null })
    );
    if (worked) {
      setName(trimmed);
      setSaved(true);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="off" required />
      </label>
      <label>
        Start date (optional)
        <input type="date" value={startDate} onChange={(e) => { setError(""); setStartDate(e.target.value); }} />
      </label>
      <label>
        End date (optional)
        <input type="date" value={endDate} onChange={(e) => { setError(""); setEndDate(e.target.value); }} />
      </label>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="button-row">
        <button type="submit" className={program ? "secondary" : "primary"} disabled={busy}>
          {busy ? "Saving…" : submitLabel}
        </button>
        <SavedNote show={saved && !changed} />
      </div>
    </form>
  );
}

export default ProgramForm;
