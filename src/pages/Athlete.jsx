// One athlete: log a session, how they are doing, their past sessions, programs,
// the coach's notes, and managing their record.

import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  deleteAthlete,
  deleteLift,
  exportAthlete,
  getAthlete,
  getAthleteLifts,
  getAthletePrograms,
  updateAthlete,
} from "../api.js";
import AthleteForm from "../components/AthleteForm.jsx";
import BodyWeightChart from "../components/BodyWeightChart.jsx";
import KeyNumbers from "../components/KeyNumbers.jsx";
import LogSession from "../components/LogSession.jsx";
import NotesList from "../components/NotesList.jsx";
import StrengthChart from "../components/StrengthChart.jsx";
import { flagReasons } from "../athleteStats.js";
import { downloadJson, todayAsDateString } from "../formHelpers.js";
import { useExercises } from "../useExercises.js";

/** @typedef {import("../types.js").AthleteDetail} AthleteDetail */
/** @typedef {import("../types.js").LiftSummary} LiftSummary */
/** @typedef {import("../types.js").AthleteProgram} AthleteProgram */

/** Keyed by the athlete, so one athlete's page never shows another's data while loading. */
function Athlete() {
  const { id } = useParams();
  return <AthletePage key={id} id={Number(id)} />;
}

/** @param {{ id: number }} props */
function AthletePage({ id }) {
  const navigate = useNavigate();
  const [athlete, setAthlete] = useState(/** @type {AthleteDetail | null} */ (null));
  const [lifts, setLifts] = useState(/** @type {LiftSummary[]} */ ([]));
  const [programs, setPrograms] = useState(/** @type {AthleteProgram[]} */ ([]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [confirmName, setConfirmName] = useState("");
  const [deleting, setDeleting] = useState(false);
  const { exercises, muscleGroups } = useExercises(setError);

  const load = useCallback(async () => {
    setError("");
    try {
      const [loadedAthlete, loadedLifts, loadedPrograms] = await Promise.all([
        getAthlete(id, todayAsDateString()),
        getAthleteLifts(id),
        getAthletePrograms(id),
      ]);
      setAthlete(loadedAthlete);
      setLifts(loadedLifts);
      setPrograms(loadedPrograms);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Runs one change and reports its error on the page.
  async function change(action) {
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleEdit(fields) {
    await updateAthlete(id, fields);
    setIsEditing(false);
    await load();
  }

  function handleArchive() {
    change(async () => {
      await updateAthlete(id, { archived: !athlete.archived });
      await load();
    });
  }

  function handleExport() {
    change(async () => {
      const data = await exportAthlete(id);
      downloadJson(data, `athlete-${id}.json`);
    });
  }

  function handleDeleteLift(lift) {
    if (!window.confirm(`Delete ${athlete.name}'s session on ${lift.date} and all of its sets?`)) return;
    change(async () => {
      await deleteLift(lift.id);
      await load();
    });
  }

  async function handleDelete(event) {
    event.preventDefault();
    setError("");
    setDeleting(true);
    try {
      await deleteAthlete(id, confirmName.trim());
      navigate("/");
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  if (loading) {
    return <p className="state">Loading…</p>;
  }
  if (!athlete) {
    return (
      <div>
        <p className="state state--error" role="alert">{error}</p>
        <Link className="back-link" to="/">Back to athletes</Link>
      </div>
    );
  }

  const reasons = flagReasons(athlete.stats);
  // The same comparison the backend makes: spacing and capitals don't matter.
  const simplify = (name) => name.trim().replace(/\s+/g, " ").toLowerCase();
  const isConfirmed = simplify(confirmName) === simplify(athlete.name);

  return (
    <div>
      <Link className="back-link" to="/">← All athletes</Link>
      <h1>{athlete.name}</h1>
      {error && <p className="state state--error" role="alert">{error}</p>}
      {athlete.archived && <p className="notice">Archived: hidden from the roster.</p>}
      {reasons.length > 0 && (
        <p className="flags">
          {reasons.map(({ code, text }) => (
            <span key={code} className="flag"><span aria-hidden="true">▲ </span>{text}</span>
          ))}
        </p>
      )}

      <LogSession athleteId={id} programs={programs} />
      <KeyNumbers stats={athlete.stats} />
      <p>
        <Link className="button-link" to={`/athletes/${id}/report`}>Progress report to show {athlete.first_name}</Link>
      </p>

      <BodyWeightChart athleteId={id} />
      <StrengthChart athleteId={id} exercises={exercises} muscleGroups={muscleGroups} />

      <h4>Past sessions</h4>
      {lifts.length === 0 ? (
        <p className="state">No sessions logged yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table data-table--compact">
            <thead>
              <tr><th>Date</th><th>Program day</th><th className="num">Body weight</th><th></th></tr>
            </thead>
            <tbody>
              {lifts.map((lift) => (
                <tr key={lift.id}>
                  <td><Link className="row-link" to={`/athletes/${id}/lifts/${lift.id}`}>{lift.date}</Link></td>
                  <td>{lift.program_day_name ?? "–"}</td>
                  <td className="num">{lift.body_weight ?? "–"}</td>
                  <td className="actions">
                    <button type="button" className="danger" aria-label={`Delete session on ${lift.date}`} onClick={() => handleDeleteLift(lift)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="card">
        <h4>Assigned programs</h4>
        {programs.length === 0 ? (
          <p>None. Assign one from a program&apos;s page on <Link to="/programs">Programs</Link>.</p>
        ) : (
          <ul className="plain-list">
            {programs.map((program) => (
              <li key={program.id}>
                <Link className="row-link" to={`/programs/${program.id}`}>{program.name}</Link>
                <span className="muted">{program.days.map((day) => day.name).join(", ") || "No days yet"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <NotesList athleteId={id} />

      <section className="card">
        <h4>{athlete.first_name}&apos;s record</h4>
        {isEditing ? (
          <AthleteForm athlete={athlete} submitLabel="Save" onSubmit={handleEdit} onCancel={() => setIsEditing(false)} />
        ) : (
          <>
            <p>
              Date of birth {athlete.dob ?? "–"} · Gender {athlete.gender ?? "–"} · Height {athlete.height ?? "–"}
            </p>
            <div className="button-row">
              <button type="button" onClick={() => setIsEditing(true)}>Edit</button>
              <button type="button" onClick={handleArchive}>{athlete.archived ? "Unarchive" : "Archive"}</button>
              <button type="button" onClick={handleExport}>Export data</button>
            </div>
            <p className="muted">
              The export includes your private notes. Take them out before passing it on if they
              shouldn&apos;t be seen.
            </p>
          </>
        )}
      </section>

      <section className="card">
        <h4>Delete {athlete.name}</h4>
        <p>
          Permanently deletes their profile, sessions and notes. Your programs stay. It cannot be
          undone, so export first, or archive to just hide them.
        </p>
        <form onSubmit={handleDelete}>
          <label>
            Type “{athlete.name}” to confirm
            <input value={confirmName} onChange={(e) => setConfirmName(e.target.value)} autoComplete="off" />
          </label>
          <button type="submit" className="danger" disabled={deleting || !isConfirmed}>
            {deleting ? "Deleting…" : "Delete athlete"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default Athlete;
