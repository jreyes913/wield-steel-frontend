// Line chart of one athlete's body weight over time.

import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import { getBodyWeightProgress } from "../api.js";
import "../chartSetup.js";

/** @typedef {import("../types.js").BodyWeightPoint} BodyWeightPoint */

/** @param {{ athleteId: number }} props */
function BodyWeightChart({ athleteId }) {
  const [points, setPoints] = useState(/** @type {BodyWeightPoint[]} */ ([]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPoints() {
      setError("");
      try {
        const loadedPoints = await getBodyWeightProgress(athleteId);
        // Lifts logged without a body weight come back as null; there is nothing to plot.
        setPoints(loadedPoints.filter((point) => point.body_weight !== null));
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    }
    loadPoints();
  }, [athleteId]);

  if (loading) {
    return <p className="state">Loading…</p>;
  }

  const chartData = {
    labels: points.map((point) => point.date),
    datasets: [
      {
        label: "Body weight",
        data: points.map((point) => point.body_weight),
      },
    ],
  };

  return (
    <div className="chart">
      <h4>Body weight</h4>
      {error && <p className="state state--error" role="alert">{error}</p>}
      {points.length === 0 ? <p className="state">No body weight logged yet.</p> : <Line data={chartData} />}
    </div>
  );
}

export default BodyWeightChart;
