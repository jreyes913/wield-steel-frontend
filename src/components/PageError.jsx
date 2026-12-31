// A failed action's message, kept at the bottom of the screen so it is seen wherever on a
// long page the button was. Put it last inside the page.

/** @param {{ message: string }} props */
function PageError({ message }) {
  if (!message) return null;
  return (
    <div className="save-bar">
      <p className="state state--error" role="alert">{message}</p>
    </div>
  );
}

export default PageError;
