// Program detail page: its days, then who it is assigned to, then its name and dates.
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
import LoadError from "../components/LoadError.jsx";
import PageError from "../components/PageError.jsx";
import ProgramForm from "../components/ProgramForm.jsx";
import UnitHint from "../components/UnitHint.jsx";
import { RIR_HINT, TARGET_HINT } from "../glossary.js";
import { useDataChange } from "../undo.js";
import { useUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";
import { useExercises } from "../useExercises.js";
import { usePageTitle } from "../usePageTitle.js";

/** @typedef {import("../types.js").Program} Program */
/** @typedef {import("../types.js").Exercise} Exercise */
/** @typedef {import("../types.js").MuscleGroup} MuscleGroup */

/** Keyed by the program, so nothing typed for one can show up on another. */
function ProgramDetail() {
  const { id } = useParams();
  return <ProgramPage key={id} id={id} />;
}

/** @param {{ id: string }} props */
function ProgramPage({ id }) {

  const [program, setProgram] = useState(/** @type {Program | null} */ (null));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { exercises, muscleGroups } = useExercises(setError);

  // Field for the "add day" form.
  const [newDayName, setNewDayName] = useState("");
  const { busy, run } = useAction(setError);
  useUnsaved(newDayName.trim() !== "");
  usePageTitle(program?.name);

  // Child components call this after every successful change.
  const loadProgram = useCallback(async () => {
    setError("");
    try {
      setProgram(await getProgram(id));
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadProgram();
  }, [loadProgram]);
  useDataChange(loadProgram);

  async function handleSaveProgram(fields) {
    await updateProgram(id, fields);
    await loadProgram();
  }

  async function handleAddDay(event) {
    event.preventDefault();
    const worked = await run(async () => {
      await createProgramDay(id, newDayName.trim());
      await loadProgram();
    });
    if (worked) setNewDayName("");
  }

  if (loading) {
    return <p className="state">Loading…</p>;
  }
  // The program failed to load (for example a 404), so there is nothing else to show.
  if (!program) {
    return (
      <LoadError
        message={error}
        onRetry={() => { setLoading(true); loadProgram(); }}
        backTo="/programs"
        backLabel="Back to programs"
      />
    );
  }

  return (
    <div>
      <Link className="back-link" to="/programs">← All programs</Link>
      <h1>{program.name}</h1>

      <h4>Days</h4>
      {program.days.length === 0 && <p className="state">No days yet. Add the first one below, such as Leg day, then fill it with sets.</p>}
      {program.days.length > 0 && <p className="hint">{RIR_HINT} {TARGET_HINT}</p>}
      {program.days.length > 0 && <UnitHint />}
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
          <input value={newDayName} onChange={(e) => setNewDayName(e.target.value)} maxLength={100} autoComplete="off" required />
        </label>
        <button type="submit" disabled={busy}>{busy ? "Adding…" : "Add day"}</button>
      </form>

      <AssignedAthletes programId={program.id} assigned={program.athlete_ids} />

      <section className="card">
        <h4>Name and dates</h4>
        <ProgramForm program={program} submitLabel="Save name and dates" onSubmit={handleSaveProgram} />
      </section>

      <PageError message={error} />
    </div>
  );
}

export default ProgramDetail;
