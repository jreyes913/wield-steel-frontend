// The state of a session being logged: what has been typed, what is still unsaved, and
// saving it. The rules themselves are in sessionEntry.js.

import { useState } from "react";
import { saveResults } from "./api.js";
import { entryFor, lastResults, parseValues } from "./sessionEntry.js";

/** @typedef {import("./types.js").Lift} Lift */

/**
 * @param {Lift | null} lift
 * @param {(lift: Lift) => void} onSaved  Given the lift as the backend now holds it.
 * @param {import("./types.js").OnError} onError
 */
export function useResults(lift, onSaved, onError) {
  const [edits, setEdits] = useState(/** @type {import("./sessionEntry.js").Edits} */ ({}));
  const [saving, setSaving] = useState(false);
  // True from a successful save until something is typed again.
  const [saved, setSaved] = useState(false);

  const last = lift ? lastResults(lift) : new Map();
  const entries = new Map();
  const subsets = [];
  for (const set of lift?.sets ?? []) {
    for (const subset of set.subsets) {
      entries.set(subset.id, { ...entryFor(subset, last.get(subset.id), edits), last: last.get(subset.id) });
      subsets.push({ ...subset, setPosition: set.position });
    }
  }
  const unsaved = subsets.filter((subset) => entries.get(subset.id).isUnsaved);

  /** @param {number} subsetId @param {import("./sessionEntry.js").Field} field @param {string} value */
  function type(subsetId, field, value) {
    setSaved(false);
    onError("");
    setEdits((current) => ({ ...current, [subsetId]: { ...current[subsetId], [field]: value } }));
  }

  /** Stores the unsaved ones among these subsets. @param {{ id: number }[]} [which]  Default: all. */
  async function save(which) {
    const chosen = which ? unsaved.filter((s) => which.some((w) => w.id === s.id)) : unsaved;
    if (chosen.length === 0 || saving) return;

    const results = [];
    for (const subset of chosen) {
      const parsed = parseValues(entries.get(subset.id).values);
      if (parsed.error !== undefined) {
        onError(`Set ${subset.setPosition}, ${subset.exercise.name}: ${parsed.error}.`);
        return;
      }
      results.push({ id: subset.id, ...parsed.result });
    }

    setSaving(true);
    onError("");
    const sent = edits;
    try {
      onSaved(await saveResults(lift.id, results));
      // Forget what was typed for the saved boxes, unless it changed while saving.
      setEdits((current) => {
        const next = { ...current };
        for (const { id } of results) {
          if (next[id] === sent[id]) delete next[id];
        }
        return next;
      });
      setSaved(true);
    } catch (err) {
      onError(`Not saved: ${err.message}`);
    }
    setSaving(false);
  }

  /** Whether something typed for any of these subsets isn't saved. A suggestion nobody
   *  touched doesn't count: it comes back with the set.
   *  @param {{ id: number }[]} which  Default: all. */
  const hasTyped = (which = subsets) =>
    which.some(({ id }) => edits[id] !== undefined && entries.get(id)?.isUnsaved);

  return {
    entries,
    hasTyped,
    type,
    save,
    saving,
    saved,
    unsavedCount: unsaved.length,
    needsSaving: unsaved.some((subset) => entries.get(subset.id).needsSaving),
  };
}

/** @typedef {ReturnType<typeof useResults>} Results */

// Enter goes to the next box on the page; from the last one it saves everything.
/**
 * @param {import("react").KeyboardEvent<HTMLInputElement>} event
 * @param {() => void} saveAll
 */
export function moveOnEnter(event, saveAll) {
  if (event.key !== "Enter") return;
  event.preventDefault();
  const boxes = Array.from(document.querySelectorAll("input[data-entry]"));
  const next = /** @type {HTMLInputElement | undefined} */ (boxes[boxes.indexOf(event.currentTarget) + 1]);
  if (next) {
    next.focus();
  } else {
    event.currentTarget.blur();
    saveAll();
  }
}
