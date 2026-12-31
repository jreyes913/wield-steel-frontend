# UX audit: low friction for non-technical coaches

Date: 2026-12-31. Criteria (C1–C17) are those of the task brief. Lines are those of commit `ad596c9`,
before the changes.

## Assumptions

- **Product:** a tool for a coach to record and evaluate their athletes' training.
- **Users:** coaches. They know lifting words such as rep, set and 1RM, but not software words.
- **Main tasks:** (1) add an athlete, (2) plan a program and assign it, (3) log a session.
- **Off limits:** the brand in `tokens.css`, sign-in behavior, legal and consent text, the backend.

The main tasks were walked through in a browser, signed in to the live backend, using throwaway
records that were deleted afterwards.

## Findings

| # | Screen or flow | File and line | Criterion | What the user experiences | Severity | Fix | Status |
|---|---|---|---|---|---|---|---|
| 1 | Program and session: Add set, Add day, notes, copy | `components/NewLiftSet.jsx:24`, `components/NewProgramSet.jsx:22`, `pages/ProgramDetail.jsx:68`, `components/NotesList.jsx:50`, `setActions.js:22` | C4 | A double click adds the set twice (reproduced). Buttons show no progress. | High | One action at a time, with the button disabled while it runs (`useAction.js`) | Fixed |
| 2 | Program page errors | `pages/ProgramDetail.jsx:96`, `components/NewProgramSet.jsx:23` | C7 | "Choose an exercise first" appears at the top of the page, above the visible area. The button seems to do nothing. | High | Form errors show beside the button; other errors stick to the bottom of the screen | Fixed |
| 3 | Leaving with typed work | `unsaved.js:18`, `components/NotesList.jsx:19`, `components/AssignedAthletes.jsx:18`, `components/ManageGroups.jsx:16` | C6 | Only a session's set boxes warned. Typed notes, ticked athletes, new sets and form edits vanished silently (reproduced). | High | Every form reports unsaved work to one shared guard | Fixed |
| 4 | Program and session edit forms | `pages/ProgramDetail.jsx:41`, `pages/LiftDetail.jsx:57` | C6 | Adding a set resets a name, date or body weight typed but not saved. | High | Reloads no longer touch the forms | Fixed |
| 5 | Copy or delete sets fails | `setActions.js:32`, `setActions.js:49` | C4, C7 | The message is cleared by the reload at once, so a failed delete looks like nothing happened. | High | Reload first, then show the message | Fixed |
| 6 | Copying a planned set | `components/LiftSetList.jsx:40` | C6 | The numbers on screen that aren't saved yet are missing from the copy. | Medium | The copy keeps them, still marked "Not saved" | Fixed |
| 7 | Number boxes when adding a set | `components/SubsetFields.jsx:32`, `formHelpers.js:10` | C7 | -3 reps is accepted. Text a number box can't read is saved as blank. | Medium | Checked before sending, naming the box | Fixed |
| 8 | All failures | `api.js:68`, `api.js:75` | C7, C10 | "Failed to fetch", "Internal server error", "body_weight must be…" | Medium | Reworded in `errorMessages.js` | Fixed |
| 9 | Pages that fail to load | `pages/Athlete.jsx:123`, `pages/LiftDetail.jsx:128`, `pages/ProgramDetail.jsx:83`, `pages/Report.jsx:37`, `pages/Exercises.jsx:40`, `pages/Programs.jsx:72` | C1, C7 | An error and no way to retry. | Medium | Try again button | Fixed |
| 10 | Profile fails to load | `pages/Profile.jsx:26` | C6 | Blank name boxes that, if saved, would erase the real name. | Medium | The form shows only once the name has loaded | Fixed |
| 11 | After saving | `pages/ProgramDetail.jsx:54`, `components/AssignedAthletes.jsx:36`, `components/ManageGroups.jsx:20`, `pages/LiftDetail.jsx:76`, `pages/Athlete.jsx:79` | C4 | No sign that it worked. | Medium | "Saved" beside the button, only after success | Fixed |
| 12 | Creating a program | `pages/Programs.jsx:32` | C1, C3 | The program joins a table and nothing says to add days next. | Medium | Opens the new program, whose empty state says what to do | Fixed |
| 13 | Words | `pages/LiftDetail.jsx:150`, `components/CompareLiftPicker.jsx:65`, `components/ApplyProgramForm.jsx:49`, `components/SetsSummary.jsx:35`, `programFields.js:61` | C10 | "Lift" and "session" for the same thing; "Apply"; "2 Low"; "Load" for weight. | Medium | One term each: session, Add these sets, Complexity: 2 low, Weight | Fixed |
| 14 | RIR and % 1RM boxes | `components/NewSetBlock.jsx:6`, `programFields.js:29` | C15 | RIR is explained only on Get Started. Typing in % 1RM empties Weight without saying why. | Medium | A one-line hint above the sets | Fixed |
| 15 | Delete dialogs | `setActions.js:38`, `pages/Programs.jsx:53`, `components/ProgramDayCard.jsx:63` | C5 | They don't say that it is permanent or that logged sessions stay. | Medium | Both are stated | Fixed |
| 16 | Archive | `pages/Athlete.jsx:85`, `pages/Athlete.jsx:142` | C4, C5 | The confirmation is off screen at the top. Nothing says that archiving can be undone. | Medium | Confirmed beside the button, with how to undo it | Fixed |
| 17 | Too many main buttons on a program | `pages/ProgramDetail.jsx:114`, `components/AssignedAthletes.jsx:65` | C1 | Every form's button is equally bright. | Medium | Only Add set and Add day are bright | Fixed |
| 18 | Notes and body weight fail to load | `components/NotesList.jsx:29`, `components/BodyWeightChart.jsx:49` | C7 | "No notes yet" under an error, as if the notes were gone. | Medium | Only the error shows | Fixed |
| 19 | Sign-in page | `App.jsx:27` | C2, C3 | No product name, and no hint of which username to use. | Low | Name, one-line purpose, where to find the username | Fixed |
| 20 | Browser tabs and history | `index.html:7` | C2 | Every page is called "Wield Steel". | Low | Each page has its own title, and new pages open at the top | Fixed |
| 21 | Dates | `pages/Athletes.jsx:32`, `pages/Athlete.jsx:172`, `pages/LiftDetail.jsx:142` | C10 | 2026-12-31 | Low | Dec 31, 2026, in the browser's own style | Fixed |
| 22 | Height and body weight | `components/AthleteForm.jsx:35`, `components/LogSession.jsx:27` | C7, C13 | "Must be a whole number" doesn't help someone who typed 5'11. | Low | The message gives an example | Fixed |
| 23 | Strength chart | `components/StrengthChart.jsx:29` | C13 | Always starts empty. | Low | Starts on the athlete's main exercise | Fixed |
| 24 | Bars stuck to the screen edges | `styles/logging.css:80` | C16 | They can cover the control that has keyboard focus. | Low | Scroll padding | Fixed |
| 25 | Deleting sets, sessions, notes, days, programs | `setActions.js:36`, `pages/Athlete.jsx:99` | C5 | No undo. | Medium | An “Undo” bar after every such delete; the backend keeps a copy for 24 hours | Fixed |
| 26 | Program page order | `pages/ProgramDetail.jsx:98` | C1 | Days, the main content, come below assignments and dates. | Medium | Order: Days, Assigned athletes, Name and dates | Fixed |
| 27 | Units | `glossary.js:26` | C10, C13 | Weight, body weight and height have no unit, and body weight can't be 80.5. | Medium | “Weights in: kg / lb” on Profile (heights follow: cm or in), labels only; body weight takes decimals | Fixed |
| 28 | "Username" on sign-in | `App.jsx:71` | C10 | People expect "Email" if that is what they were given. | Low | Both user pools sign in by email, so the box says Email, and the invitation email gives the address | Fixed |
| 29 | Exercise dropdown | `exerciseInfo.js:20` | C10, C14 | 66 exercises with ratings such as "2/5 · Low", and no search. | Low | A searchable picker, with “Difficulty 2 of 5 · Low complexity” on a second line | Fixed |
| 30 | Logo goes home | `components/NavBar.jsx:18` | C12 | There is no logo. Athletes is the home link. | Low | “Wield Steel” in the menu bar, linked home | Fixed |

## Already met, left alone

- **C8, C9:** nothing is sold, and only a first name is needed to add an athlete.
- **C11:** every action has a text label. The calendar arrows have accessible names.
- **C2 (navigation):** same place on every page, with the current section underlined.
- **C6 (session boxes):** values that aren't saved are marked in words as well as color.
- **C16:** labels, focus rings and 44 px touch targets were in place. No page scrolls sideways at 360 px.

No translation system exists, so no strings need translating.
