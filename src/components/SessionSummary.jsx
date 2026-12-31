// Planned against performed, one table per exercise, from what is saved on the lift.
// Shown once a planned session has something recorded.

import { useUnit } from "../coach.js";
import { describeSet, outcome } from "../sessionEntry.js";

/** @param {{ lift: import("../types.js").Lift }} props */
function SessionSummary({ lift }) {
  const unit = useUnit();
  const exercises = new Map();
  let performed = false;
  for (const set of lift.sets) {
    for (const subset of set.subsets) {
      if (subset.reps !== null) performed = true;
      if (subset.target_reps === null) continue;
      if (!exercises.has(subset.exercise.id)) {
        exercises.set(subset.exercise.id, { name: subset.exercise.name, rows: [] });
      }
      exercises.get(subset.exercise.id).rows.push({ subset, set: set.position, result: outcome(subset) });
    }
  }
  if (!performed || exercises.size === 0) return null;

  return (
    <section className="card">
      <h4>Planned and performed</h4>
      {[...exercises.entries()].map(([id, { name, rows }]) => {
        const done = rows.filter((row) => row.result.status !== "skipped").length;
        const missed = rows.filter((row) => row.result.status === "missed").length;
        return (
          <div key={id} className="summary-exercise">
            <h5>{name}</h5>
            <p>
              {done} of {rows.length} planned sets done
              {missed > 0 ? `, ${missed} short of the target reps` : ""}.
            </p>
            <table className="data-table data-table--compact">
              <thead>
                <tr><th>Set</th><th>Planned</th><th>Did</th><th>Result</th></tr>
              </thead>
              <tbody>
                {rows.map(({ subset, set, result }) => (
                  <tr key={subset.id}>
                    <td>{set}</td>
                    <td>{describeSet({ reps: subset.target_reps, rir: subset.target_rir, weight: subset.target_weight }, unit)}</td>
                    <td>{subset.reps === null ? "–" : describeSet(subset, unit)}</td>
                    <td className={`summary-${result.status}`}>{result.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </section>
  );
}

export default SessionSummary;
