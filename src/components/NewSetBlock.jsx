// The "New set" box under the blocks: a header bar, then the inputs (passed as
// children: NewLiftSet or NewProgramSet).

/** @param {{ children: import("react").ReactNode }} props */
function NewSetBlock({ children }) {
  return (
    <section className="block">
      <div className="block-header">
        <span className="block-label">New set</span>
      </div>
      <div className="set-scroll set-scroll--editable">{children}</div>
    </section>
  );
}

export default NewSetBlock;
