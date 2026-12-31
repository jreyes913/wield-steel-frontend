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
import LoadError from "../components/LoadError.jsx";
import LogSession from "../components/LogSession.jsx";
import NotesList from "../components/NotesList.jsx";
import PageError from "../components/PageError.jsx";
import SavedNote from "../components/SavedNote.jsx";
import StrengthChart from "../components/StrengthChart.jsx";
import { flagReasons } from "../athleteStats.js";
import { useUnit } from "../coach.js";
import { downloadJson, formatDate, formatWeight, todayAsDateString } from "../formHelpers.js";
import { dismissUndo, offerUndo, useDataChange } from "../undo.js";
import { clearUnsaved, confirmLeave } from "../unsaved.js";
import { amount, heightUnit, withUnit } from "../units.js";
import { useAction } from "../useAction.js";
import { useExercises } from "../useExercises.js";
import { usePageTitle } from "../usePageTitle.js";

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
  const unit = useUnit();
  const [athlete, setAthlete] = useState(/** @type {AthleteDetail | null} */ (null));
  const [lifts, setLifts] = useState(/** @type {LiftSummary[]} */ ([]));
  const [programs, setPrograms] = useState(/** @type {AthleteProgram[]} */ ([]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [confirmName, setConfirmName] = useState("");
  const [deleting, setDeleting] = useState(false);
  // What the last button in the record section did, once it has worked.
  const [done, setDone] = useState("");
  const { busy, run } = useAction(setError);
  usePageTitle(athlete?.name);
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
  useDataChange(load);

  async function handleEdit(fields) {
    await updateAthlete(id, fields);
    setIsEditing(false);
    setDone("Saved");
    await load();
  }

  async function handleArchive() {
    const archived = !athlete.archived;
    setDone("");
    const worked = await run(async () => {
      await updateAthlete(id, { archived });
      await load();
    });
    if (worked) {
      setDone(archived ? "Archived. Nothing was deleted; press Unarchive to bring them back." : "Back on the Athletes list");
    }
  }

  async function handleExport() {
    setDone("");
    if (await run(async () => downloadJson(await exportAthlete(id), `athlete-${id}.json`))) setDone("Downloaded");
  }

  function handleDeleteLift(lift) {
    run(async () => {
      const { undo_id } = await deleteLift(lift.id);
      offerUndo(undo_id, `${athlete.name}'s session on ${formatDate(lift.date)}`);
      await load();
    });
  }

  async function handleDelete(event) {
    event.preventDefault();
    if (deleting || !confirmLeave()) return;
    setError("");
    setDeleting(true);
    try {
      await deleteAthlete(id, confirmName.trim());
      // Anything of theirs that could have been restored has been erased with them.
      dismissUndo();
      clearUnsaved();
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
      <LoadError
        message={error}
        onRetry={() => { setLoading(true); load(); }}
        backTo="/"
        backLabel="Back to athletes"
      />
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
      {athlete.archived && <p className="notice">Archived: hidden from the Athletes list. Nothing was deleted.</p>}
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
        <Link className="button-link" to={`/athletes/${id}/report`}>Progress report to show {athlete.first_name}</Link>{" "}
        <Link className="button-link" to={`/export?athlete=${id}`}>Excel training data</Link>
      </p>

      <BodyWeightChart athleteId={id} />
      <StrengthChart athleteId={id} exercises={exercises} muscleGroups={muscleGroups} mainExerciseId={athlete.stats.main_exercise?.id} />

      <h4>Past sessions</h4>
      {lifts.length === 0 ? (
        <p className="state">No sessions yet. Start the first one under Log a session, at the top of this page.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table data-table--compact">
            <thead>
              <tr><th>Date</th><th>Program day</th><th className="num">{withUnit("Body weight", unit)}</th><th><span className="visually-hidden">Actions</span></th></tr>
            </thead>
            <tbody>
              {lifts.map((lift) => (
                <tr key={lift.id}>
                  <td><Link className="row-link" to={`/athletes/${id}/lifts/${lift.id}`}>{formatDate(lift.date)}</Link></td>
                  <td>{lift.program_day_name ?? "–"}</td>
                  <td className="num">{formatWeight(lift.body_weight)}</td>
                  <td className="actions">
                    <button type="button" className="danger" aria-label={`Delete session on ${formatDate(lift.date)}`} disabled={busy} onClick={() => handleDeleteLift(lift)}>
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
              Date of birth {athlete.dob ? formatDate(athlete.dob) : "–"} · Gender {athlete.gender ?? "–"} · Height {amount(athlete.height, heightUnit(unit))}
            </p>
            <div className="button-row">
              <button type="button" onClick={() => { setDone(""); setIsEditing(true); }}>Edit</button>
              <button type="button" disabled={busy} onClick={handleArchive}>{athlete.archived ? "Unarchive" : "Archive"}</button>
              <button type="button" disabled={busy} onClick={handleExport}>Download data</button>
            </div>
            <p><SavedNote show={done !== ""}>{done}</SavedNote></p>
            <p className="muted">
              Archive hides {athlete.first_name} from the Athletes list and keeps everything; you can undo it
              any time. The download includes your private notes. Take them out before passing it on
              if they shouldn&apos;t be seen.
            </p>
          </>
        )}
      </section>

      <section className="card">
        <h4>Delete {athlete.name}</h4>
        <p>
          Permanently deletes their profile, sessions and notes. Your programs stay. It cannot be
          undone, so download their data first, or archive to just hide them.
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

      <PageError message={error} />
    </div>
  );
}

export default Athlete;
