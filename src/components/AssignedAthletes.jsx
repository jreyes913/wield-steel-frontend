// Who a program is assigned to. Ticking is filtered by group, but saving replaces the
// whole list, so anyone ticked outside the filter stays ticked.

import { useEffect, useState } from "react";
import { getAthletes, getGroups, setProgramAthletes } from "../api.js";
import AthletePicker from "./AthletePicker.jsx";
import GroupFilter from "./GroupFilter.jsx";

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
  const [busy, setBusy] = useState(false);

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
    setError("");
    setBusy(true);
    try {
      await setProgramAthletes(programId, chosen);
      setSaved(chosen);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  const group = groups.find((g) => String(g.id) === groupId);
  const listed = (athletes ?? []).filter((athlete) => !group || group.athlete_ids.includes(athlete.id));
  const changed = chosen.length !== saved.length || chosen.some((id) => !saved.includes(id));

  return (
    <section className="card">
      <h4>Assigned athletes</h4>
      {error && <p className="state state--error" role="alert">{error}</p>}
      <p>{saved.length} assigned.</p>
      {athletes === null && !error && <p className="state">Loading…</p>}
      {athletes !== null && (
        <>
          <form onSubmit={(e) => e.preventDefault()}>
            <GroupFilter groups={groups} value={groupId} onChange={setGroupId} />
          </form>
          <AthletePicker athletes={listed} chosen={chosen} onChange={setChosen} />
          <div className="button-row">
            <button type="button" className="primary" disabled={!changed || busy} onClick={handleSave}>
              {busy ? "Saving…" : "Save assignments"}
            </button>
            {changed && <span className="muted">Not saved</span>}
          </div>
        </>
      )}
    </section>
  );
}

export default AssignedAthletes;
