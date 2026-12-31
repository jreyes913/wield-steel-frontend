# Wield Steel (web)

A small React frontend for the Wield Steel API: a tool for a coach to record and evaluate their
athletes' training. Only coaches sign in. Athletes are records the coach keeps; they have no
account, and see their progress only when the coach shows them the progress report.

## Run it locally

1. Install dependencies (once): `npm install`
2. Make sure `.env.local` exists in the project root with:
   ```
   VITE_API_URL=https://dwclwdsouqbt4.cloudfront.net
   VITE_USER_POOL_ID=us-east-2_LAaNM8OAn
   VITE_USER_POOL_CLIENT_ID=6u276gi81pj6p7jbvmmspp2je6
   ```
   (`.env.local` is gitignored. Restart `npm run dev` after changing it.)
3. Start it: `npm run dev`
4. Open **http://localhost:5173**. It must be exactly this address: the backend's
   CORS settings only allow it, and `vite.config.js` refuses to switch ports.

Other commands: `npm run build` (production build), `npm run lint`, `npm test` (Node's own test
runner, for the rules that need no browser).

## Where the API lives

The frontend calls the API through CloudFront, never API Gateway directly:

```
browser → CloudFront (dwclwdsouqbt4.cloudfront.net) + WAF → API Gateway (r6z25oo3o9) → Lambda
```

- **CloudFront** distribution `EDARORIJXGK3R`: HTTPS only, no caching, passes every
  header except `Host` through (so `Authorization` and CORS still work).
- **WAF** web ACL `wield-steel-waf` (in us-east-1, as CloudFront requires) runs the
  AWS managed Common and SQL-injection rule sets. Blocked requests get a plain
  `403` from CloudFront, which `request()` shows as an error. If a normal-looking
  request gets a 403, check the WAF's sampled requests in the AWS console.
- **API Gateway** stage `$default` is throttled to 200 requests/second (burst 500).
  Over that, calls get `429 Too Many Requests`.
- **Production** builds on Amplify (app `d2gypyesmndbtg`) read `VITE_API_URL` from
  the Amplify app's environment variables, not from `.env.local`. Change it there
  and redeploy if the API address ever changes.

The old `execute-api` address no longer bypasses the WAF: the backend refuses requests that
lack the secret header CloudFront adds.

## Folder structure

