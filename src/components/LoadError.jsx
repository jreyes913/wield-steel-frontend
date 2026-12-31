// Shown in place of a page that couldn't load: why, a way to try again, and a way back.

import { Link } from "react-router-dom";

/**
 * @param {object} props
 * @param {string} props.message
 * @param {() => void} props.onRetry
 * @param {string} [props.backTo]
 * @param {string} [props.backLabel]
 */
function LoadError({ message, onRetry, backTo, backLabel }) {
  return (
    <div>
      <p className="state state--error" role="alert">{message}</p>
      <div className="button-row">
        <button type="button" className="primary" onClick={onRetry}>Try again</button>
        {backTo && <Link className="back-link" to={backTo}>{backLabel}</Link>}
      </div>
    </div>
  );
}

export default LoadError;
