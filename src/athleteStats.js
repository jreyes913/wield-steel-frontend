// The roster flag, put into words. The backend works it out (src/roster.py there).

/** @typedef {import("./types.js").AthleteStats} AthleteStats */

/**
 * One sentence per flag, saying why the athlete needs attention.
 * @param {AthleteStats} stats
 * @returns {{ code: string, text: string }[]}
 */
export function flagReasons(stats) {
  // A backend from before the other flags were removed still sends them.
  return stats.flags
    .filter((code) => code === "inactive")
    .map((code) => {
      const days = stats.days_since_last;
      return { code, text: days === null ? "No session logged yet" : `No session in ${days} days` };
    });
}
