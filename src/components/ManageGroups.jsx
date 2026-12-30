// The coach's groups of athletes: add, rename, delete and choose who is in each.

import { useState } from "react";
import { createGroup, deleteGroup, updateGroup } from "../api.js";
import AthletePicker from "./AthletePicker.jsx";

/** @typedef {import("../types.js").CoachGroup} CoachGroup */

/**
 * @param {object} props
 * @param {CoachGroup} props.group
 * @param {import("../types.js").Athlete[]} props.athletes
 * @param {(action: () => Promise<unknown>) => Promise<boolean>} props.change
 */
function GroupEditor({ group, athletes, change }) {
  const [name, setName] = useState(group.name);
  const [chosen, setChosen] = useState(group.athlete_ids);
  const [isOpen, setIsOpen] = useState(false);

  function handleSave(event) {
    event.preventDefault();
    change(() => updateGroup(group.id, { name, athlete_ids: chosen }));
  }

  function handleDelete() {
    if (window.confirm(`Delete the group "${group.name}"? Its athletes stay.`)) {
      change(() => deleteGroup(group.id));
    }
  }

  return (
    <li className="group">
      <button
        type="button"
        className="group-header"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? "▾" : "▸"} {group.name} · {group.athlete_ids.length}
      </button>
      {isOpen && (
        <form onSubmit={handleSave} className="group-body">
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required />
          </label>
          <AthletePicker athletes={athletes} chosen={chosen} onChange={setChosen} />
          <div className="button-row">
            <button type="submit">Save group</button>
            <button type="button" className="danger" onClick={handleDelete}>Delete group</button>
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

  async function change(action) {
    setError("");
    try {
      await action();
      await onChanged();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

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
          <GroupEditor key={group.id} group={group} athletes={athletes} change={change} />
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
        <button type="submit" className="secondary">Add group</button>
      </form>
    </section>
  );
}

export default ManageGroups;
