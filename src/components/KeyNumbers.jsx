// An athlete's headline numbers, each under its label.

import { formatChange } from "../athleteStats.js";
import { formatDate } from "../formHelpers.js";

/** @param {{ stats: import("../types.js").AthleteStats }} props */
function KeyNumbers({ stats }) {
  const numbers = [
    ["Last session", stats.last_session ? formatDate(stats.last_session) : "Never"],
    ["Sessions in 7 days", stats.sessions_7d],
    [
      stats.main_exercise ? `${stats.main_exercise.name} trend` : "Strength trend",
      stats.trend_pct === null ? "Not enough data" : formatChange(stats.trend_pct),
    ],
    [
      "Plan done, 28 days",
      stats.completion_pct === null ? "No planned sets" : `${stats.completion_pct}%`,
    ],
  ];
  return (
    <dl className="key-numbers">
      {numbers.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default KeyNumbers;
