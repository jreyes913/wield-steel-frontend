// Line chart of one exercise's strength metric over time, for one athlete.

import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import { getStrengthProgress } from "../api.js";
import ExerciseSelect from "./ExerciseSelect.jsx";
import { METRIC_HELP } from "../glossary.js";
import { useUnit } from "../coach.js";
import { formatDate } from "../formHelpers.js";
import { useDataChange } from "../undo.js";
import { withUnit } from "../units.js";
import "../chartSetup.js";

/** @typedef {import("../types.js").StrengthProgress} StrengthProgress */

// The metrics that are weights, so carry the coach's unit. The others are ratios or scores.
const WEIGHTS = ["weight", "e1rm", "daily_1rm"];

// Metric name (what the backend calls it) -> text shown in the dropdown.
const METRIC_LABELS = {
  weight: "Weight",
  e1rm: "Estimated 1RM (per set)",
  intensity: "Intensity",
  load: "Load",
  volume: "Volume",
  daily_1rm: "Daily 1RM",
};

/**
 * @param {object} props
 * @param {number} props.athleteId
 * @param {import("../types.js").Exercise[]} props.exercises
 * @param {import("../types.js").MuscleGroup[]} props.muscleGroups
 * @param {number} [props.mainExerciseId]  Shown first, so the chart doesn't start empty.
 */
function StrengthChart({ athleteId, exercises, muscleGroups, mainExerciseId }) {
  const unit = useUnit();
  const [changes, setChanges] = useState(0);
  useDataChange(() => setChanges((n) => n + 1), ["deleted", "restored"]);
  const [selectedExerciseId, setSelectedExerciseId] = useState(String(mainExerciseId ?? ""));
  const [selectedMetric, setSelectedMetric] = useState("daily_1rm");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [strength, setStrength] = useState(/** @type {StrengthProgress | null} */ (null));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Reload whenever the exercise or date range changes. Changing the metric needs no
  // reload, because the response already holds every metric.
  useEffect(() => {
    async function loadStrength() {
      if (selectedExerciseId === "") {
        setStrength(null);
        return;
      }
      setLoading(true);
      setError("");
      try {
        setStrength(await getStrengthProgress(athleteId, selectedExerciseId, startDate, endDate));
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    }
    loadStrength();
  }, [athleteId, selectedExerciseId, startDate, endDate, changes]);

  // Works out which points to plot for the chosen metric.
  // daily_1rm is the only metric that is one value per day, so it comes from `days`.
  // All the others are per set, so they come from `sets`.
  function buildPoints() {
    if (selectedMetric === "daily_1rm") {
      return strength.days.map((day) => ({ label: formatDate(day.date), value: day.daily_1rm }));
    }
    return strength.sets.map((set) => ({
      label: `${formatDate(set.date)} (set ${set.set_position})`,
      value: set[selectedMetric],
    }));
  }

  function renderChart() {
    if (loading) {
      return <p className="state">Loading…</p>;
    }
    if (error) return null;
    if (!strength) {
      return <p className="state">Choose an exercise to see its progress.</p>;
    }
    // A metric is null when no set that day qualified; skip those points.
    const points = buildPoints().filter((point) => point.value !== null);
    if (points.length === 0) {
      return <p className="state">Nothing to chart for this exercise yet. Try another metric, or log sets with reps, RIR and weight.</p>;
    }
    const chartData = {
      labels: points.map((point) => point.label),
      datasets: [
        {
          label: withUnit(
            `${strength.exercise.name}: ${METRIC_LABELS[selectedMetric]}`,
            WEIGHTS.includes(selectedMetric) ? unit : null
          ),
          data: points.map((point) => point.value),
        },
      ],
    };
    return <Line data={chartData} />;
  }

  return (
    <div className="chart">
      <h4>Strength</h4>
      {error && <p className="state state--error" role="alert">{error}</p>}

      <form onSubmit={(event) => event.preventDefault()}>
        <div className="field">
          <span aria-hidden="true">Exercise</span>
          <ExerciseSelect
            exercises={exercises}
            muscleGroups={muscleGroups}
            value={selectedExerciseId}
            onChange={setSelectedExerciseId}
          />
        </div>
        <label>
          Metric
          <select value={selectedMetric} onChange={(e) => setSelectedMetric(e.target.value)}>
            {Object.entries(METRIC_LABELS).map(([metric, label]) => (
              <option key={metric} value={metric}>{label}</option>
            ))}
          </select>
        </label>
        <p className="metric-help">{METRIC_HELP[selectedMetric]}</p>
        <label>
          Start date (optional)
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </label>
        <label>
          End date (optional)
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </label>
      </form>

      {renderChart()}
    </div>
  );
}

export default StrengthChart;
