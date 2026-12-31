// Line chart of one athlete's body weight over time.

import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import { getBodyWeightProgress } from "../api.js";
import { useUnit } from "../coach.js";
import { formatDate } from "../formHelpers.js";
import { useDataChange } from "../undo.js";
import { withUnit } from "../units.js";
import "../chartSetup.js";

/** @typedef {import("../types.js").BodyWeightPoint} BodyWeightPoint */

/** @param {{ athleteId: number }} props */
function BodyWeightChart({ athleteId }) {
  const unit = useUnit();
  // Counts deletes and restores, which can add or remove points.
  const [changes, setChanges] = useState(0);
  useDataChange(() => setChanges((n) => n + 1), ["deleted", "restored"]);
  const [points, setPoints] = useState(/** @type {BodyWeightPoint[]} */ ([]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPoints() {
      setError("");
      try {
        setPoints(await getBodyWeightProgress(athleteId));
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    }
    loadPoints();
  }, [athleteId, changes]);

  const chartData = {
    labels: points.map((point) => formatDate(point.date)),
    datasets: [
      {
        label: withUnit("Body weight", unit),
        data: points.map((point) => point.body_weight),
      },
    ],
  };

  return (
    <div className="chart">
      <h4>Body weight</h4>
      {error && <p className="state state--error" role="alert">{error}</p>}
      {loading && <p className="state">Loading…</p>}
      {!loading && !error && points.length === 0 && (
        <p className="state">No body weight logged yet. Add it when you start a session.</p>
      )}
      {points.length > 0 && <Line data={chartData} />}
    </div>
  );
}

export default BodyWeightChart;
