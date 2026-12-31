// The coach's private notes about an athlete. On a lift page it shows and adds only
// that lift's notes.

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createNote, deleteNote, getNotes, updateNote } from "../api.js";
import { formatDate, shortDate } from "../formHelpers.js";
import { offerUndo, useDataChange } from "../undo.js";
import { useUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";

/** @typedef {import("../types.js").Note} Note */

/**
 * @param {object} props
 * @param {number} props.athleteId
 * @param {number} [props.liftId]
 */
function NotesList({ athleteId, liftId }) {
  const [notes, setNotes] = useState(/** @type {Note[] | null} */ (null));
  const [error, setError] = useState("");
  const [body, setBody] = useState("");
  // The note being edited, with its text so far.
  const [editing, setEditing] = useState(/** @type {{ id: number, body: string } | null} */ (null));

  const { busy, run } = useAction(setError);
  const original = notes?.find((note) => note.id === editing?.id);
  useUnsaved(body.trim() !== "" || (original !== undefined && editing.body !== original.body));

  const loadNotes = useCallback(async () => {
    try {
      const all = await getNotes(athleteId);
      setNotes(liftId === undefined ? all : all.filter((note) => note.lift_id === liftId));
    } catch (err) {
      setError(err.message);
    }
  }, [athleteId, liftId]);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);
  // Deleting a session takes the link off its notes, and restoring it puts it back.
  useDataChange(loadNotes, ["deleted", "restored"]);

  // Runs one change, then reloads. Returns whether it worked.
  const change = (action) =>
    run(async () => {
      await action();
      await loadNotes();
    });

  async function handleAdd(event) {
    event.preventDefault();
    if (await change(() => createNote(athleteId, { body, lift_id: liftId ?? null }))) setBody("");
  }

  async function handleSave(event) {
    event.preventDefault();
    if (await change(() => updateNote(editing.id, editing.body))) setEditing(null);
  }

  function handleDelete(note) {
    change(async () => {
      const { undo_id } = await deleteNote(note.id);
      offerUndo(undo_id, "a note");
    });
  }

  return (
    <section className="card">
      <h4>{liftId === undefined ? "Notes" : "Notes on this session"}</h4>
      <p>Private to you. They never appear on the progress report.</p>
      {error && <p className="state state--error" role="alert">{error}</p>}

      <form onSubmit={handleAdd} className="note-form">
        <textarea
          aria-label={liftId === undefined ? "New note" : "New note on this session"}
          rows={3}
          maxLength={4000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
        />
        <button type="submit" className="secondary" disabled={busy}>{busy ? "Saving…" : "Add note"}</button>
      </form>

      {notes === null && !error && <p className="state">Loading…</p>}
      {notes?.length === 0 && <p className="state">No notes yet.</p>}
      <ul className="note-list">
        {notes?.map((note) => (
          <li key={note.id} className="note">
            <p className="note-date">
              {shortDate(note.created_at)}
              {liftId === undefined && note.lift_id !== null && (
                <>
                  {" · "}
                  <Link to={`/athletes/${athleteId}/lifts/${note.lift_id}`}>Session on {formatDate(note.lift_date)}</Link>
                </>
              )}
            </p>
            {editing?.id === note.id ? (
              <form onSubmit={handleSave} className="note-form">
                <textarea
                  aria-label="Note"
                  rows={3}
                  maxLength={4000}
                  value={editing.body}
                  onChange={(e) => setEditing({ id: note.id, body: e.target.value })}
                  required
                />
                <div className="button-row">
                  <button type="submit" disabled={busy}>Save note</button>
                  <button type="button" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </form>
            ) : (
              <>
                <p className="note-body">{note.body}</p>
                <div className="button-row">
                  <button type="button" onClick={() => setEditing({ id: note.id, body: note.body })}>Edit</button>
                  <button type="button" className="danger" disabled={busy} onClick={() => handleDelete(note)}>Delete</button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default NotesList;
