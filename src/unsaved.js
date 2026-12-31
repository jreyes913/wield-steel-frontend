// Warns before unsaved entries are lost: on following a link or using Back (the router),
// on closing or reloading the tab (the browser), and on Sign out (NavBar calls confirmLeave()).
// Any form can say it has something unsaved with useUnsaved(); the one guard is in App.jsx,
// because the router allows only one blocker at a time.

import { createContext, createElement, useCallback, useContext, useEffect, useId } from "react";
import { useBlocker } from "react-router-dom";

const LEAVE_MESSAGE = "You have entries that aren't saved. Leave and lose them?";

/** The forms on screen that have something unsaved, with the named parts of the page each is in. */
const sources = new Map();

const Scope = createContext("/");

const warn = (event) => event.preventDefault();

function mark(id, dirty, scope) {
  if (dirty) sources.set(id, scope);
  else sources.delete(id);
  // Only listen while there is something to lose: the listener slows the browser's Back.
  if (sources.size > 0) window.addEventListener("beforeunload", warn);
  else window.removeEventListener("beforeunload", warn);
}

/** Asks before unsaved entries are lost. True when there are none, or the coach agrees. */
export const confirmLeave = () => sources.size === 0 || window.confirm(LEAVE_MESSAGE);

/** Call before navigating away on purpose, such as after a save or a delete. */
export function clearUnsaved() {
  for (const id of [...sources.keys()]) mark(id, false);
}

/**
 * Names a part of the page, so that a delete can ask about what is unsaved inside it.
 * @param {{ name: string, children: import("react").ReactNode }} props
 */
export function UnsavedScope({ name, children }) {
  const outer = useContext(Scope);
  return createElement(Scope.Provider, { value: `${outer}${name}/` }, children);
}

/** Whether any form inside the named part has something unsaved. */
export const hasUnsavedIn = (name) => [...sources.values()].some((scope) => scope.includes(`/${name}/`));

/** Whether any form other than this one has. */
export const hasUnsavedBesides = (id) => [...sources.keys()].some((source) => source !== id);

/** Asked before a delete that would lose typed entries, which undo can't bring back. */
export const confirmLosingTyped = () =>
  window.confirm("You've typed something here that isn't saved. Undo can't bring that back. Delete anyway?");

/**
 * @param {boolean} dirty  Whether this form has something to lose right now.
 * @returns {string} This form's id, for hasUnsavedBesides().
 */
export function useUnsaved(dirty) {
  const id = useId();
  const scope = useContext(Scope);
  useEffect(() => {
    mark(id, dirty, scope);
    return () => mark(id, false);
  }, [id, dirty, scope]);
  return id;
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
