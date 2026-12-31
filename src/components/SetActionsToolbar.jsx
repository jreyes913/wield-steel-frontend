// Bar above a day's blocks with the actions for the ticked sets.
// Adding an exercise needs exactly one set; copy and delete work on any number.

/**
 * @param {object} props
 * @param {import("../setSelection.js").SetSelection<import("../types.js").AnySet>} props.selection
 *   From useSetSelection.
 * @param {boolean} props.busy  While a copy or delete is being sent.
 * @param {() => void} props.onCopy  Acts on selection.selectedSets.
 * @param {() => void} props.onDelete  Acts on selection.selectedSets.
 */
function SetActionsToolbar({ selection, busy, onCopy, onDelete }) {
  const count = selection.selectedSets.length;

  return (
    <div className="set-toolbar">
      <span className="set-toolbar-count">
        {count === 0 ? "Tick a set to add an exercise to it, copy it or delete it" : `${count} selected`}
      </span>
      <button
        type="button"
        disabled={count !== 1 || busy}
        onClick={() => selection.setAddingToSetId(selection.selectedSets[0].id)}
      >
        + Add exercise to this set
      </button>
      <button type="button" disabled={count === 0 || busy} onClick={onCopy}>
        {count > 1 ? `Copy ${count} sets` : "Copy set"}
      </button>
      <button type="button" className="danger" disabled={count === 0 || busy} onClick={onDelete}>
        {count > 1 ? `Delete ${count} sets` : "Delete set"}
      </button>
    </div>
  );
}

export default SetActionsToolbar;
