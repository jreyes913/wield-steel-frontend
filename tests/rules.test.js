import assert from "node:assert/strict";
import test from "node:test";
import { errorMessage } from "../src/errorMessages.js";
import { formatDate, parseEntry } from "../src/formHelpers.js";
import { entryFor, parseValues } from "../src/sessionEntry.js";
import { PERFORMED_FIELDS, readSubset, TARGET_FIELDS } from "../src/subsetFields.js";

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
