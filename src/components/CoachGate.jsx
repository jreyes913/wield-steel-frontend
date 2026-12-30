// Only coaches can use the app. Athletes may still hold a sign-in from before, so the
// backend is asked who this is before any page is shown.

import { useEffect, useState } from "react";
import { getMe } from "../api.js";

/** @param {{ signOut?: () => void, children: import("react").ReactNode }} props */
function CoachGate({ signOut, children }) {
  // "checking", "ok", or { message, canRetry }.
  const [state, setState] = useState(/** @type {string | { message: string, canRetry: boolean }} */ ("checking"));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    async function check() {
      try {
        await getMe();
        setState("ok");
      } catch (err) {
        setState({ message: err.message, canRetry: err.status !== 403 });
      }
    }
    check();
  }, [attempt]);

  if (state === "ok") return children;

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
