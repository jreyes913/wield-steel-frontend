// What the sets toolbar's Copy and Delete buttons do to the ticked sets.
// Shared by the lift page and each program day. The two differ only in which API
// calls they make and which fields a copied set carries, so the page passes those in.

import { nextPosition } from "./formHelpers.js";
import { offerUndo } from "./undo.js";
import { confirmLosingTyped } from "./unsaved.js";
import { useAction } from "./useAction.js";

/**
 * @template {import("./types.js").AnySet} S  LiftSet or ProgramSet.
 * @param {object} options
 * @param {S[]} options.sets  The day's sets. A copy goes after the last of them.
 * @param {import("./setSelection.js").SetSelection<S>} options.selection
 * @param {(set: S, position: number) => Promise<unknown>} options.copySet
 *   Creates a copy of one set (with its subsets) at the given position.
 * @param {(setIds: number[]) => Promise<import("./types.js").Deleted>} options.deleteSets
 *   Deletes these sets in one request.
 * @param {(sets: S[]) => boolean} options.losesTyping  Whether deleting these would lose
 *   typed entries that aren't saved.
 * @param {import("./types.js").OnChanged} options.onChanged
 * @param {import("./types.js").OnError} options.onError
 * @returns {{ handleCopySets: () => Promise<void>, handleDeleteSets: () => Promise<void>, busy: boolean }}
 */
export function useSetActions({ sets, selection, copySet, deleteSets, losesTyping, onChanged, onError }) {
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
    const chosen = selection.selectedSets;
    if (losesTyping(chosen) && !confirmLosingTyped()) return;
    await run(() => reloadAfter(async () => {
      const { undo_id } = await deleteSets(chosen.map((set) => set.id));
      offerUndo(undo_id, chosen.length === 1 ? `set ${chosen[0].position}` : `${chosen.length} sets`);
    }));
  }

  return { handleCopySets, handleDeleteSets, busy };
}
