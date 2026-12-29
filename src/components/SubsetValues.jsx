// An exercise's numbers inside a set's strip, each under its own label.
// Used by LiftSubsetCell and ProgramSubsetCell.

/** @param {{ values: { label: string, value: number | string }[] }} props */
function SubsetValues({ values }) {
  return (
    <dl className="subset-values">
      {values.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default SubsetValues;
