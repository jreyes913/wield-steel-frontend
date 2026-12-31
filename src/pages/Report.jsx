// The progress report: what the coach shows an athlete, on screen or on paper. It has
// their charts, recent bests and completion, and deliberately nothing else: no notes,
// no flags, no other athletes and no app navigation. It doesn't even load notes.

import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getAthlete } from "../api.js";
import BodyWeightChart from "../components/BodyWeightChart.jsx";
import DailyMaxChart from "../components/DailyMaxChart.jsx";
import LoadError from "../components/LoadError.jsx";
import { useUnit } from "../coach.js";
import { formatDate, todayAsDateString } from "../formHelpers.js";
import { amount } from "../units.js";
import { usePageTitle } from "../usePageTitle.js";

/** How many of the most-trained exercises get a chart. */
const CHARTED = 3;

/** Keyed by the athlete, like the athlete page. */
function Report() {
  const { id } = useParams();
  return <ReportPage key={id} id={Number(id)} />;
}

/** @param {{ id: number }} props */
function ReportPage({ id }) {
  const unit = useUnit();
  const [athlete, setAthlete] = useState(/** @type {import("../types.js").AthleteDetail | null} */ (null));
  const [error, setError] = useState("");

  usePageTitle(athlete ? `${athlete.name}, progress report` : undefined);

  const load = useCallback(async () => {
    setError("");
    try {
      setAthlete(await getAthlete(id, todayAsDateString()));
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return <LoadError message={error} onRetry={load} backTo={`/athletes/${id}`} backLabel="Back to the athlete" />;
  }
  if (!athlete) {
    return <p className="state">Loading…</p>;
  }

  const bests = athlete.recent_bests;
  const { completion_pct, performed_sets, planned_sets } = athlete.stats;

  return (
    <div className="report">
      <div className="report-actions">
        <Link className="back-link" to={`/athletes/${id}`}>← Back</Link>
        <button type="button" onClick={() => window.print()}>Print</button>
      </div>
      <h1>{athlete.name}</h1>
      <p>Progress report · {formatDate(todayAsDateString())}</p>

      {completion_pct !== null && (
        <section className="card">
          <h4>Completion, last 28 days</h4>
          <p className="report-figure">{completion_pct}%</p>
          <p>{performed_sets} of {planned_sets} planned sets done in the sessions logged.</p>
        </section>
      )}

      <section className="card">
        <h4>Recent bests, last 8 weeks</h4>
        <p>Estimated 1RM is the most you could probably lift once, worked out from your sets.</p>
        {bests.length === 0 ? (
          <p>No sessions in the last 8 weeks.</p>
        ) : (
          <table className="data-table data-table--compact">
            <thead>
              <tr><th>Exercise</th><th className="num">Heaviest set</th><th className="num">Estimated 1RM</th></tr>
            </thead>
            <tbody>
              {bests.map((best) => (
                <tr key={best.exercise.id}>
                  <td>{best.exercise.name}</td>
                  <td className="num">
                    {best.top_weight === null ? "–" : `${amount(best.top_weight, unit)} × ${best.top_reps}`}
                  </td>
                  <td className="num">{amount(best.best_e1rm, unit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {bests.slice(0, CHARTED).map((best) => (
        <DailyMaxChart key={best.exercise.id} athleteId={id} exercise={best.exercise} />
      ))}
      <BodyWeightChart athleteId={id} />
    </div>
  );
}

export default Report;
