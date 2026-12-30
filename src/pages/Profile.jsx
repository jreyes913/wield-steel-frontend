// Profile page: the coach's name, exporting everything, and deleting the account.

import { useEffect, useState } from "react";
import { signOut } from "aws-amplify/auth";
import { deleteMyAccount, exportMyData, getMe, updateMe } from "../api.js";
import { downloadJson } from "../formHelpers.js";

/** What has to be typed to delete the account. The backend asks for the same word. */
const CONFIRM_WORD = "DELETE";

function Profile() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const coach = await getMe();
        setFirstName(coach.first_name ?? "");
        setLastName(coach.last_name ?? "");
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaved(false);
    try {
      const coach = await updateMe({
        first_name: firstName.trim() || null,
        last_name: lastName.trim() || null,
      });
      setFirstName(coach.first_name ?? "");
      setLastName(coach.last_name ?? "");
      setSaved(true);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDownload() {
    setError("");
    try {
      downloadJson(await exportMyData(), "wield-steel-data.json");
    } catch (err) {
      setError(err.message);
    }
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

  return (
    <div>
      <h1>Profile</h1>
      {error && <p className="state state--error" role="alert">{error}</p>}
      {saved && <p className="success">Saved.</p>}

      <form onSubmit={handleSubmit}>
        <label>
          First name
          <input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        </label>
        <label>
          Last name
          <input value={lastName} onChange={(e) => setLastName(e.target.value)} />
        </label>
        <button type="submit">Save</button>
      </form>

      <h2>Your data</h2>
      <p>
        Download everything you hold here: every athlete with their sessions and your notes, your
        programs and your groups.
      </p>
      <button type="button" onClick={handleDownload}>Download all data</button>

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
      </form>
    </div>
  );
}

export default Profile;
