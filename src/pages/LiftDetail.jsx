// One training session of one athlete: log what was performed, change its sets, and
// compare it with one of the athlete's past lifts. The athlete's name stays on screen.

import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getLift, deleteLift } from "../api.js";
import ApplyProgramForm from "../components/ApplyProgramForm.jsx";
import CompareLiftPicker from "../components/CompareLiftPicker.jsx";
import HistoricalLiftPanel from "../components/HistoricalLiftPanel.jsx";
import LiftSetList from "../components/LiftSetList.jsx";
import LoadError from "../components/LoadError.jsx";
import NotesList from "../components/NotesList.jsx";
import SessionForm from "../components/SessionForm.jsx";
import SessionSummary from "../components/SessionSummary.jsx";
import SetsSummary from "../components/SetsSummary.jsx";
import { formatDate } from "../formHelpers.js";
import { useExercises } from "../useExercises.js";
import { usePageTitle } from "../usePageTitle.js";
import { useResults } from "../useResults.js";
import { offerUndo, useDataChange } from "../undo.js";
import { clearUnsaved, confirmLosingTyped, hasUnsavedBesides, useUnsaved } from "../unsaved.js";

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

  // Comparison with a past lift: null, or { liftId, lift } where lift is null while it loads.
  const [isPicking, setIsPicking] = useState(false);
  const [comparison, setComparison] = useState(
    /** @type {{ liftId: number, lift: Lift | null } | null} */ (null)
  );
  // Counts comparison requests, so a slow response for an older pick is ignored.
  const latestComparisonRequest = useRef(0);

  const results = useResults(lift, setLift, setError);
  const resultsForm = useUnsaved(results.needsSaving);
  usePageTitle(lift ? `${lift.athlete.name}, ${formatDate(lift.date)}` : undefined);

  const show = useCallback((loaded) => {
    // The address names the athlete too. Never show one athlete's lift under another.
    if (loaded.athlete_id !== athleteId) {
      setError("We couldn't find that session. It may have been deleted, or the link may be wrong.");
      return;
    }
    setLift(loaded);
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
  useDataChange(loadLift);

  async function handleDeleteLift() {
    // The backend deletes all the lift's sets and subsets too.
    // A typed set, note or date would go with the page.
    if ((results.hasTyped() || hasUnsavedBesides(resultsForm)) && !confirmLosingTyped()) return;
    try {
      const { undo_id } = await deleteLift(liftId);
      offerUndo(undo_id, `${lift.athlete.name}'s session on ${formatDate(lift.date)}`);
      clearUnsaved();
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
      <LoadError
        message={error}
        onRetry={() => { setLoading(true); loadLift(); }}
        backTo={`/athletes/${athleteId}`}
        backLabel="Back to the athlete"
      />
    );
  }

  return (
    <div>
      <div className="athlete-banner">
        <span className="athlete-banner-name">{lift.athlete.name}</span>
        <span>
          {formatDate(lift.date)}
          {lift.program_day_name ? ` · ${lift.program_name}: ${lift.program_day_name}` : ""}
        </span>
      </div>

      <div className="lift-toolbar">
        <Link className="back-link" to={`/athletes/${athleteId}`}>← Back to athlete</Link>
        {!isPicking && !comparison && (
          <button type="button" onClick={() => setIsPicking(true)}>Compare with a past session</button>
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
          <h1 className="visually-hidden">{lift.athlete.name}: {formatDate(lift.date)}</h1>

          <SetsSummary sets={lift.sets} exercises={exercises} />
          <LiftSetList
            lift={lift}
            results={results}
            exercises={exercises}
            muscleGroups={muscleGroups}
            onChanged={loadLift}
            onError={setError}
          />

          {/* Stays at the bottom of the screen while there is anything to save, then says it was. */}
          {(results.unsavedCount > 0 || results.saved || error) && (
            <div className="save-bar">
              {error && <p className="state state--error" role="alert">{error}</p>}
              <div className="save-bar-row">
                <span role="status">
                  {results.unsavedCount > 0
                    ? `${results.unsavedCount} ${results.unsavedCount === 1 ? "exercise" : "exercises"} not saved`
                    : results.saved && <span className="success">✓ All sets saved</span>}
                </span>
                {results.unsavedCount > 0 && (
                  <button
                    type="button"
                    className="primary"
                    disabled={results.saving}
                    onClick={() => results.save()}
                  >
                    {results.saving ? "Saving…" : "Save all"}
                  </button>
                )}
              </div>
            </div>
          )}

          <SessionSummary lift={lift} />
          <NotesList athleteId={athleteId} liftId={lift.id} />
          <ApplyProgramForm lift={lift} onApplied={show} onError={setError} />

          <SessionForm lift={lift} onChanged={loadLift} onDelete={handleDeleteLift} />
        </section>
      </div>
    </div>
  );
}

export default LiftDetail;
