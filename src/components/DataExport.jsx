// Training data for the chosen athletes and dates, as flat Excel tables.

import { useState } from "react";
import { Link } from "react-router-dom";
import AthletePicker from "./AthletePicker.jsx";
import GroupFilter from "./GroupFilter.jsx";
import SavedNote from "./SavedNote.jsx";
import { exportTrainingData } from "../api.js";
import { daysBefore, downloadFile, todayAsDateString } from "../formHelpers.js";
import { useAction } from "../useAction.js";

/**
 * @param {object} props
 * @param {import("../types.js").Athlete[]} props.athletes
 * @param {import("../types.js").CoachGroup[]} props.groups
 * @param {number | null} props.initialAthleteId
 * @param {boolean} props.disabled  No unit chosen yet.
 */
function DataExport({ athletes, groups, initialAthleteId, disabled }) {
  const [chosen, setChosen] = useState(() =>
    athletes.filter((a) => (initialAthleteId ? a.id === initialAthleteId : !a.archived)).map((a) => a.id)
  );
  const [groupId, setGroupId] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [end, setEnd] = useState(todayAsDateString());
  const [start, setStart] = useState(() => daysBefore(todayAsDateString(), 89));
  const [file, setFile] = useState(/** @type {import("../types.js").DataExport | null} */ (null));
  const [error, setError] = useState("");
  const { busy, run } = useAction(setError);

  if (athletes.length === 0) {
    return <p className="state">No athletes yet. Add one on <Link to="/">Athletes</Link>.</p>;
  }
  const group = groups.find((g) => String(g.id) === groupId);
  const listed = athletes.filter((a) => !group || group.athlete_ids.includes(a.id));

  // Any change makes the last download stale.
  const changing = (set) => (value) => {
    set(value);
    setFile(null);
    setError("");
  };
  const choose = changing(setChosen);

  async function handleSubmit(event) {
    event.preventDefault();
    setFile(null);
    await run(async () => {
      const made = await exportTrainingData({ athlete_ids: chosen, start, end, today: todayAsDateString() });
      downloadFile(made);
      setFile(made);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <p>Athletes:</p>
      <GroupFilter groups={groups} value={groupId} onChange={setGroupId} />
      <div className="button-row">
        {/* Adds or removes only those listed, so a group filter can be used to build a selection. */}
        <button type="button" onClick={() => choose([...new Set([...chosen, ...listed.filter((a) => showArchived || !a.archived).map((a) => a.id)])])}>
          Select all
        </button>
        <button type="button" onClick={() => choose(chosen.filter((id) => !listed.some((a) => a.id === id)))}>Clear</button>
        <label className="pick">
          <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
          <span>Show archived</span>
        </label>
      </div>
      <AthletePicker athletes={listed} chosen={chosen} onChange={choose} showArchived={showArchived} />
      <label>
        From
        <input type="date" value={start} max={end} onChange={(e) => changing(setStart)(e.target.value)} required />
      </label>
      <label>
        To
        <input type="date" value={end} min={start} onChange={(e) => changing(setEnd)(e.target.value)} required />
      </label>
      <p className="muted">Sets that were planned but not performed are left out, and so are your notes.</p>
      <div className="button-row">
        <button type="submit" className="primary" disabled={disabled || busy || chosen.length === 0}>
          {busy ? "Building your workbook…" : `Download Excel (${chosen.length} ${chosen.length === 1 ? "athlete" : "athletes"})`}
        </button>
        <SavedNote show={file !== null}>
          Downloaded: {file?.sets.toLocaleString()} sets from {file?.athletes} {file?.athletes === 1 ? "athlete" : "athletes"}
        </SavedNote>
        {file && <button type="button" onClick={() => downloadFile(file)}>Download again</button>}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </form>
  );
}

export default DataExport;
