// Only coaches can use the app. Athletes may still hold a sign-in from before, so the
// backend is asked who this is before any page is shown. The answer is shared with the pages
// (see coach.js).

import { useEffect, useState } from "react";
import Converting from "./Converting.jsx";
import { getMe, setScreenUnit } from "../api.js";
import { CoachContext } from "../coach.js";

/** @param {{ signOut?: () => void, children: import("react").ReactNode }} props */
function CoachGate({ signOut, children }) {
  // "checking", "ok", or { message, canRetry }.
  const [state, setState] = useState(/** @type {string | { message: string, canRetry: boolean }} */ ("checking"));
  const [attempt, setAttempt] = useState(0);
  const [coach, setCoach] = useState(/** @type {import("../types.js").Coach | null} */ (null));

  useEffect(() => {
    async function check() {
      try {
        setCoach(await getMe());
        setState("ok");
      } catch (err) {
        setState({ message: err.message, canRetry: err.status !== 403 });
      }
    }
    check();
  }, [attempt]);

  useEffect(() => {
    setScreenUnit(coach?.weight_unit ?? null);
  }, [coach]);

  // A change of unit that stopped partway is finished before anything is shown.
  if (state === "ok" && coach?.converting) {
    return <Converting to={coach.converting} onDone={async () => setCoach(await getMe())} />;
  }

  if (state === "ok") {
    return <CoachContext.Provider value={{ coach, setCoach }}>{children}</CoachContext.Provider>;
  }

  return (
    <main className="page gate">
      {state === "checking" || typeof state === "string" ? (
        <p className="state">Loading…</p>
      ) : (
        <>
          <p className="state state--error" role="alert">{state.message}</p>
          <div className="button-row">
            {state.canRetry && (
              <button type="button" onClick={() => { setState("checking"); setAttempt(attempt + 1); }}>
                Try again
              </button>
            )}
            <button type="button" className="primary" onClick={signOut}>Sign out</button>
          </div>
        </>
      )}
    </main>
  );
}

export default CoachGate;
