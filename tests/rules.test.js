import assert from "node:assert/strict";
import test from "node:test";
import { errorMessage } from "../src/errorMessages.js";
import { describeRatings } from "../src/exerciseInfo.js";
import { searchExercises } from "../src/exerciseSearch.js";
import { boxValue, daysBefore, formatDate, fromBase64, parseEntry } from "../src/formHelpers.js";
import { entryFor, parseValues } from "../src/sessionEntry.js";
import { PERFORMED_FIELDS, readSubset, TARGET_FIELDS } from "../src/subsetFields.js";
import { currentOffer, dismissUndo, offerUndo, undoLast } from "../src/undo.js";
import { amount, heightUnit, withUnit } from "../src/units.js";
import { describeSet } from "../src/sessionEntry.js";

test("errors name fields as the forms do, and never show codes", () => {
  assert.equal(errorMessage(400, "body_weight must be a whole number"), "Body weight must be a whole number");
  assert.equal(errorMessage(400, "start_date must be YYYY-MM-DD"), "Start date must be a full date");
  assert.equal(errorMessage(400, "first_name can be at most 100 characters"), "First name can be at most 100 characters");
  assert.equal(errorMessage(400, "name cannot be empty"), "Name cannot be empty");
  assert.equal(errorMessage(400, "Missing field(s): first_name, date"), "Fill in: First name, Date.");
  assert.doesNotMatch(errorMessage(500, "Internal server error"), /500|Internal/);
  assert.doesNotMatch(errorMessage(403), /403/);
  assert.match(errorMessage(401, "Unauthorized"), /signed out/);
});

test("errors the backend already words for people pass through", () => {
  for (const [status, text] of [
    [403, "This sign-in isn't a coach"],
    [409, "You already have a group with that name"],
    [429, "Too many attempts. Please try again later."],
  ]) {
    assert.equal(errorMessage(status, text), text);
  }
});

test("a date is shown as the same day it was stored", () => {
  assert.match(formatDate("2026-10-31"), /31/);
  assert.match(formatDate("2026-01-01"), /2026/);
});

test("typed numbers: comma decimals, blanks, and refusing what isn't one", () => {
  assert.equal(parseEntry("22,5", false), 22.5);
  assert.equal(parseEntry(" ", true), null);
  assert.equal(parseEntry("-3", true), undefined);
  assert.equal(parseEntry("5'11", true), undefined);
});

test("adding an exercise refuses bad numbers instead of dropping them", () => {
  const typed = { exercise: "4", reps: "5", rir: "", weight: "100" };
  assert.deepEqual(readSubset(PERFORMED_FIELDS, typed).values, { exercise_id: 4, reps: 5, rir: null, weight: 100 });
  assert.match(readSubset(PERFORMED_FIELDS, { ...typed, exercise: "" }).error, /exercise/);
  assert.match(readSubset(PERFORMED_FIELDS, { ...typed, reps: "-3" }).error, /^Reps/);
  assert.match(readSubset(PERFORMED_FIELDS, { ...typed, weight: "abc" }).error, /^Weight/);
});

test("% 1RM must be above 0 and at most 200", () => {
  const typed = { exercise: "4", reps: "5", rir: "", weight: "", percent_1rm: "80" };
  assert.equal(readSubset(TARGET_FIELDS, typed).values.percent_1rm, 80);
  assert.match(readSubset(TARGET_FIELDS, { ...typed, percent_1rm: "0" }).error, /1RM/);
  assert.match(readSubset(TARGET_FIELDS, { ...typed, percent_1rm: "201" }).error, /1RM/);
});

test("a planned set starts with its targets, marked unsaved", () => {
  const subset = { id: 1, reps: null, rir: null, weight: null, target_reps: 5, target_rir: 2, target_weight: null };
  const entry = entryFor(subset, { reps: 5, rir: 1, weight: 90 }, {});
  assert.deepEqual(entry.values, { reps: "5", rir: "2", weight: "90" });
  assert.equal(entry.needsSaving, true);
  assert.deepEqual(parseValues(entry.values).result, { reps: 5, rir: 2, weight: 90 });
});

