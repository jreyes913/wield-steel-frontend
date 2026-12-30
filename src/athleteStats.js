// How the roster numbers are put into words. The backend works them out (src/roster.py there).

/** @typedef {import("./types.js").AthleteStats} AthleteStats */

/** @param {number} value  A percentage change. */
export function formatChange(value) {
  if (value > 0) return `up ${value}%`;
  if (value < 0) return `down ${Math.abs(value)}%`;
  return "no change";
}

/**
 * One sentence per flag, saying why the athlete needs attention.
 * @param {AthleteStats} stats
 * @returns {{ code: string, text: string }[]}
 */
export function flagReasons(stats) {
  return stats.flags.map((code) => {
    if (code === "inactive") {
      const days = stats.days_since_last;
      return { code, text: days === null ? "No session logged yet" : `No session in ${days} days` };
    }
    if (code === "declining") {
      return { code, text: `${stats.main_exercise.name} strength ${formatChange(stats.trend_pct)}` };
    }
    return { code, text: `Only ${stats.completion_pct}% of planned sets done` };
  });
}
