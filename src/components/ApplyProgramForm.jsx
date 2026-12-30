// Form on the lift page: apply a day of one of the athlete's assigned programs. The
// day's sets are added with their targets. A lift follows one program day only.

import { useEffect, useState } from "react";
import { getAthletePrograms, applyProgramDay } from "../api.js";
import ProgramDaySelect from "./ProgramDaySelect.jsx";

/**
 * @param {object} props
 * @param {import("../types.js").Lift} props.lift
 * @param {(lift: import("../types.js").Lift) => void} props.onApplied  Given the updated lift.
 * @param {import("../types.js").OnError} props.onError  A state setter (the same every render).
 */
function ApplyProgramForm({ lift, onApplied, onError }) {
  const [programs, setPrograms] = useState(/** @type {import("../types.js").AthleteProgram[] | null} */ (null));
  const [dayId, setDayId] = useState("");

  useEffect(() => {
    async function loadPrograms() {
      try {
        setPrograms(await getAthletePrograms(lift.athlete_id));
      } catch (err) {
        onError(err.message);
      }
    }
    loadPrograms();
  }, [lift.athlete_id, onError]);

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      onApplied(await applyProgramDay(lift.id, Number(dayId)));
      setDayId("");
    } catch (err) {
      onError(err.message);
    }
  }

  // Once a day is applied, only that day can be added again.
  const choices = (programs ?? []).map((program) => ({
    ...program,
    days: program.days.filter(
      (day) => lift.program_lift_id === null || day.id === lift.program_lift_id
    ),
  }));

  return (
    <form onSubmit={handleSubmit} className="card">
      <h4>Apply a program day</h4>
      {programs !== null && choices.every((program) => program.days.length === 0) ? (
        <p>
          {lift.program_lift_id === null
            ? "No assigned program has a day yet. Assign one on the Programs page."
            : "This session already follows a day that is no longer assigned."}
        </p>
      ) : (
        <>
          <label>
            Program day
            <ProgramDaySelect programs={choices} value={dayId} onChange={setDayId} required />
          </label>
          <button type="submit" className="secondary">Apply</button>
        </>
      )}
    </form>
  );
}

export default ApplyProgramForm;
