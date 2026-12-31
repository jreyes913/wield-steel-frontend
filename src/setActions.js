// What the sets toolbar's Copy and Delete buttons do to the ticked sets.
// Shared by the lift page and each program day. The two differ only in which API
// calls they make and which fields a copied set carries, so the page passes those in.

import { nextPosition } from "./formHelpers.js";
import { useAction } from "./useAction.js";

/**
 * @template {import("./types.js").AnySet} S  LiftSet or ProgramSet.
 * @param {object} options
 * @param {S[]} options.sets  The day's sets. A copy goes after the last of them.
 * @param {import("./setSelection.js").SetSelection<S>} options.selection
 * @param {(set: S, position: number) => Promise<unknown>} options.copySet
 *   Creates a copy of one set (with its subsets) at the given position.
 * @param {(set: S) => Promise<unknown>} options.deleteSet  Deletes one set.
 * @param {import("./types.js").OnChanged} options.onChanged
 * @param {import("./types.js").OnError} options.onError
 * @returns {{ handleCopySets: () => Promise<void>, handleDeleteSets: () => Promise<void>, busy: boolean }}
 */
export function useSetActions({ sets, selection, copySet, deleteSet, onChanged, onError }) {
  const { busy, run } = useAction(onError);

  // Reloads even after an error, so whatever was done before it still shows. The reload
  // comes first because it clears the page's message.
  async function reloadAfter(action) {
    try {
      await action();
      selection.clear();
    } finally {
      await onChanged();
    }
  }

  // Copies each ticked set onto the end of the day, in order. One request per set
  // creates it with its subsets.
  async function handleCopySets() {
    await run(() => reloadAfter(async () => {
      let position = nextPosition(sets);
      for (const set of selection.selectedSets) {
        await copySet(set, position);
        position++;
      }
    }));
  }

  async function handleDeleteSets() {
    const count = selection.selectedSets.length;
    if (!window.confirm(
      count === 1
        ? "Delete this set and everything in it? This can't be undone."
        : `Delete these ${count} sets and everything in them? This can't be undone.`
    )) {
      return;
    }
    await run(() => reloadAfter(async () => {
      for (const set of selection.selectedSets) {
        await deleteSet(set);
      }
    }));
  }

  return { handleCopySets, handleDeleteSets, busy };
}