```
jsconfig.json         Editor settings: lets VS Code understand imports, JSX and the JSDoc types.
src/
  main.jsx            Starts the app: configures Amplify, loads the styles, adds the router.
  App.jsx             Login wall, coach check, navigation bar and routes. Every page except
                      Athletes is loaded the first time it is opened (see "Bundle size").
  api.js              Every backend call, built on one shared request() helper.
  errorMessages.js    Rewords failed requests for the coach. Every error passes through it.
  types.js            JSDoc types for the backend's data.
  sessionEntry.js     The rules for logging: what each box starts with, what counts as unsaved,
                      planned against performed.
  useResults.js       The state of a session being logged: typed values, Save set, Save all.
  unsaved.js          The warning before unsaved entries are lost. Any form: useUnsaved(changed).
  undo.js             The offer to undo the last delete, and telling the screen to load again.
  useAction.js        Runs one change at a time, so a double click can't add something twice.
  usePageTitle.js     The browser tab's title.
  athleteStats.js     The roster numbers and flags, put into words.
  subsetFields.js     The boxes of an exercise being added or edited, and checking them.
  programFields.js    How a planned exercise's numbers are shown.
  useExercises.js     Loads the exercise list and muscle groups.
  coach.js            The signed-in coach, loaded once and shared with every page.
  units.js            Putting the coach's unit (kg/cm or lb/in) beside numbers.
  formHelpers.js      Small helpers: parsing typed numbers, dates, JSON downloads.
  setSelection.js     useSetSelection: which sets are ticked in a day's sets.
  setActions.js       useSetActions: what Copy and Delete do to the ticked sets.
  showCell.js         Scrolls a set's cell into view when it turns into inputs.
  blocks.js           Groups a day's sets into Blocks A, B, C… by their exercises (display only).
  exerciseSearch.js   The exercise picker's search.
  chartSetup.js       Registers the Chart.js pieces the charts use, with the dark theme colours.
  glossary.js         Plain-language explanations of lifting terms, roster numbers and metrics.
  exerciseInfo.js     Difficulty and Complexity helpers.
  pages/
    Athletes.jsx      The roster: flagged athletes first, add athlete, groups, archived.
    Athlete.jsx       One athlete: log a session, numbers, charts, sessions, programs, notes,
                      edit, archive, export, delete.
    LiftDetail.jsx    One session: log it, change its sets, compare with a past lift, note it.
    Report.jsx        The progress report to show an athlete, on screen or printed.
    Programs.jsx      List of programs + form to create one.
    ProgramDetail.jsx One program: assigned athletes, name and dates, days.
    Exercises.jsx     Every exercise with its Difficulty and Complexity (read-only).
    Export.jsx        Excel: program sheets and training data (ProgramExport, DataExport).
    Profile.jsx       The coach's name and unit (kg or lb, converting on a change); download all data; delete the account.
    GetStarted.jsx    How to use the app and what the words mean.
    Privacy.jsx       Privacy Policy (public, draft). Terms.jsx is the Terms of Service.
  components/
    CoachGate.jsx     Asks the backend whether the sign-in is a coach before showing anything.
    NavBar.jsx, LegalPage.jsx, SiteFooter.jsx
    Athletes:  AthleteForm, AthletePicker, ManageGroups, GroupFilter, AssignedAthletes,
               LogSession, KeyNumbers, NotesList
    Sessions:  LiftSetList, LiftSetColumn, LiftSubsetCell, SubsetEntry, NewLiftSet,
               SessionSummary, ApplyProgramForm, ProgramDaySelect, CompareLiftPicker,
               LiftDatePicker, HistoricalLiftPanel, SessionForm
    Programs:  ProgramDayCard, ProgramSetColumn, ProgramSubsetCell, NewProgramSet,
               ProgramForm
    Shared:    UndoBar, UnitHint, SetBlock, SetLead, SetActionsToolbar, SetsSummary, SubsetValues, SubsetForm,
               NewSetBlock, ExerciseSelect, SavedNote, PageError, LoadError
    Charts:    BodyWeightChart, StrengthChart, DailyMaxChart
  styles/
    index.css         Imports the files below, in the order they apply. Keep that order.
    tokens.css        The brand guide's dark palette, spacing, fonts and type scale (the only
                      place the brand is set). Dark only, with no rounded corners.
    athletes.css      Roster, athlete page, groups, notes.
    picker.css        The exercise picker.
    undo.css          The undo bar and the room made for it.
    logging.css       Entry boxes, unsaved marking, save bar, planned against performed, report.
    print.css         Prints the progress report black on white.
    ...               One file per part of the app; each says what it covers at the top.
```

## Logging a session

"Log a session" creates the lift and applies the chosen program day in one request. Every
subset's reps, RIR and weight are always-open boxes. A subset with nothing saved is prefilled
with its targets (and the last weight used when there is no target weight). Prefilled and typed
values are drawn dashed and marked "Not saved" until **Save set** or **Save all** sends them to
`PUT /lifts/{id}/results`. Leaving with entries that aren't saved asks first. Enter moves to the
next box. Emptying a set's reps and saving marks it skipped.

## Undo

Deleting a set, exercise, session, note, program day, program or group asks no questions: the
delete answers with an `undo_id`, and a bar at the bottom offers Undo (`undo.js`,
`components/UndoBar.jsx`) until it is used, dismissed, replaced by another delete, or the coach
reloads or signs out. The backend keeps the copy for 24 hours. Anything that would lose typed
entries, which can't be restored, still asks first: give a new form's container an
`<UnsavedScope>` if a delete can remove it. Deleting an athlete or an account is permanent.

A component that shows data which a restore can change calls `useDataChange(reload)`.

## Coaches only

After sign-in the app calls `GET /me`. A sign-in with no coach record gets 403, and the app shows
the backend's message and a Sign out button. Coaches are added by hand in the database (see the
backend README).

## Look and feel

The brand guide is implemented in `src/styles/tokens.css` (palette, spacing, fonts) and the type
scale in `base.css`. Fonts (Poppins, Parkinsans, Noto Serif Kannada) load from Google Fonts in
`index.html`. The guide has one background colour, so panels and borders are derived from it in
`tokens.css`. Page titles are `h1`; card and section titles use `h4`, because the guide's `h2` and
`h3` sizes are too large beside form controls. To keep the boxed look, don't add `border-radius`.

## Exercise ratings

Exercises can have a **Difficulty** (1–5, how taxing to train hard) and a **Complexity**
(Low, Moderate or High, how much technique). Both come from the backend's `GET /exercises`
and are entered directly in the database; the app only displays them. Many exercises have
neither yet, so everything treats them as optional. The exercise picker shows them (`Difficulty 4 of 5 · High complexity`),
`/exercises` lists them, and each lift and program day summarises them. The summary says how
many exercises it could not rate. The wording lives in `glossary.js`, the maths in
`exerciseInfo.js`.

