// Dropdown of program days, grouped by program.

/**
 * @param {object} props
 * @param {import("../types.js").AthleteProgram[]} props.programs
 * @param {string} props.value  The chosen day's id as text, or "" for none.
 * @param {(dayId: string) => void} props.onChange
 * @param {boolean} [props.required]
 */
function ProgramDaySelect({ programs, value, onChange, required = false }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} required={required}>
      <option value="">{required ? "Choose a day…" : "No program"}</option>
      {programs
        .filter((program) => program.days.length > 0)
        .map((program) => (
          <optgroup key={program.id} label={program.name}>
            {program.days.map((day) => (
              <option key={day.id} value={day.id}>{day.name}</option>
            ))}
          </optgroup>
        ))}
    </select>
  );
}

export default ProgramDaySelect;
