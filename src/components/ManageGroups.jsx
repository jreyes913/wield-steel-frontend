// The coach's groups of athletes: add, rename, delete and choose who is in each.

import { useState } from "react";
import { createGroup, deleteGroup, updateGroup } from "../api.js";
import AthletePicker from "./AthletePicker.jsx";
import SavedNote from "./SavedNote.jsx";
import { offerUndo } from "../undo.js";
import { confirmLosingTyped, useUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";

/** @typedef {import("../types.js").CoachGroup} CoachGroup */

/**
 * @param {object} props
 * @param {CoachGroup} props.group
 * @param {import("../types.js").Athlete[]} props.athletes
 * @param {boolean} props.busy
 * @param {(action: () => Promise<unknown>) => Promise<boolean>} props.change
 */
function GroupEditor({ group, athletes, busy, change }) {
  const [name, setName] = useState(group.name);
  const [chosen, setChosen] = useState(group.athlete_ids);
  const [isOpen, setIsOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  const changed =
    name !== group.name ||
    chosen.length !== group.athlete_ids.length ||
    chosen.some((id) => !group.athlete_ids.includes(id));
  useUnsaved(changed);

  async function handleSave(event) {
    event.preventDefault();
    const trimmed = name.trim();
    if (await change(() => updateGroup(group.id, { name: trimmed, athlete_ids: chosen }))) {
      setName(trimmed);
      setSaved(true);
    }
  }

  function handleDelete() {
    if (changed && !confirmLosingTyped()) return;
    // Its athletes stay.
    change(async () => {
      const { undo_id } = await deleteGroup(group.id);
      offerUndo(undo_id, `the group “${group.name}”`);
    });
  }

  return (
    <li className="group">
      <button
        type="button"
        className="group-header"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? "▾" : "▸"} {group.name} · {group.athlete_ids.length} {group.athlete_ids.length === 1 ? "athlete" : "athletes"}
      </button>
      {isOpen && (
        <form onSubmit={handleSave} className="group-body">
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required />
          </label>
          <AthletePicker athletes={athletes} chosen={chosen} onChange={setChosen} />
          <div className="button-row">
            <button type="submit" disabled={busy}>Save group</button>
            <button type="button" className="danger" disabled={busy} onClick={handleDelete}>Delete group</button>
            <SavedNote show={saved && !changed} />
            {changed && <span className="muted">Not saved</span>}
          </div>
        </form>
      )}
    </li>
  );
}

/**
 * @param {object} props
 * @param {CoachGroup[]} props.groups
 * @param {import("../types.js").Athlete[]} props.athletes
 * @param {() => Promise<void>} props.onChanged  Reloads the groups.
 */
function ManageGroups({ groups, athletes, onChanged }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const { busy, run } = useAction(setError);
  useUnsaved(name.trim() !== "");

  const change = (action) =>
    run(async () => {
      await action();
      await onChanged();
    });

  async function handleAdd(event) {
    event.preventDefault();
    if (await change(() => createGroup(name))) setName("");
  }

  return (
    <section className="card">
      <h4>Groups</h4>
      {error && <p className="state state--error" role="alert">{error}</p>}
      {groups.length === 0 && <p className="state">No groups yet. A group lets you filter the roster.</p>}
      <ul className="group-list">
        {groups.map((group) => (
          <GroupEditor key={group.id} group={group} athletes={athletes} busy={busy} change={change} />
        ))}
      </ul>
      <form onSubmit={handleAdd} className="inline-form">
        <input
          aria-label="New group name"
          placeholder="New group name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          required
        />
        <button type="submit" className="secondary" disabled={busy}>Add group</button>
      </form>
    </section>
  );
}

export default ManageGroups;
