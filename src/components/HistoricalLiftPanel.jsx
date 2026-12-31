// The left column of the comparison view: a past lift, shown read-only on the
// brand green background. Nothing here can change the past lift; the only
// buttons pick a different date or close the comparison.

import { useState } from "react";
import { useUnit } from "../coach.js";
import { formatDate } from "../formHelpers.js";
import { amount } from "../units.js";
import LiftSetList from "./LiftSetList.jsx";

/**
 * @param {object} props
 * @param {import("../types.js").Lift | null} props.lift
 *   Null while it is still loading.
 * @param {() => void} props.onChangeDate  Opens the date picker again.
 * @param {() => void} props.onRemove  Closes the comparison.
 */
function HistoricalLiftPanel({ lift, onChangeDate, onRemove }) {
  // On a narrow screen the panel sits below the lift being edited and starts closed,
  // so the lift in use comes first. Side by side (wide screens) it is always open.
  const unit = useUnit();
  const [isOpen, setIsOpen] = useState(() => !window.matchMedia("(max-width: 1100px)").matches);

  return (
    <section className="lift-history" aria-label="Past session for comparison">
      <div className="lift-history-header">
        <div>
          <p className="lift-history-label">Past session · can&apos;t be changed here</p>
          <h4 className="lift-history-date">{lift ? `Session on ${formatDate(lift.date)}` : "Loading…"}</h4>
        </div>
        <div className="lift-history-actions">
          <button type="button" onClick={onChangeDate}>Change date</button>
          <button type="button" onClick={onRemove}>Close comparison</button>
        </div>
      </div>

      <button
        type="button"
        className="lift-history-toggle"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? "▾ Hide sets" : "▸ Show sets"}
      </button>

      {lift && (
        <div className="lift-history-body" hidden={!isOpen}>
          <p className="lift-history-detail">Body weight: {amount(lift.body_weight, unit)}</p>
          <h4>Sets</h4>
          <LiftSetList lift={lift} readOnly />
        </div>
      )}
    </section>
  );
}

export default HistoricalLiftPanel;
