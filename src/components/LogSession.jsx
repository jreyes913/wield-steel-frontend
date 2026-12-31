// The athlete page's main action: date, optional body weight and optional program day,
// then straight to the new session with the day already applied.

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createLift } from "../api.js";
import ProgramDaySelect from "./ProgramDaySelect.jsx";
import UnitHint from "./UnitHint.jsx";
import { useUnit } from "../coach.js";
import { withUnit } from "../units.js";
import { parseEntry, todayAsDateString } from "../formHelpers.js";
import { clearUnsaved, confirmLeave } from "../unsaved.js";

/**
 * @param {object} props
 * @param {number} props.athleteId
 * @param {import("../types.js").AthleteProgram[]} props.programs  The ones assigned to them.
 */
function LogSession({ athleteId, programs }) {
  const navigate = useNavigate();
  const unit = useUnit();
  const [date, setDate] = useState(todayAsDateString);
  const [bodyWeight, setBodyWeight] = useState("");
  const [dayId, setDayId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const weight = parseEntry(bodyWeight, false);
    if (weight === undefined) {
      setError("Body weight must be a number, such as 80.5.");
      return;
    }
    // Starting leaves this page, so ask about an unsaved note first, not after it is created.
    if (busy || !confirmLeave()) return;
    setError("");
    setBusy(true);
    try {
      const lift = await createLift(athleteId, {
        date,
        body_weight: weight,
        program_day_id: dayId === "" ? null : Number(dayId),
      });
      clearUnsaved();
      navigate(`/athletes/${athleteId}/lifts/${lift.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card log-session">
      <h4>Log a session</h4>
      <label>
        Date
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </label>
      <label>
        {withUnit("Body weight", unit)}, optional
        <input inputMode="decimal" autoComplete="off" value={bodyWeight} onChange={(e) => { setError(""); setBodyWeight(e.target.value); }} />
      </label>
      {programs.some((program) => program.days.length > 0) && (
        <label>
          Program day (optional)
          <ProgramDaySelect programs={programs} value={dayId} onChange={setDayId} />
        </label>
      )}
      <UnitHint />
      {error && <p className="field-error" role="alert">{error}</p>}
      <button type="submit" disabled={busy}>{busy ? "Starting…" : "Start session"}</button>
    </form>
  );
}

export default LogSession;
