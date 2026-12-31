// Programs page: lists the coach's programs, creates new ones, and deletes them.

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getPrograms, createProgram, deleteProgram } from "../api.js";
import LoadError from "../components/LoadError.jsx";
import PageError from "../components/PageError.jsx";
import ProgramForm from "../components/ProgramForm.jsx";
import { formatDate } from "../formHelpers.js";
import { offerUndo, useDataChange } from "../undo.js";
import { clearUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";
import { usePageTitle } from "../usePageTitle.js";

/** @typedef {import("../types.js").ProgramSummary} ProgramSummary */

function Programs() {
  const navigate = useNavigate();
  usePageTitle("Programs");
  // Null until they have loaded.
  const [programs, setPrograms] = useState(/** @type {ProgramSummary[] | null} */ (null));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { busy, run } = useAction(setError);

  async function loadPrograms() {
    setError("");
    try {
      setPrograms(await getPrograms());
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadPrograms();
  }, []);
  useDataChange(loadPrograms);

  // Goes straight to the new program, where its days are added.
  async function handleCreate(fields) {
    const program = await createProgram(fields);
    clearUnsaved();
    navigate(`/programs/${program.id}`);
  }

  function handleDelete(program) {
    // The backend deletes the program's days, sets and subsets too. Logged sessions stay.
    run(async () => {
      const { undo_id } = await deleteProgram(program.id);
      offerUndo(undo_id, `the program “${program.name}”`);
      await loadPrograms();
    });
  }

  if (loading) {
    return <p className="state">Loading…</p>;
  }

  if (programs === null) {
    return (
      <div>
        <h1>Programs</h1>
        <LoadError message={error} onRetry={() => { setLoading(true); loadPrograms(); }} />
      </div>
    );
  }

  return (
    <div>
      <h1>Programs</h1>

      <section className="card">
        <h4>New program</h4>
        <p>A program is a plan made of days, such as Leg day. You add the days next.</p>
        <ProgramForm submitLabel="Create program" onSubmit={handleCreate} />
      </section>

      {programs.length === 0 && <p className="state">No programs yet. Name one above to start.</p>}
      {programs.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th className="num">Athletes</th>
                <th>Start</th>
                <th>End</th>
                <th><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {programs.map((program) => (
                <tr key={program.id}>
                  <td><Link className="row-link" to={`/programs/${program.id}`}>{program.name}</Link></td>
                  <td className="num">{program.athlete_ids.length}</td>
                  <td className="date">{program.start_date ? formatDate(program.start_date) : "–"}</td>
                  <td className="date">{program.end_date ? formatDate(program.end_date) : "–"}</td>
                  <td className="actions">
                    <button type="button" className="danger" aria-label={`Delete ${program.name}`} disabled={busy} onClick={() => handleDelete(program)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <PageError message={error} />
    </div>
  );
}

export default Programs;
