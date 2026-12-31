// Privacy Policy. Public: no sign-in needed. It describes only what the app does today.

import LegalPage from "../components/LegalPage.jsx";

/** The Privacy Policy page (draft until a lawyer has reviewed it). */
function Privacy() {
  return (
    <LegalPage title="Privacy Policy" updated="2026-12-31">
      <p>
        Wield Steel is a tool a coach uses to record and evaluate their athletes&apos; training.
        Only coaches have accounts. Athletes do not sign in: their coach enters their data,
        controls it, and decides what to show them.
      </p>

      <h2>What we store</h2>
      <ul>
        <li>The coach&apos;s sign-in: an email address and a password (held by AWS Cognito, not by us in plain text), and their name.</li>
        <li>About each athlete, as entered by their coach: name, and optionally date of birth, gender and height.</li>
        <li>Each athlete&apos;s training: sessions (date, body weight, sets, planned and performed reps, RIR and weights) and the programs assigned to them.</li>
        <li>The coach&apos;s private notes about athletes and sessions, their programs, and their groups of athletes.</li>
        <li>
          Technical records: our server logs each request&apos;s time, the kind of request, the
          result and an account number, never what was sent. We also count recent attempts on a
          few actions to stop abuse.
        </li>
        <li>The coach&apos;s browser keeps their sign-in tokens so they stay signed in.</li>
      </ul>
      <p>We do not use advertising or analytics trackers, and we do not sell data.</p>

      <h2>Who can see it</h2>
      <ul>
        <li>An athlete&apos;s data can be seen by the coach who entered it, and by no other coach.</li>
        <li>
          Athletes see their data only when their coach shows or gives it to them, for example as
          a spreadsheet. The app&apos;s spreadsheets leave out the coach&apos;s private notes.
        </li>
        <li>
          Anything a coach prints, exports or shows on their screen is then in their hands and
          outside our control.
        </li>
        <li>Our hosting provider (Amazon Web Services) stores and processes the data for us.</li>
      </ul>

      <h2>Athletes&apos; permission and requests</h2>
      <p>
        A coach must have each athlete&apos;s permission to record their data, or a parent&apos;s
        or guardian&apos;s permission for a minor. If you are an athlete (or a parent or
        guardian) and want to see, correct or delete what is stored about you, ask your coach.
        The coach handles these requests: they can export one athlete&apos;s data as a file and
        delete the athlete permanently.
      </p>

      <h2>Download or delete data</h2>
      <p>
        On an athlete&apos;s page a coach can export or delete that athlete. On the Profile page,
        &quot;Download all data&quot; saves everything the coach holds as a file, and &quot;Delete
        my account&quot; permanently deletes all athletes, sessions, notes, programs and the
        coach&apos;s sign-in. Database backups may keep copies for up to 35 days after deletion.
      </p>
      <p>
        A coach can download spreadsheets of athletes&apos; programs and training. These hold
        personal data and, once downloaded, are outside our control.
      </p>
      <p>
        When a coach deletes a session, set, note, program or group, a copy is kept so that it
        can be restored. It can be restored for 24 hours, and is erased within a day after that. Deleting an athlete or an account erases these copies too.
      </p>

      <h2>Contact</h2>
      <p>Questions about data: [support email address to be decided].</p>
    </LegalPage>
  );
}

export default Privacy;
