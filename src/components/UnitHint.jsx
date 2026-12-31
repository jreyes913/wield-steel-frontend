// Shown once where weights are typed, until the coach has said which unit they use.

import { Link } from "react-router-dom";
import { useUnit } from "../coach.js";

function UnitHint() {
  if (useUnit()) return null;
  return (
    <p className="hint">
      <Link className="unit-link" to="/profile">Choose kg or lb on Profile</Link> to label your weights.
    </p>
  );
}

export default UnitHint;