## Types and editor hints

The project is plain JavaScript, but `jsconfig.json` and the JSDoc comments give VS Code
autocomplete, hover docs and error underlines. The backend's data shapes are defined once in
`src/types.js`; `api.js` uses them for its return types and components use them for their
props. When the backend adds a field, add it to `types.js`.

To check the whole project for type errors from the terminal (this downloads TypeScript temporarily and adds nothing to the project):

```
npx -p typescript@5 tsc -p jsconfig.json
```

## Bundle size

- **Pages load on demand.** `App.jsx` uses `React.lazy`, so only the Athletes page ships in the
  first download. Chart.js is only fetched when an athlete's page is opened.
- **The sign-in page is most of what's left.** Amplify's Authenticator (with its state
  machine, QR-code and form libraries) is about 400 kB of the first download. It wraps the
  whole app, so everyone needs it before anything else shows.
- **Amplify styles are trimmed.** `src/styles/amplify.css` imports only the parts of
  Amplify's stylesheet the Authenticator uses, instead of all of `styles.css`.
- To see what is in the bundle, build with `npx vite build --sourcemap --outDir /tmp/bundle`
  and open the result in a bundle analyzer run through `npx`. Don't add one as a dependency.

## How a request flows

Take "add an athlete" as an example:

1. On `Athletes.jsx`, the form's submit handler calls `createAthlete(fields)` (from `api.js`).
   Pages never call `fetch` themselves.
2. `createAthlete` calls the shared `request("POST", "/athletes", fields)`.
3. `request()` asks Amplify for the current session (`fetchAuthSession()`, which refreshes an
   expired token) and sends the call with `Authorization: Bearer <access token>`.
4. The call goes to CloudFront, where the WAF screens it (see "Where the API lives"), then to
   API Gateway, which checks the token. The Lambda works out which coach is signed in **from the
   token**, so the frontend never sends a coach id.
5. The Lambda replies with JSON. On failure (`{"error": ...}` or API Gateway's
   `{"message": ...}`) `request()` throws an `Error`, reworded by `errorMessages.js`.
6. The page shows the error, or reloads so the screen shows what was actually saved.

Pages follow the same shape: `loading` and `error` state, a `load()` called from `useEffect`, and
a reload after each change. A page about one athlete or lift is keyed by its id, so one athlete's
data is never shown under another's name.

## Add a new API call

In `src/api.js`, add one exported function next to the related ones, with a JSDoc comment naming
the argument and result types (add the type to `src/types.js` if it is new). Send empty optional
fields as `null`, not `""`.

## Add a new page

1. Create `src/pages/MyPage.jsx`, following a simple page such as `Programs.jsx`.
2. In `src/App.jsx`, load it with `lazy` and add a `<Route>`.
3. To put it in the navigation, add a link in `src/components/NavBar.jsx`.

## Backend behavior worth knowing

- Anything that belongs to another coach comes back as 404.
- `PUT` changes only the fields you send. `PUT /lifts/{id}/results` needs reps, RIR and weight
  for every subset it names, and saves all of them or none.
- A program day's targets are copied into the lift. Changing the program later changes nothing
  already logged. A lift follows one day only (409 for another).
- Deleting a large athlete or account can answer 202; `api.js` repeats the request until done.
- `reps`, `rir` and `height` are whole numbers; `weight` and `body_weight` can be decimals; dates
  are `YYYY-MM-DD`.
- `weight_unit` (`kg`, `lb` or null) is the unit numbers are stored in. Changing it
  (`POST /me/weight-unit`) converts them; every change sends the unit on screen, and a stale one is 409.
- The API allows GET, POST, PUT and DELETE only (CORS).

## Legal pages

`/privacy` and `/terms` are routed outside the sign-in wall in `App.jsx`, so they open without an
account. Both carry a "Last updated" date (change `updated` on the `LegalPage` whenever the text
changes) and are marked "Draft: have a lawyer review before launch.", with placeholders for the
support email, backup retention and governing law. Sign-up stays hidden (`hideSignUp`).

## Staging

Give the Amplify staging branch its own branch environment variables: `VITE_API_URL`,
`VITE_USER_POOL_ID` and `VITE_USER_POOL_CLIENT_ID`, pointing at the staging API and Cognito pool.
Locally, put the same three in `.env.local`. Don't put real user data in staging.
