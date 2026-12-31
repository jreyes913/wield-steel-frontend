// The fields of an athlete's profile, for adding one and for editing one.

import { useState } from "react";
import UnitHint from "./UnitHint.jsx";
import { useUnit } from "../coach.js";
import { parseEntry } from "../formHelpers.js";
import { heightUnit } from "../units.js";
import { useUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";

// The choices in the Gender dropdown. These exact words are what gets saved.
const GENDERS = ["Male", "Female"];

const emptyToNull = (text) => (text.trim() === "" ? null : text.trim());

/**
 * @param {object} props
 * @param {import("../types.js").Athlete} [props.athlete]  The one being edited.
 * @param {string} props.submitLabel
 * @param {(fields: import("../types.js").AthleteFields) => Promise<void>} props.onSubmit
 *   Throws to show its message on the form.
 * @param {() => void} props.onCancel
 */
function AthleteForm({ athlete, submitLabel, onSubmit, onCancel }) {
  const length = heightUnit(useUnit());
  const [firstName, setFirstName] = useState(athlete?.first_name ?? "");
  const [lastName, setLastName] = useState(athlete?.last_name ?? "");
  const [dob, setDob] = useState(athlete?.dob ?? "");
  const [gender, setGender] = useState(
    // Match ignoring case, so an older "male" shows as "Male".
    GENDERS.find((g) => g.toLowerCase() === athlete?.gender?.toLowerCase()) ?? ""
  );
  const [height, setHeight] = useState(String(athlete?.height ?? ""));
  const [error, setError] = useState("");
  const { busy, run } = useAction(setError);

  // Compared with how the form started, so opening it is not a change.
  const typed = JSON.stringify([firstName, lastName, dob, gender, height]);
  const [start] = useState(typed);
  useUnsaved(typed !== start);

  async function handleSubmit(event) {
    event.preventDefault();
    const parsedHeight = parseEntry(height, true);
    if (parsedHeight === undefined) {
      setError(`Height must be a whole number, such as ${length === "in" ? "71" : "180"}. Leave out feet and inches marks.`);
      return;
    }
    await run(() =>
      onSubmit({
        first_name: firstName.trim(),
        last_name: emptyToNull(lastName),
        dob: emptyToNull(dob),
        gender: emptyToNull(gender),
        height: parsedHeight,
      })
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        First name
        <input value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="off" required />
      </label>
      <label>
        Last name (optional)
        <input value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="off" />
      </label>
      <label>
        Date of birth (optional)
        <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
      </label>
      <label>
        Gender (optional)
        <select value={gender} onChange={(e) => setGender(e.target.value)}>
          <option value="">Not recorded</option>
          {GENDERS.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </label>
      <label>
        Height ({length ? `${length}, ` : ""}whole number, optional)
        <input inputMode="numeric" autoComplete="off" value={height} onChange={(e) => { setError(""); setHeight(e.target.value); }} />
      </label>
      <UnitHint />
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="button-row">
        <button type="submit" disabled={busy}>{busy ? "Saving…" : submitLabel}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default AthleteForm;
