// The offer to undo the last delete. It lives outside the pages, so it survives moving
// between them: deleting a session leaves that session's page. Another delete replaces it;
// reloading or signing out forgets it. Parts of the screen that show data listen for
// changes and load it again.

import { useEffect, useRef, useSyncExternalStore } from "react";

/**
 * @typedef {object} Offer
 * @property {string} id  The backend's undo_id.
 * @property {string} what  For example "3 sets".
 * @property {"offered" | "restoring" | "restored"} status
 * @property {string} error  Why the last try failed, or "".
 */
/** @typedef {"deleted" | "restored"} Change */

/** @type {Offer | null} */
let offer = null;
/** @type {Set<() => void>} */
const watchers = new Set();
/** @type {Set<(change: Change) => void>} */
const changeListeners = new Set();

function set(next) {
  offer = next;
  for (const watcher of watchers) watcher();
}

const announce = (change) => {
  for (const listener of [...changeListeners]) listener(change);
};

export const currentOffer = () => offer;

/** Call once a delete has been confirmed. @param {string} id @param {string} what */
export function offerUndo(id, what) {
  set({ id, what, status: "offered", error: "" });
  announce("deleted");
}

export const dismissUndo = () => set(null);

/** @param {(id: string) => Promise<unknown>} restore  Asks the backend to put it back. */
export async function undoLast(restore) {
  const asked = offer;
  if (!asked || asked.status !== "offered") return;
  set({ ...asked, status: "restoring", error: "" });
  // Another delete may have replaced the offer while this one was being restored.
  const finish = (changes) => {
    if (offer?.id === asked.id) set({ ...offer, ...changes });
  };
  try {
    await restore(asked.id);
  } catch (err) {
    // 404: it has gone, perhaps because an earlier try worked and its answer was lost.
    const gone = err.status === 404;
    finish({
      status: "offered",
      error: gone ? "It may have been restored already. Check the page." : `Couldn't restore: ${err.message}`,
    });
    if (gone) announce("restored");
    return;
  }
  finish({ status: "restored" });
  announce("restored");
}

export function useUndoOffer() {
  return useSyncExternalStore((watcher) => {
    watchers.add(watcher);
    return () => watchers.delete(watcher);
  }, currentOffer);
}

/**
 * Runs `reload` when something is restored (and, if asked, when something is deleted).
 * @param {() => void} reload
 * @param {Change[]} [changes]
 */
export function useDataChange(reload, changes = ["restored"]) {
  const latest = useRef({ reload, changes });
  useEffect(() => {
    latest.current = { reload, changes };
  });
  useEffect(() => {
    const listener = (change) => {
      if (latest.current.changes.includes(change)) latest.current.reload();
    };
    changeListeners.add(listener);
    return () => {
      changeListeners.delete(listener);
    };
  }, []);
}
