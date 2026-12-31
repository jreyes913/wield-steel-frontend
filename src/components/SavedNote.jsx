// "Saved" beside a form's button. Always on the page, so screen readers announce the change.

/** @param {{ show: boolean, children?: import("react").ReactNode }} props  show: only once a save has succeeded. */
function SavedNote({ show, children = "Saved" }) {
  return <span role="status" className="success">{show && <>✓ {children}</>}</span>;
}

export default SavedNote;
