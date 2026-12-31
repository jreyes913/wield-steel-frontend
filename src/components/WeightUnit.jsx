// Changing the unit after one has been chosen. Either the stored numbers are converted, or, if
// they were in the other unit all along, only the label changes.

import { useState } from "react";
import SavedNote from "./SavedNote.jsx";
import { changeWeightUnit, getMe, getUnitCounts } from "../api.js";
import { useCoach } from "../coach.js";
import { useAction } from "../useAction.js";

/**
 * @param {object} props
 * @param {() => void} props.onDownload
 * @param {string} props.preparing  The progress of a download under way, or "".
 * @param {boolean} props.downloaded
 * @param {string} props.downloadError
 */
function WeightUnit({ onDownload, preparing, downloaded, downloadError }) {
  const { coach, setCoach } = useCoach();
  const have = coach.weight_unit;
  const to = have === "kg" ? "lb" : "kg";
  const [counts, setCounts] = useState(/** @type {import("../types.js").UnitCounts | null} */ (null));
  const [convert, setConvert] = useState(true);
  const [confirmText, setConfirmText] = useState("");
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  const { busy, run } = useAction(setError);

  async function open() {
    setDone("");
    setConvert(true);
    setConfirmText("");
    await run(async () => setCounts(await getUnitCounts()));
  }

  async function handleChange(event) {
    event.preventDefault();
    await run(async () => {
      try {
        await changeWeightUnit(convert ? { to, convert } : { to, convert, confirm: to });
      } finally {
        // Also after a failure: a conversion that started has to be finished first.
        setCoach(await getMe());
      }
      setCounts(null);
      setDone(convert ? `Converted to ${to}` : `Now labelled ${to}`);
    });
  }

  return (
    <section className="card">
      <h4>Weights in {have}</h4>
      <p>Heights are in {have === "kg" ? "cm" : "inches"}.</p>
      {!counts && (
        <div className="button-row">
          <button type="button" disabled={busy} onClick={open}>Change to {to}</button>
          <SavedNote show={done !== ""}>{done}</SavedNote>
        </div>
      )}
      {counts && (
        <form onSubmit={handleChange}>
          <label className="pick">
            <input type="radio" name="unit-change" checked={convert} onChange={() => setConvert(true)} />
            <span>Convert my numbers from {have} to {to}</span>
          </label>
          <label className="pick">
            <input type="radio" name="unit-change" checked={!convert} onChange={() => setConvert(false)} />
            <span>My numbers are already in {to}: change the label only</span>
          </label>
          {convert ? (
            <>
              <p>
                This changes {counts.weights} weights, {counts.body_weights} body weights and{" "}
                {counts.heights} heights. Weights typed into notes or names stay as written, and so do
                files you have already downloaded. You won&apos;t be able to undo earlier deletes.
              </p>
              <div className="button-row">
                <button type="button" disabled={preparing !== ""} onClick={onDownload}>
                  {preparing || "Download all data first"}
                </button>
                <SavedNote show={downloaded}>Downloaded</SavedNote>
              </div>
              {downloadError && <p className="field-error" role="alert">{downloadError}</p>}
            </>
          ) : (
            <label>
              Type {to} to confirm
              <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" />
            </label>
          )}
          <div className="button-row">
            <button type="submit" className="primary" disabled={busy || preparing !== "" || (!convert && confirmText.trim() !== to)}>
              {busy ? "Working…" : convert ? `Convert to ${to}` : `Label as ${to}`}
            </button>
            <button type="button" disabled={busy} onClick={() => setCounts(null)}>Cancel</button>
          </div>
        </form>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
    </section>
  );
}

export default WeightUnit;