const GROUPS = [{ id: 1, name: "Chest" }, { id: 2, name: "Arms" }];
const EXERCISES = [
  { id: 1, name: "BB Bench Press", muscle_group_id: 1, difficulty: 4, complexity: "High" },
  { id: 2, name: "BB Curls", muscle_group_id: 2, difficulty: 2, complexity: null },
  { id: 3, name: "DB Curls", muscle_group_id: 2, difficulty: null, complexity: null },
];
const found = (query) => searchExercises(EXERCISES, GROUPS, query).flatMap((g) => g.exercises.map((e) => e.id));

test("exercise search: any case, words in any order, by name or muscle group", () => {
  assert.deepEqual(found(""), [1, 2, 3]);
  assert.deepEqual(found("  press BENCH "), [1]);
  assert.deepEqual(found("arms"), [2, 3]);
  assert.deepEqual(found("curls arms bb"), [2]);
  assert.deepEqual(found("squat"), []);
  assert.deepEqual(searchExercises(EXERCISES, GROUPS, "curl").map((g) => g.name), ["Arms"]);
});

test("ratings are put into words, leaving out what is missing", () => {
  assert.equal(describeRatings(EXERCISES[0]), "Difficulty 4 of 5 · High complexity");
  assert.equal(describeRatings(EXERCISES[1]), "Difficulty 2 of 5");
  assert.equal(describeRatings(EXERCISES[2]), "");
});

test("a unit only labels numbers, and none is shown until one is chosen", () => {
  assert.equal(amount(80.5, "kg"), "80.5 kg");
  assert.equal(amount(80.5, "lb"), "80.5 lb");
  assert.equal(amount(80.5, null), "80.5");
  assert.equal(amount(null, "kg"), "–");
  assert.equal(withUnit("Weight", null), "Weight");
  assert.equal(withUnit("Weight", "lb"), "Weight (lb)");
  assert.deepEqual([heightUnit("kg"), heightUnit("lb"), heightUnit(null)], ["cm", "in", null]);
  assert.equal(describeSet({ reps: 5, rir: 2, weight: 225 }, "lb"), "5 × 225 lb, RIR 2");
  assert.equal(describeSet({ reps: 5, rir: null, weight: null }, "kg"), "5 × –");
  assert.equal(parseEntry("80,5", false), 80.5);
});

test("undo: a failure keeps the offer, success says restored, a new delete replaces it", async () => {
  offerUndo("a", "3 sets");
  const asked = [];
  await undoLast(async () => {
    throw Object.assign(new Error("Offline."), { status: undefined });
  });
  assert.equal(currentOffer().status, "offered");
  assert.equal(currentOffer().error, "Couldn't restore: Offline.");
  await undoLast(async (id) => asked.push(id));
  assert.deepEqual(asked, ["a"]);
  assert.equal(currentOffer().status, "restored");
  await undoLast(async (id) => asked.push(id));
  assert.equal(asked.length, 1);

  offerUndo("b", "a note");
  let finish;
  const restoring = undoLast(() => new Promise((resolve) => { finish = resolve; }));
  assert.equal(currentOffer().status, "restoring");
  offerUndo("c", "set 1");
  finish();
  await restoring;
  assert.deepEqual([currentOffer().id, currentOffer().status], ["c", "offered"]);
  dismissUndo();
  assert.equal(currentOffer(), null);
});

test("a converted weight starts a box at 2 decimals, like everywhere else", () => {
  assert.equal(boxValue(102.0583), "102.06");
  assert.equal(boxValue(225), "225");
  assert.equal(boxValue(null), "");
  assert.equal(boxValue(0), "0");
});

test("an export's bytes and default start date", () => {
  assert.deepEqual([...fromBase64("UEsDBA==")], [0x50, 0x4b, 0x03, 0x04]);
  assert.equal(daysBefore("2026-03-01", 1), "2026-02-28");
  assert.equal(daysBefore("2026-12-31", 89), "2026-10-03");
});
