// The boxes for what was performed in one subset: always open, with the plan and the
// athlete's last result above them. A value that isn't stored yet is marked as such.

import { useUnit } from "../coach.js";
import { describeSet, FIELDS } from "../sessionEntry.js";
import { withUnit } from "../units.js";
import { moveOnEnter } from "../useResults.js";

/**
 * @param {object} props
 * @param {import("../types.js").LiftSubset} props.subset
 * @param {number} props.setPosition
 * @param {import("../useResults.js").Results} props.results
 */
function SubsetEntry({ subset, setPosition, results }) {
  const unit = useUnit();
  const entry = results.entries.get(subset.id);
  const target = describeSet({
    reps: subset.target_reps,
    rir: subset.target_rir,
    weight: subset.target_weight,
  }, unit);
  const last = entry.last ? describeSet(entry.last, unit) : "";

  return (
    <div className={entry.isUnsaved ? "entry entry--unsaved" : "entry"}>
      <p className="entry-hint">{target ? `Target ${target}` : " "}</p>
      <p className="entry-hint">{last ? `Last ${last}` : " "}</p>
      <div className="subset-values">
        {FIELDS.map(({ name, label: word, whole }) => {
          const label = name === "weight" ? withUnit(word, unit) : word;
          return (
          <label key={name}>
            {label}
            {/* Text boxes with a number keyboard: a number box would hide what was
                mistyped and change its value when the page is scrolled over it. */}
            <input
              type="text"
              inputMode={whole ? "numeric" : "decimal"}
              enterKeyHint="next"
              autoComplete="off"
              data-entry
              className={entry.unsaved[name] ? "entry-box entry-box--unsaved" : "entry-box"}
              aria-label={`Set ${setPosition} ${subset.exercise.name} ${label}${entry.unsaved[name] ? ", not saved" : ""}`}
              value={entry.values[name]}
              onFocus={(e) => e.target.select()}
              onChange={(e) => results.type(subset.id, name, e.target.value)}
              onKeyDown={(e) => moveOnEnter(e, () => results.save())}
            />
          </label>
          );
        })}
      </div>
      <p className="entry-state">{entry.isUnsaved ? "Not saved" : " "}</p>
    </div>
  );
}

export default SubsetEntry;
