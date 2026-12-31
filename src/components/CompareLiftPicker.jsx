// Card on the lift detail page for choosing a past lift to compare against.
// Only dates with another lift recorded on or before this lift's date can be
// picked. The lift being viewed is never offered as its own comparison.

import { useEffect, useState } from "react";
import { getAthleteLifts } from "../api.js";
import { useUnit } from "../coach.js";
import { formatDate } from "../formHelpers.js";
import { amount } from "../units.js";
import LiftDatePicker from "./LiftDatePicker.jsx";

/** @typedef {import("../types.js").LiftSummary} LiftSummary */

/**
 * @param {object} props
 * @param {import("../types.js").Lift} props.currentLift  The lift being viewed.
 * @param {number} [props.selectedLiftId]  The lift already being compared, if any.
 * @param {(liftId: number) => void} props.onPick  Loads the chosen lift into the comparison column.
 * @param {() => void} props.onCancel
 * @param {import("../types.js").OnError} props.onError  A state setter (the same every render).
 */
function CompareLiftPicker({ currentLift, selectedLiftId, onPick, onCancel, onError }) {
  const unit = useUnit();
  const [lifts, setLifts] = useState(/** @type {LiftSummary[] | null} */ (null));
  // Set when the picked date has more than one lift, so the user chooses which.
  const [dateWithSeveralLifts, setDateWithSeveralLifts] = useState("");

  useEffect(() => {
    async function loadLifts() {
      try {
        setLifts(await getAthleteLifts(currentLift.athlete_id));
      } catch (err) {
        onError(err.message);
        setLifts([]);
      }
    }
    loadLifts();
  }, [currentLift.athlete_id, onError]);

  if (lifts === null) {
    return (
      <div className="card">
        <p className="state">Loading past sessions…</p>
      </div>
    );
  }

  // Dates are YYYY-MM-DD, so comparing the strings compares the dates.
  const pastLifts = lifts.filter(
    (lift) => lift.id !== currentLift.id && lift.date <= currentLift.date
  );
  const selectedDate = lifts.find((lift) => lift.id === selectedLiftId)?.date ?? "";
  // Several lifts on one date are listed in the order they were recorded.
  const liftsOnChosenDate = pastLifts
    .filter((lift) => lift.date === dateWithSeveralLifts)
    .sort((a, b) => a.id - b.id);

  function handleSelectDate(date) {
    const liftsOnDate = pastLifts.filter((lift) => lift.date === date);
    if (liftsOnDate.length === 1) {
      onPick(liftsOnDate[0].id);
    } else {
      setDateWithSeveralLifts(date);
    }
  }

  return (
    <div className="card compare-picker">
      <h4>Compare with a past session</h4>
      {pastLifts.length === 0 ? (
        <p>There are no earlier sessions to compare with yet.</p>
      ) : (
        <>
          <p className="compare-picker-hint">
            Pick a highlighted date. Greyed-out dates have no session.
          </p>
          <LiftDatePicker
            availableDates={pastLifts.map((lift) => lift.date)}
            selectedDate={dateWithSeveralLifts || selectedDate}
            onSelect={handleSelectDate}
          />
        </>
      )}

      {liftsOnChosenDate.length > 1 && (
        <div className="compare-picker-choices">
          <p>There are {liftsOnChosenDate.length} sessions on {formatDate(dateWithSeveralLifts)}. Which one?</p>
          {liftsOnChosenDate.map((lift, index) => (
            <button key={lift.id} type="button" onClick={() => onPick(lift.id)}>
              Session {index + 1}
              {lift.body_weight !== null && lift.body_weight !== undefined
                ? ` · body weight ${amount(lift.body_weight, unit)}`
                : ""}
            </button>
          ))}
        </div>
      )}

      <button type="button" onClick={onCancel}>Cancel</button>
    </div>
  );
}

export default CompareLiftPicker;
