// Shown in place of the app while a change of unit is unfinished: some numbers are converted and
// some not, so nothing else is offered until it is done.

import { useEffect, useState } from "react";
import { changeWeightUnit } from "../api.js";

/** @param {{ to: "kg" | "lb", onDone: () => Promise<void> }} props */
function Converting({ to, onDone }) {
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    async function finish() {
      try {
        await changeWeightUnit({ to, convert: true });
        await onDone();
      } catch (err) {
        setError(err.message);
      }
    }
    finish();
    // onDone is new on every render; only a retry should run this again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, attempt]);

  return (
    <main className="page gate">
      {error ? (
        <>
          <p className="state state--error" role="alert">{error}</p>
          <button type="button" onClick={() => { setError(""); setAttempt(attempt + 1); }}>Try again</button>
        </>
      ) : (
        <p className="state" role="status">Converting your numbers to {to}. Keep this page open…</p>
      )}
    </main>
  );
}

export default Converting;
