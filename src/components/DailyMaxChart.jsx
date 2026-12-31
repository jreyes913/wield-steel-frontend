// The progress report's chart for one exercise: the best estimated 1RM of each day.

import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import { getStrengthProgress } from "../api.js";
import { useUnit } from "../coach.js";
import { formatDate } from "../formHelpers.js";
import { withUnit } from "../units.js";
import "../chartSetup.js";

/**
 * @param {object} props
 * @param {number} props.athleteId
 * @param {import("../types.js").ExerciseRef} props.exercise
 */
function DailyMaxChart({ athleteId, exercise }) {
  const unit = useUnit();
  const [days, setDays] = useState(/** @type {import("../types.js").StrengthProgress["days"] | null} */ (null));
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const strength = await getStrengthProgress(athleteId, exercise.id);
        setDays(strength.days.filter((day) => day.daily_1rm !== null));
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [athleteId, exercise.id]);

  function renderChart() {
    if (error) return <p className="state state--error" role="alert">{error}</p>;
    if (days === null) return <p className="state">Loading…</p>;
    if (days.length === 0) return <p className="state">Not enough data to chart yet.</p>;
    return (
      <Line
        data={{
          labels: days.map((day) => formatDate(day.date)),
          datasets: [{ label: withUnit(`${exercise.name}: estimated 1RM`, unit), data: days.map((day) => day.daily_1rm) }],
        }}
      />
    );
  }

  return (
    <div className="chart">
      <h4>{exercise.name}</h4>
      {renderChart()}
    </div>
  );
}

export default DailyMaxChart;
