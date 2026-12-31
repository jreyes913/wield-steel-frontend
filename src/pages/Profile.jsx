// Profile page: the coach's name, exporting everything, and deleting the account.

import { useCallback, useEffect, useState } from "react";
import { signOut } from "aws-amplify/auth";
import { deleteMyAccount, exportMyData, getMe, updateMe } from "../api.js";
import LoadError from "../components/LoadError.jsx";
import SavedNote from "../components/SavedNote.jsx";
import { downloadJson } from "../formHelpers.js";
import { useUnsaved } from "../unsaved.js";
import { useAction } from "../useAction.js";
import { usePageTitle } from "../usePageTitle.js";

/** What has to be typed to delete the account. The backend asks for the same word. */
const CONFIRM_WORD = "DELETE";

function Profile() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [saved, setSaved] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const saving = useAction(setSaveError);
  const downloading = useAction(setDownloadError);
  // The names as last saved.
  const [stored, setStored] = useState({ first: "", last: "" });
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const changed = firstName !== stored.first || lastName !== stored.last;
  useUnsaved(changed);
  usePageTitle("Profile");

  /** @param {import("../types.js").Coach} coach */
  const show = useCallback((coach) => {
    const names = { first: coach.first_name ?? "", last: coach.last_name ?? "" };
    setStored(names);
    setFirstName(names.first);
    setLastName(names.last);
  }, []);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      show(await getMe());
    } catch (err) {
      setLoadError(err.message);
    }
    setLoading(false);
  }, [show]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(event) {
    event.preventDefault();
    const worked = await saving.run(async () => {
      show(await updateMe({ first_name: firstName.trim() || null, last_name: lastName.trim() || null }));
    });
    setSaved(worked);
  }

  async function handleDownload() {
    setDownloaded(false);
    setDownloaded(await downloading.run(async () => downloadJson(await exportMyData(), "wield-steel-data.json")));
  }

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

  if (loading) {
    return <p className="state">Loading…</p>;
  }

  // Without the names there is nothing to edit: saving blank boxes would erase them.
  if (loadError) {
    return (
      <div>
        <h1>Profile</h1>
        <LoadError message={loadError} onRetry={() => { setLoading(true); load(); }} />
      </div>
    );
  }

  return (
    <div>
      <h1>Profile</h1>

      <form onSubmit={handleSubmit}>
        <label>
          First name
          <input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        </label>
        <label>
          Last name
          <input value={lastName} onChange={(e) => setLastName(e.target.value)} />
        </label>
        {saveError && <p className="field-error" role="alert">{saveError}</p>}
        <div className="button-row">
          <button type="submit" disabled={saving.busy}>{saving.busy ? "Saving…" : "Save name"}</button>
          <SavedNote show={saved && !changed} />
        </div>
      </form>

      <h2>Your data</h2>
      <p>
        Download everything you hold here: every athlete with their sessions and your notes, your
        programs and your groups.
      </p>
      {downloadError && <p className="field-error" role="alert">{downloadError}</p>}
      <div className="button-row">
        <button type="button" disabled={downloading.busy} onClick={handleDownload}>
          {downloading.busy ? "Preparing…" : "Download all data"}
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
