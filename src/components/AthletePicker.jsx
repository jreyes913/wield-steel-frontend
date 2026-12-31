// Tick boxes for choosing athletes, used for groups and for program assignments.
// Archived athletes are only listed while they are still ticked.

/**
 * @param {object} props
 * @param {import("../types.js").Athlete[]} props.athletes
 * @param {number[]} props.chosen
 * @param {(chosen: number[]) => void} props.onChange
 * @param {boolean} [props.showArchived]  List archived athletes even while unticked.
 */
function AthletePicker({ athletes, chosen, onChange, showArchived = false }) {
  const listed = athletes.filter((athlete) => showArchived || !athlete.archived || chosen.includes(athlete.id));
  if (listed.length === 0) {
    return <p className="state">No athletes to choose from.</p>;
  }

  function toggle(id) {
    onChange(chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id]);
  }

  return (
    <ul className="pick-list">
      {listed.map((athlete) => (
        <li key={athlete.id}>
          <label className="pick">
            <input type="checkbox" checked={chosen.includes(athlete.id)} onChange={() => toggle(athlete.id)} />
            <span>{athlete.name}{athlete.archived ? " (archived)" : ""}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

export default AthletePicker;
