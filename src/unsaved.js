// Warns before unsaved entries are lost: on following a link or using Back (the router),
// on closing or reloading the tab (the browser), and on Sign out (NavBar calls confirmLeave()).
// Any form can say it has something unsaved with useUnsaved(); the one guard is in App.jsx,
// because the router allows only one blocker at a time.

import { useCallback, useEffect, useId } from "react";
import { useBlocker } from "react-router-dom";

const LEAVE_MESSAGE = "You have entries that aren't saved. Leave and lose them?";

/** The forms on screen that have something unsaved. */
const sources = new Set();

const warn = (event) => event.preventDefault();

function mark(id, dirty) {
  if (dirty) sources.add(id);
  else sources.delete(id);
  // Only listen while there is something to lose: the listener slows the browser's Back.
  if (sources.size > 0) window.addEventListener("beforeunload", warn);
  else window.removeEventListener("beforeunload", warn);
}

/** Asks before unsaved entries are lost. True when there are none, or the coach agrees. */
export const confirmLeave = () => sources.size === 0 || window.confirm(LEAVE_MESSAGE);

/** Call before navigating away on purpose, such as after a save or a delete. */
export function clearUnsaved() {
  for (const id of [...sources]) mark(id, false);
}

/** @param {boolean} dirty  Whether this form has something to lose right now. */
export function useUnsaved(dirty) {
  const id = useId();
  useEffect(() => {
    mark(id, dirty);
    return () => mark(id, false);
  }, [id, dirty]);
}

/** Used once, around the pages. */
export function useUnsavedGuard() {
  const blocker = useBlocker(
    useCallback(
      ({ currentLocation, nextLocation }) =>
        sources.size > 0 && currentLocation.pathname !== nextLocation.pathname,
      []
    )
  );

  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (window.confirm(LEAVE_MESSAGE)) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [blocker]);
}
