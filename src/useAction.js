// Runs one change at a time. A second click while the first is still being sent does
// nothing, so it can't add the same thing twice.

import { useRef, useState } from "react";

/**
 * @param {import("./types.js").OnError} onError  Given "" when an action starts, then its message if it fails.
 */
export function useAction(onError) {
  // The ref stops a second click that lands before the button has been drawn disabled.
  const running = useRef(false);
  const [busy, setBusy] = useState(false);

  /** @param {() => Promise<unknown>} action @returns {Promise<boolean>} Whether it worked. */
  async function run(action) {
    if (running.current) return false;
    running.current = true;
    setBusy(true);
    onError("");
    try {
      await action();
      return true;
    } catch (err) {
      onError(err.message);
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  return { busy, run };
}
