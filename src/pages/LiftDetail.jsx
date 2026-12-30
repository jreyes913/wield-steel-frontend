// One training session of one athlete: log what was performed, change its sets, and
// compare it with one of the athlete's past lifts. The athlete's name stays on screen.

import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getLift, updateLift, deleteLift } from "../api.js";
import ApplyProgramForm from "../components/ApplyProgramForm.jsx";
import CompareLiftPicker from "../components/CompareLiftPicker.jsx";
import HistoricalLiftPanel from "../components/HistoricalLiftPanel.jsx";
import LiftSetList from "../components/LiftSetList.jsx";
import NotesList from "../components/NotesList.jsx";
import SessionSummary from "../components/SessionSummary.jsx";
import SetsSummary from "../components/SetsSummary.jsx";
import { numberOrNull } from "../formHelpers.js";
import { useExercises } from "../useExercises.js";
import { useResults } from "../useResults.js";
import { useUnsavedWarning } from "../unsaved.js";

/** @typedef {import("../types.js").Lift} Lift */

/** Keyed by the lift, so nothing typed for one session can show up on another. */
function LiftDetail() {
  const { id, liftId } = useParams();
  return <Session key={`${id}/${liftId}`} athleteId={Number(id)} liftId={liftId} />;
}

/** @param {{ athleteId: number, liftId: string }} props */
function Session({ athleteId, liftId }) {
  const navigate = useNavigate();
  const [lift, setLift] = useState(/** @type {Lift | null} */ (null));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { exercises, muscleGroups } = useExercises(setError);

  // Fields for the "edit session" form.
  const [date, setDate] = useState("");
  const [bodyWeight, setBodyWeight] = useState(/** @type {string | number} */ (""));

  // Comparison with a past lift: null, or { liftId, lift } where lift is null while it loads.
  const [isPicking, setIsPicking] = useState(false);
  const [comparison, setComparison] = useState(
    /** @type {{ liftId: number, lift: Lift | null } | null} */ (null)
  );
  // Counts comparison requests, so a slow response for an older pick is ignored.
  const latestComparisonRequest = useRef(0);

  const results = useResults(lift, setLift, setError);
  const releaseWarning = useUnsavedWarning(results.needsSaving);

  const show = useCallback((loaded) => {
    // The address names the athlete too. Never show one athlete's lift under another.
    if (loaded.athlete_id !== athleteId) {
      setError("Lift not found");
      return;
    }
    setLift(loaded);
    setDate(loaded.date);
    setBodyWeight(loaded.body_weight ?? "");
  }, [athleteId]);

  // Child components call this after every successful change.
  const loadLift = useCallback(async () => {
    setError("");
    try {
      show(await getLift(liftId));
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }, [liftId, show]);

  useEffect(() => {
    loadLift();
  }, [loadLift]);

  async function handleSaveLift(event) {
    event.preventDefault();
    try {
      await updateLift(liftId, { date: date, body_weight: numberOrNull(String(bodyWeight)) });
      await loadLift();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteLift() {
    // The backend deletes all the lift's sets and subsets too.
    if (!window.confirm(`Delete ${lift.athlete.name}'s session on ${lift.date} and all of its sets?`)) {
      return;
    }
    try {
      await deleteLift(liftId);
      releaseWarning();
      navigate(`/athletes/${athleteId}`);
    } catch (err) {
      setError(err.message);
    }
  }

  /** @param {number} pastLiftId */
  async function loadComparison(pastLiftId) {
    const requestNumber = ++latestComparisonRequest.current;
    setIsPicking(false);
    setComparison({ liftId: pastLiftId, lift: null });
    try {
      const pastLift = await getLift(pastLiftId);
      if (requestNumber === latestComparisonRequest.current) {
        setComparison({ liftId: pastLiftId, lift: pastLift });
      }
    } catch (err) {
      if (requestNumber === latestComparisonRequest.current) {
        setComparison(null);
        setError(err.message);
      }
    }
  }

  function handleRemoveComparison() {
    latestComparisonRequest.current++;
    setComparison(null);
    setIsPicking(false);
  }

  if (loading) {
    return <p className="state">Loading…</p>;
  }
  // The lift failed to load (for example a 404), so there is nothing else to show.
  if (!lift) {
    return (
      <div>
        <p className="state state--error" role="alert">{error}</p>
        <Link className="back-link" to={`/athletes/${athleteId}`}>Back to the athlete</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="athlete-banner">
        <span className="athlete-banner-name">{lift.athlete.name}</span>
        <span>
          {lift.date}
          {lift.program_day_name ? ` · ${lift.program_name}: ${lift.program_day_name}` : ""}
        </span>
      </div>

      <div className="lift-toolbar">
        <Link className="back-link" to={`/athletes/${athleteId}`}>← Back to athlete</Link>
        {!isPicking && !comparison && (
          <button type="button" onClick={() => setIsPicking(true)}>Compare with a past lift</button>
        )}
      </div>

      {isPicking && (
        <CompareLiftPicker
          currentLift={lift}
          selectedLiftId={comparison?.liftId}
          onPick={loadComparison}
          onCancel={() => setIsPicking(false)}
          onError={setError}
        />
      )}

      {/* The current lift always stays in the same place in this tree, so opening
          or closing the comparison never resets what is being typed into it. */}
      <div className={comparison ? "lift-layout lift-layout--comparing" : "lift-layout"}>
        {comparison && (
          <HistoricalLiftPanel
            lift={comparison.lift}
            onChangeDate={() => setIsPicking(true)}
            onRemove={handleRemoveComparison}
          />
        )}

        <section className="lift-current">
          {/* The banner above already shows this; the heading is for screen readers. */}
          <h1 className="visually-hidden">{lift.athlete.name}: {lift.date}</h1>

          <SetsSummary sets={lift.sets} exercises={exercises} />
          <LiftSetList
            lift={lift}
            results={results}
            exercises={exercises}
            muscleGroups={muscleGroups}
            onChanged={loadLift}
            onError={setError}
          />

          {/* Stays at the bottom of the screen while there is anything to save. */}
          {(results.unsavedCount > 0 || error) && (
            <div className="save-bar">
              {error && <p className="state state--error" role="alert">{error}</p>}
              {results.unsavedCount > 0 && (
                <div className="save-bar-row">
                  <span>{results.unsavedCount} not saved</span>
                  <button
                    type="button"
                    className="primary"
                    disabled={results.saving}
                    onClick={() => results.save()}
                  >
                    {results.saving ? "Saving…" : "Save all"}
                  </button>
                </div>
              )}
            </div>
          )}

          <SessionSummary lift={lift} />
          <NotesList athleteId={athleteId} liftId={lift.id} />
          <ApplyProgramForm lift={lift} onApplied={show} onError={setError} />

          <form onSubmit={handleSaveLift} className="card">
            <h4>Edit session</h4>
            <label>
              Date
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </label>
            <label>
              Body weight (whole number, optional)
              <input
                type="number"
                step="1"
                min="0"
                inputMode="numeric"
                value={bodyWeight}
                onChange={(e) => setBodyWeight(e.target.value)}
              />
            </label>
            <div className="button-row">
              <button type="submit" className="secondary">Save date and weight</button>
              <button type="button" className="danger" onClick={handleDeleteLift}>Delete session</button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default LiftDetail;
