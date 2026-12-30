// The fields of an athlete's profile, for adding one and for editing one.

import { useState } from "react";
import { parseEntry } from "../formHelpers.js";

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
  const [firstName, setFirstName] = useState(athlete?.first_name ?? "");
  const [lastName, setLastName] = useState(athlete?.last_name ?? "");
  const [dob, setDob] = useState(athlete?.dob ?? "");
  const [gender, setGender] = useState(
    // Match ignoring case, so an older "male" shows as "Male".
    GENDERS.find((g) => g.toLowerCase() === athlete?.gender?.toLowerCase()) ?? ""
  );
  const [height, setHeight] = useState(String(athlete?.height ?? ""));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const parsedHeight = parseEntry(height, true);
    if (parsedHeight === undefined) {
      setError("Height must be a whole number.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await onSubmit({
        first_name: firstName.trim(),
        last_name: emptyToNull(lastName),
        dob: emptyToNull(dob),
        gender: emptyToNull(gender),
        height: parsedHeight,
      });
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <p className="state state--error" role="alert">{error}</p>}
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
        Height (whole number, optional)
        <input inputMode="numeric" value={height} onChange={(e) => setHeight(e.target.value)} />
      </label>
      <div className="button-row">
        <button type="submit" disabled={busy}>{submitLabel}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default AthleteForm;
