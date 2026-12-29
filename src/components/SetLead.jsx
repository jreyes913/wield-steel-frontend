// The start of a set's strip: the checkbox that picks the set for the toolbar above
// the blocks, and the set's number. It stays put while the set's exercises scroll.
// Used by LiftSetStrip and ProgramSetStrip.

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
        <span className="visually-hidden">Set </span>
        {set.position}
      </span>
    </div>
  );
}

export default SetLead;
