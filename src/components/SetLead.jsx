// The head of a set's column: the checkbox that picks the set for the toolbar above
// the blocks, and the set's number.
// Used by LiftSetColumn and ProgramSetColumn.

/**
 * @param {object} props
 * @param {import("../types.js").AnySet} props.set
 * @param {boolean} [props.readOnly]  Leave out the checkbox.
 * @param {boolean} [props.isSelected]  Whether the set is ticked.
 * @param {() => void} [props.onToggleSelected]
 */
function SetLead({ set, readOnly = false, isSelected, onToggleSelected }) {
  return (
    <div className="set-lead">
      {!readOnly && (
        <label className="set-tick">
          <input
            type="checkbox"
            aria-label={`Select set ${set.position}`}
            checked={isSelected}
            onChange={onToggleSelected}
          />
        </label>
      )}
      <span className="set-number">
        Set {set.position}
      </span>
    </div>
  );
}

export default SetLead;
