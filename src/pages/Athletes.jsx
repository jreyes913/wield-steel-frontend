// The roster, and the app's first page: who needs attention and why, then everyone
// else. Athletes are added here and put into groups.

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createAthlete, getAthletes, getGroups, getRoster } from "../api.js";
import AthleteForm from "../components/AthleteForm.jsx";
import GroupFilter from "../components/GroupFilter.jsx";
import ManageGroups from "../components/ManageGroups.jsx";
import { flagReasons, formatChange } from "../athleteStats.js";
import { formatDate, todayAsDateString } from "../formHelpers.js";
import { useDataChange } from "../undo.js";
import { clearUnsaved, confirmLeave } from "../unsaved.js";
import { usePageTitle } from "../usePageTitle.js";

/** @typedef {import("../types.js").RosterEntry} RosterEntry */
/** @typedef {import("../types.js").Athlete} Athlete */
/** @typedef {import("../types.js").CoachGroup} CoachGroup */

/** @param {{ entry: RosterEntry }} props */
function RosterCard({ entry: { athlete, stats } }) {
  const reasons = flagReasons(stats);
  return (
    <li className={reasons.length ? "roster-card roster-card--flagged" : "roster-card"}>
      <Link to={`/athletes/${athlete.id}`} className="roster-link">
        <span className="roster-name">{athlete.name}</span>
        {reasons.length > 0 && (
          <span className="flags">
            {reasons.map(({ code, text }) => (
              <span key={code} className="flag"><span aria-hidden="true">▲ </span>{text}</span>
            ))}
          </span>
        )}
        <span className="roster-stats">
          <span>Last session: {stats.last_session ? formatDate(stats.last_session) : "never"}</span>
          <span>{stats.sessions_7d} {stats.sessions_7d === 1 ? "session" : "sessions"} in 7 days</span>
          {stats.main_exercise && (
            <span>
              {stats.main_exercise.name}
              {stats.trend_pct === null ? "" : ` ${formatChange(stats.trend_pct)}`}
            </span>
          )}
          {stats.completion_pct !== null && <span>{stats.completion_pct}% of plan done</span>}
        </span>
      </Link>
    </li>
  );
}

function Athletes() {
  const navigate = useNavigate();
  usePageTitle("Athletes");
  const [roster, setRoster] = useState(/** @type {RosterEntry[]} */ ([]));
  const [athletes, setAthletes] = useState(/** @type {Athlete[]} */ ([]));
  const [groups, setGroups] = useState(/** @type {CoachGroup[]} */ ([]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [groupId, setGroupId] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  // Which panel is open: "add", "groups" or "".
  const [panel, setPanel] = useState("");

  async function load() {
    setError("");
    try {
      const [loadedRoster, loadedAthletes, loadedGroups] = await Promise.all([
        getRoster(todayAsDateString()),
        getAthletes(),
        getGroups(),
      ]);
      setRoster(loadedRoster);
      setAthletes(loadedAthletes);
      setGroups(loadedGroups);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);
  useDataChange(load);

  async function loadGroups() {
    setGroups(await getGroups());
  }

  async function handleAdd(fields) {
    const athlete = await createAthlete(fields);
    clearUnsaved();
    navigate(`/athletes/${athlete.id}`);
  }

  if (loading) {
    return <p className="state">Loading…</p>;
  }

  // A group that has since been deleted filters nothing.
  const group = groups.find((g) => String(g.id) === groupId);
  const inGroup = (id) => !group || group.athlete_ids.includes(id);
  const shown = roster.filter((entry) => inGroup(entry.athlete.id));
  const archived = athletes.filter((athlete) => athlete.archived && inGroup(athlete.id));
  // Closing or swapping a panel throws away what was typed in it, so it asks first.
  const toggle = (name) => {
    if (panel === "" || confirmLeave()) setPanel(panel === name ? "" : name);
  };

  return (
    <div>
      <h1>Athletes</h1>
      {error && (
        <div>
          <p className="state state--error" role="alert">{error}</p>
          <button type="button" onClick={load}>Try again</button>
        </div>
      )}

      <div className="roster-toolbar">
        <button type="button" className="primary" aria-expanded={panel === "add"} onClick={() => toggle("add")}>
          Add athlete
        </button>
        <button type="button" aria-expanded={panel === "groups"} onClick={() => toggle("groups")}>
          Manage groups
        </button>
        <form onSubmit={(e) => e.preventDefault()}>
          <GroupFilter groups={groups} value={group ? groupId : ""} onChange={setGroupId} />
        </form>
        <label className="pick">
          <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
          <span>Show archived</span>
        </label>
      </div>

      {panel === "add" && (
        <section className="card">
          <h4>Add an athlete</h4>
          <p>Make sure you have their permission, or a parent&apos;s or guardian&apos;s for a minor.</p>
          <AthleteForm submitLabel="Add athlete" onSubmit={handleAdd} onCancel={() => setPanel("")} />
        </section>
      )}
      {panel === "groups" && <ManageGroups groups={groups} athletes={athletes} onChanged={loadGroups} />}

      {!error && athletes.length === 0 && (
        <p className="state">
          No athletes yet. Press <strong>Add athlete</strong> to add your first one; a first name is enough.
          New here? <Link to="/get-started">See how it works</Link>.
        </p>
      )}
      {athletes.length > 0 && shown.length === 0 && (
        <p className="state">{group ? `No active athletes in ${group.name}.` : "No active athletes."}</p>
      )}
      <ul className="roster">
        {shown.map((entry) => (
          <RosterCard key={entry.athlete.id} entry={entry} />
        ))}
      </ul>

      {showArchived && (
        <section>
          <h4>Archived</h4>
          {archived.length === 0 && <p className="state">No archived athletes.</p>}
          <ul className="roster">
            {archived.map((athlete) => (
              <li key={athlete.id} className="roster-card">
                <Link to={`/athletes/${athlete.id}`} className="roster-link">
                  <span className="roster-name">{athlete.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default Athletes;
