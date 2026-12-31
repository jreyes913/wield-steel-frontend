// Profile page: the coach's name and unit, exporting everything, and deleting the account.

import { useState } from "react";
import { signOut } from "aws-amplify/auth";
import { deleteMyAccount, exportMyData, updateMe } from "../api.js";
import SavedNote from "../components/SavedNote.jsx";
import WeightUnit from "../components/WeightUnit.jsx";
import { useCoach } from "../coach.js";
import { downloadJson } from "../formHelpers.js";
import { useUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";
import { usePageTitle } from "../usePageTitle.js";

/** What has to be typed to delete the account. The backend asks for the same word. */
const CONFIRM_WORD = "DELETE";

/** The fields as the boxes hold them. @param {import("../types.js").Coach} coach */
const asTyped = (coach) => ({
  first: coach.first_name ?? "",
  last: coach.last_name ?? "",
  unit: coach.weight_unit ?? "",
});

function Profile() {
  const { coach, setCoach } = useCoach();
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [saved, setSaved] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [progress, setProgress] = useState("");
  const saving = useAction(setSaveError);
  const downloading = useAction(setDownloadError);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  // CoachGate has loaded the coach before any page shows.
  const stored = asTyped(coach);
  const [typed, setTyped] = useState(stored);
  const changed = Object.keys(stored).some((name) => typed[name] !== stored[name]);
  useUnsaved(changed);
  usePageTitle("Profile");

  const change = (name, value) => setTyped((current) => ({ ...current, [name]: value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const worked = await saving.run(async () => {
      const updated = await updateMe({
        first_name: typed.first.trim() || null,
        last_name: typed.last.trim() || null,
        // Sent only to set a first unit. Changing it is done below, and converts.
        ...(!coach.weight_unit && typed.unit && { weight_unit: /** @type {"kg" | "lb"} */ (typed.unit) }),
      });
      setCoach(updated);
      setTyped(asTyped(updated));
    });
    setSaved(worked);
  }

  async function handleDownload() {
    setDownloaded(false);
    setProgress("");
    setDownloaded(await downloading.run(async () => {
      const data = await exportMyData(({ done, total, what }) => setProgress(`${done} of ${total} ${what}`));
      downloadJson(data, "wield-steel-data.json");
    }));
  }

  const preparing = progress ? `Preparing… ${progress}` : "Preparing…";

  // Deletes the account, then signs out here. The sign-in is already gone on the server,
  // so a sign-out error doesn't matter. Nothing calls the API after this.
  async function handleDelete(event) {
    event.preventDefault();
    setError("");
    setDeleting(true);
    try {
      await deleteMyAccount();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
      return;
    }
    try {
      await signOut();
    } catch {
      // Ignored on purpose; see above.
    }
  }

  return (
    <div>
      <h1>Profile</h1>

      <form onSubmit={handleSubmit}>
        <label>
          First name
          <input value={typed.first} onChange={(e) => change("first", e.target.value)} />
        </label>
        <label>
          Last name
          <input value={typed.last} onChange={(e) => change("last", e.target.value)} />
        </label>
        {!coach.weight_unit && (
          <>
            <fieldset className="unit-choice">
              <legend>What are your numbers in?</legend>
              {["kg", "lb"].map((unit) => (
                <label key={unit} className="pick">
                  <input type="radio" name="weight-unit" checked={typed.unit === unit} onChange={() => change("unit", unit)} />
                  <span>{unit}</span>
                </label>
              ))}
            </fieldset>
            <p className="hint">
              Choose the unit you have been typing in. Heights go with it: kg means cm, lb means inches.
            </p>
          </>
        )}
        {saveError && <p className="field-error" role="alert">{saveError}</p>}
        <div className="button-row">
          <button type="submit" disabled={saving.busy}>{saving.busy ? "Saving…" : "Save profile"}</button>
          <SavedNote show={saved && !changed} />
        </div>
      </form>

      {coach.weight_unit && (
        <WeightUnit
          onDownload={handleDownload}
          preparing={downloading.busy ? preparing : ""}
          downloaded={downloaded}
          downloadError={downloadError}
        />
      )}

      <h2>Your data</h2>
      <p>
        Download everything you hold here: every athlete with their sessions and your notes, your
        programs and your groups.
      </p>
      {downloadError && <p className="field-error" role="alert">{downloadError}</p>}
      <div className="button-row">
        <button type="button" disabled={downloading.busy} onClick={handleDownload}>
          {downloading.busy ? preparing : "Download all data"}
        </button>
        <SavedNote show={downloaded}>Downloaded</SavedNote>
      </div>

      <h2>Delete my account</h2>
      <p>
        This permanently deletes every athlete, their sessions and your notes, your programs, and
        your sign-in. It cannot be undone, so download your data first.
      </p>
      <form onSubmit={handleDelete}>
        <label>
          Type {CONFIRM_WORD} to confirm
          <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" />
        </label>
        <button type="submit" className="danger" disabled={deleting || confirmText.trim() !== CONFIRM_WORD}>
          {deleting ? "Deleting…" : "Delete my account"}
        </button>
        {error && <p className="field-error" role="alert">{error}</p>}
      </form>
    </div>
  );
}

export default Profile;
