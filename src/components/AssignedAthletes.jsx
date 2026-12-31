// Who a program is assigned to. Ticking is filtered by group, but saving replaces the
// whole list, so anyone ticked outside the filter stays ticked.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAthletes, getGroups, setProgramAthletes } from "../api.js";
import AthletePicker from "./AthletePicker.jsx";
import GroupFilter from "./GroupFilter.jsx";
import SavedNote from "./SavedNote.jsx";
import { useUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";

/**
 * @param {object} props
 * @param {number} props.programId
 * @param {number[]} props.assigned  As loaded with the program.
 */
function AssignedAthletes({ programId, assigned }) {
  const [athletes, setAthletes] = useState(/** @type {import("../types.js").Athlete[] | null} */ (null));
  const [groups, setGroups] = useState(/** @type {import("../types.js").CoachGroup[]} */ ([]));
  const [groupId, setGroupId] = useState("");
  const [chosen, setChosen] = useState(assigned);
  const [saved, setSaved] = useState(assigned);
  const [error, setError] = useState("");
  const [justSaved, setJustSaved] = useState(false);
  const { busy, run } = useAction(setError);

  useEffect(() => {
    async function load() {
      try {
        const [loadedAthletes, loadedGroups] = await Promise.all([getAthletes(), getGroups()]);
        setAthletes(loadedAthletes);
        setGroups(loadedGroups);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, []);

  async function handleSave() {
    if (await run(() => setProgramAthletes(programId, chosen))) {
      setSaved(chosen);
      setJustSaved(true);
    }
  }

  const group = groups.find((g) => String(g.id) === groupId);
  const listed = (athletes ?? []).filter((athlete) => !group || group.athlete_ids.includes(athlete.id));
  const changed = chosen.length !== saved.length || chosen.some((id) => !saved.includes(id));
  useUnsaved(changed);

  return (
    <section className="card">
      <h4>Assigned athletes</h4>
      <p>
        Tick who follows this program, then save. {saved.length === 0 ? "Nobody is assigned yet." : `${saved.length} assigned.`}
      </p>
      {athletes === null && !error && <p className="state">Loading…</p>}
      {athletes !== null && (
        <>
          <form onSubmit={(e) => e.preventDefault()}>
            <GroupFilter groups={groups} value={groupId} onChange={setGroupId} />
          </form>
          <AthletePicker athletes={listed} chosen={chosen} onChange={setChosen} />
          <div className="button-row">
            <button type="button" className="secondary" disabled={!changed || busy} onClick={handleSave}>
              {busy ? "Saving…" : "Save assignments"}
            </button>
            <SavedNote show={justSaved && !changed} />
            {changed && <span className="muted">Not saved</span>}
            {!changed && saved.length > 0 && (
              <Link className="button-link" to={`/export?program=${programId}`}>Make Excel sheets</Link>
            )}
          </div>
        </>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
    </section>
  );
}

export default AssignedAthletes;
