// Warns before unsaved entries are lost: on following a link or using Back (the router),
// on closing or reloading the tab (the browser), and on Sign out (NavBar asks hasUnsaved()).

import { useCallback, useEffect, useRef } from "react";
import { useBlocker } from "react-router-dom";

export const LEAVE_MESSAGE = "You have entries that aren't saved. Leave and lose them?";

let unsaved = false;

/** Whether the page on screen has unsaved entries. */
export const hasUnsaved = () => unsaved;

/**
 * @param {boolean} dirty  Whether there is something to lose right now.
 * @returns {() => void}  Call before navigating away on purpose (such as after a delete).
 */
export function useUnsavedWarning(dirty) {
  const dirtyRef = useRef(dirty);

  useEffect(() => {
    dirtyRef.current = dirty;
    unsaved = dirty;
    if (!dirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      unsaved = false;
    };
  }, [dirty]);

  const blocker = useBlocker(
    useCallback(
      ({ currentLocation, nextLocation }) =>
        dirtyRef.current && currentLocation.pathname !== nextLocation.pathname,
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

  return useCallback(() => {
    dirtyRef.current = false;
    unsaved = false;
  }, []);
}
