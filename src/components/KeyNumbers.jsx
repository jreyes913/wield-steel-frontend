// When the athlete last trained.

import { formatDate } from "../formHelpers.js";

/** @param {{ stats: import("../types.js").AthleteStats }} props */
function KeyNumbers({ stats }) {
  return <p>Last session: {stats.last_session ? formatDate(stats.last_session) : "never"}</p>;
}

export default KeyNumbers;
