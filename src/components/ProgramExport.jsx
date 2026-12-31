// A program sheet for each chosen athlete who has the program.

import { useState } from "react";
import { Link } from "react-router-dom";
import AthletePicker from "./AthletePicker.jsx";
import SavedNote from "./SavedNote.jsx";
import { exportProgramWorkbooks } from "../api.js";
import { downloadFile, todayAsDateString } from "../formHelpers.js";
import { useAction } from "../useAction.js";

const MAX_ATHLETES = 50; // the backend's limit

/**
 * @param {object} props
 * @param {import("../types.js").ProgramSummary[]} props.programs
 * @param {import("../types.js").Athlete[]} props.athletes
 * @param {string} props.initialProgramId
 * @param {boolean} props.disabled  No unit chosen yet.
 */
function ProgramExport({ programs, athletes, initialProgramId, disabled }) {
  const first = programs.find((p) => String(p.id) === initialProgramId) ?? (programs.length === 1 ? programs[0] : null);
  const [programId, setProgramId] = useState(first ? String(first.id) : "");
  const [chosen, setChosen] = useState(/** @type {number[]} */ (first?.athlete_ids.length === 1 ? first.athlete_ids : []));
  const [file, setFile] = useState(/** @type {import("../types.js").ProgramExport | null} */ (null));
  const [error, setError] = useState("");
  const { busy, run } = useAction(setError);

  if (programs.length === 0) {
    return <p className="state">No programs yet. Make one on <Link to="/programs">Programs</Link>.</p>;
  }
  const program = programs.find((p) => String(p.id) === programId);
  const assigned = athletes.filter((a) => program?.athlete_ids.includes(a.id));

  function choose(ids) {
    setChosen(ids);
    setFile(null);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFile(null);
    await run(async () => {
      const made = await exportProgramWorkbooks({ program_id: program.id, athlete_ids: chosen, today: todayAsDateString() });
      downloadFile(made);
      setFile(made);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <label>
        Program
        <select value={programId} onChange={(e) => { setProgramId(e.target.value); choose([]); }}>
          <option value="">Choose a program</option>
          {programs.map((p) => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
        </select>
      </label>
      {program && assigned.length === 0 && (
        <p className="state">Nobody has this program yet. <Link to={`/programs/${program.id}`}>Assign athletes on its page</Link>.</p>
      )}
      {program && assigned.length > 0 && (
        <>
          <p>Athletes who have it:</p>
          <div className="button-row">
            <button type="button" onClick={() => choose(assigned.filter((a) => !a.archived).map((a) => a.id))}>Select all</button>
            <button type="button" onClick={() => choose([])}>Clear</button>
          </div>
          <AthletePicker athletes={assigned} chosen={chosen} onChange={choose} />
          <p className="muted">
            {chosen.length > MAX_ATHLETES
              ? `Choose at most ${MAX_ATHLETES} athletes.`
              : chosen.length > 1 ? `${chosen.length} workbooks in one .zip file.` : "One workbook, ready to print."}
          </p>
        </>
      )}
      <div className="button-row">
        <button type="submit" className="primary" disabled={disabled || busy || chosen.length === 0 || chosen.length > MAX_ATHLETES}>
          {busy ? "Building your workbook…" : "Download Excel"}
        </button>
        <SavedNote show={file !== null}>Downloaded {file?.filename}</SavedNote>
        {file && <button type="button" onClick={() => downloadFile(file)}>Download again</button>}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
      {file && file.missing.length > 0 && (
        <div>
          <p>Left blank for lack of a 1RM estimate. Fill these in by hand:</p>
          <ul>
            {file.missing.map((m, i) => <li key={i}>{m.athlete}: {m.exercise}</li>)}
          </ul>
        </div>
      )}
    </form>
  );
}

export default ProgramExport;
