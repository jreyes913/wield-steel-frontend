// Get Started page: how to use the app, then what the lifting terms, roster
// numbers and chart metrics mean. It is plain text with no data to load, so it has no loading or
// error state. The wording lives in glossary.js.

import { Link } from "react-router-dom";
import { usePageTitle } from "../usePageTitle.js";
import { EXERCISE_TERMS, METRIC_HELP, ROSTER_TERMS, TERMS } from "../glossary.js";

// Metric name (as in the Strength chart's dropdown) -> its glossary key.
const METRICS = [
  ["Weight", "weight"],
  ["Estimated 1RM (per set)", "e1rm"],
  ["Daily 1RM", "daily_1rm"],
  ["Intensity", "intensity"],
  ["Load", "load"],
  ["Volume", "volume"],
];

function GetStarted() {
  usePageTitle("Get Started");
  return (
    <div>
      <h1>Get Started</h1>

      <section className="card">
        <h4>Set your unit</h4>
        <p>
          On <Link to="/profile">Profile</Link>, choose <strong>Weights in: kg or lb</strong>. Heights
          follow it (cm or inches). If you change unit later, the numbers you have entered are converted.
        </p>
      </section>

      <section className="card">
        <h4>Add your athletes</h4>
        <ol className="steps">
          <li>On <strong>Athletes</strong>, press Add athlete. Only a first name is needed. Athletes have no account; you enter everything, with their permission.</li>
          <li>Use <strong>Manage groups</strong> to group them, then filter the roster by group.</li>
          <li>Athletes who need attention are listed first, each with the reason.</li>
        </ol>
      </section>

      <section className="card">
        <h4>Log a session</h4>
        <ol className="steps">
          <li>Open an athlete and fill in <strong>Log a session</strong>: the date, their body weight if you like, and the program day they are doing. Then press <strong>Start session</strong>.</li>
          <li>Planned sets arrive filled in with the target reps, RIR and weight (or the weight used last time). <strong>Dashed boxes are not saved yet.</strong> Change what differs, then press <strong>Save</strong> on a set or <strong>Save all</strong>.</li>
          <li>Enter moves to the next box. For a skipped set, empty its reps before saving.</li>
          <li>Without a program, add sets under <strong>New set</strong>. Tick a set to add a second exercise to it, copy it or delete it.</li>
          <li>Once something is saved, <strong>Planned and performed</strong> shows missed reps and skipped sets.</li>
        </ol>
      </section>

      <section className="card">
        <h4>Plan with programs</h4>
        <ol className="steps">
          <li>On <strong>Programs</strong>, create a program. It opens so you can add days such as Leg day.</li>
          <li>Add sets with reps, RIR and either a weight or a % of 1RM.</li>
          <li>Under <strong>Assigned athletes</strong>, tick who follows it and save.</li>
          <li>Changing a program later never changes sessions already logged.</li>
        </ol>
      </section>

      <section className="card">
        <h4>Review and show progress</h4>
        <ol className="steps">
          <li>An athlete&apos;s page has their charts, past sessions and your private notes.</li>
          <li>On a session, <strong>Compare with a past session</strong> shows an earlier one of theirs beside it.</li>
          <li><strong>Progress report</strong> is the page to show or print for the athlete. It has no notes, flags or other athletes.</li>
          <li><strong>Archive</strong> hides an athlete from the roster. <strong>Delete athlete</strong> removes their data for good.</li>
        </ol>
      </section>

      <section className="card">
        <h4>Get it into Excel</h4>
        <ol className="steps">
          <li><strong>Program sheet</strong>, on <Link to="/export">Excel</Link> or a program&apos;s page: a workbook to print or send, one per athlete, with room to write results in. A % 1RM with no estimate is left blank and marked.</li>
          <li><strong>Training data</strong>, on Excel or an athlete&apos;s page: tables of what was performed, for your own pivot tables and charts. Planned sets that weren&apos;t done are left out.</li>
          <li>To keep your charts between downloads, build them in a workbook of your own: <strong>Data → Get Data → From Excel Workbook</strong>, pick the download and load its tables. Save later downloads over the same file, then press <strong>Refresh All</strong> (in Excel on Windows or Mac).</li>
        </ol>
      </section>

      <section className="card">
        <h4>Undo a delete</h4>
        <p>
          Deleting a set, exercise, session, note, program day, program or group shows
          <strong> Undo</strong> at the bottom of the screen. It stays there until you use or
          dismiss it, delete something else, reload or sign out. Deleting an athlete or your
          account can&apos;t be undone.
        </p>
      </section>

      <section className="card">
        <h4>The roster numbers</h4>
        <dl className="glossary">
          {ROSTER_TERMS.map(({ term, meaning }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card">
        <h4>Lifting terms</h4>
        <dl className="glossary">
          {TERMS.map(({ term, meaning }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card">
        <h4>Exercise ratings</h4>
        <p>
          Each exercise can have a Difficulty and a Complexity, shown when you choose an
          exercise (search by its name or muscle) and listed on the <Link to="/exercises">Exercises</Link> page. Sessions and
          program days summarise them.
        </p>
        <dl className="glossary">
          {EXERCISE_TERMS.map(({ term, meaning }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card">
        <h4>Strength metrics</h4>
        <p>
          Charted per exercise. A set needs weight and reps to appear. A 1RM needs RIR 0–5;
          intensity and load also need an RIR and a 1RM from that day.
        </p>
        <dl className="glossary">
          {METRICS.map(([label, key]) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{METRIC_HELP[key]}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

export default GetStarted;
