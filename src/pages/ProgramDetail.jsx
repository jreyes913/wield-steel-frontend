// Program detail page: who it is assigned to, its name and dates, and its days.
// Sets and exercises inside each day are handled by the day card components.

import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getProgram,
  updateProgram,
  createProgramDay,
} from "../api.js";
import ProgramDayCard from "../components/ProgramDayCard.jsx";
import AssignedAthletes from "../components/AssignedAthletes.jsx";
import { useExercises } from "../useExercises.js";

/** @typedef {import("../types.js").Program} Program */
/** @typedef {import("../types.js").Exercise} Exercise */
/** @typedef {import("../types.js").MuscleGroup} MuscleGroup */

function ProgramDetail() {
  const { id } = useParams();

  const [program, setProgram] = useState(/** @type {Program | null} */ (null));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { exercises, muscleGroups } = useExercises(setError);

  // Fields for the "edit program" form.
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Field for the "add day" form.
  const [newDayName, setNewDayName] = useState("");

  // Child components call this after every successful change.
  const loadProgram = useCallback(async () => {
    setError("");
    try {
      const loadedProgram = await getProgram(id);
      setProgram(loadedProgram);
      setName(loadedProgram.name);
      setStartDate(loadedProgram.start_date ?? "");
      setEndDate(loadedProgram.end_date ?? "");
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadProgram();
  }, [loadProgram]);

  async function handleSaveProgram(event) {
    event.preventDefault();
    try {
      await updateProgram(id, {
        name: name,
        start_date: startDate === "" ? null : startDate,
        end_date: endDate === "" ? null : endDate,
      });
      await loadProgram();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddDay(event) {
    event.preventDefault();
    try {
      await createProgramDay(id, newDayName);
      setNewDayName("");
      await loadProgram();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <p className="state">Loading…</p>;
  }
  // The program failed to load (for example a 404), so there is nothing else to show.
  if (!program) {
    return (
      <div>
        <p className="state state--error" role="alert">{error}</p>
        <Link className="back-link" to="/programs">Back to programs</Link>
      </div>
    );
  }

  return (
    <div>
      <Link className="back-link" to="/programs">← All programs</Link>
      <h1>{program.name}</h1>
      {error && <p className="state state--error" role="alert">{error}</p>}

      <AssignedAthletes key={program.id} programId={program.id} assigned={program.athlete_ids} />

      <form onSubmit={handleSaveProgram} className="card">
        <h4>Edit program</h4>
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Start date (optional)
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </label>
        <label>
          End date (optional)
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </label>
        <button type="submit">Save</button>
      </form>

      <h4>Days</h4>
      {program.days.length === 0 && <p className="state">No days yet.</p>}
      {program.days.map((day) => (
        <ProgramDayCard
          key={day.id}
          day={day}
          exercises={exercises}
          muscleGroups={muscleGroups}
          onChanged={loadProgram}
          onError={setError}
        />
      ))}

      <form onSubmit={handleAddDay} className="card">
        <h4>Add a day</h4>
        <label>
          Day name
          <input value={newDayName} onChange={(e) => setNewDayName(e.target.value)} required />
        </label>
        <button type="submit">Add day</button>
      </form>
    </div>
  );
}

export default ProgramDetail;
