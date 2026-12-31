import assert from "node:assert/strict";
import test from "node:test";
import { collectAccount } from "../src/accountData.js";

const athlete = (id, name, archived = false) => ({ id, name, archived });
const document = (name, archived = false) => ({
  profile: { name, archived },
  lifts: [{ id: 1, date: "2026-01-05", sets: [] }],
  notes: [{ lift_date: null, body: "Note", created_at: "a", updated_at: "a" }],
  assigned_programs: [{ name: "Push" }],
  groups: ["Football"],
});
const planned = (id, position, name) =>
  ({ id, position, exercise: { id: id + 100, name }, reps: 8, rir: 2, weight: null, percent_1rm: 70 });

/** A small account: an archived athlete, two with one name, a superset and a program with no days. */
function account(changes = {}) {
  const docs = { 3: document("Ann Lee"), 1: document("Sam Ode"), 2: document("Ann Lee", true) };
  const programs = {
    9: { id: 9, name: "Empty", start_date: null, end_date: null, days: [], athlete_ids: [] },
    8: {
      id: 8, name: "Push", start_date: "2026-01-01", end_date: null, athlete_ids: [1, 3],
      days: [{ id: 4, name: "Day 1", sets: [
        { id: 5, position: 1, subsets: [planned(6, 1, "BB Curls"), planned(7, 2, "Rope Pressdowns")] },
      ] }],
    },
  };
  return {
    me: async () => ({ id: 3, first_name: "Demo", last_name: "Coach", weight_unit: "lb", converting: null }),
    // By name, as GET /athletes answers; the file is by id.
    athletes: async () => [athlete(3, "Ann Lee"), athlete(2, "Ann Lee", true), athlete(1, "Sam Ode")],
    athlete: async (id) => docs[id],
    programs: async () => [{ id: 9 }, { id: 8 }],
    program: async (id) => programs[id],
    groups: async () => [{ id: 1, name: "Football", athlete_ids: [1, 3] }],
    ...changes,
  };
}

test("the pieces are joined into export_me's structure", async () => {
  const file = await collectAccount(account());
  assert.deepEqual(Object.keys(file), ["coach", "athletes", "programs", "groups"]);
  assert.deepEqual(file.coach, { first_name: "Demo", last_name: "Coach", weight_unit: "lb" });
  assert.deepEqual(file.athletes.map((a) => [a.profile.name, a.profile.archived]),
    [["Sam Ode", false], ["Ann Lee", true], ["Ann Lee", false]]);
  assert.deepEqual(Object.keys(file.athletes[0]), ["profile", "lifts", "notes"]);
  const [empty, push] = file.programs;
  assert.deepEqual(empty, { id: 9, name: "Empty", start_date: null, end_date: null, days: [], assigned_to: [] });
  assert.deepEqual(push.assigned_to, ["Ann Lee", "Sam Ode"]);
  assert.deepEqual(push.days[0].sets[0].subsets.map((s) => s.exercise), ["BB Curls", "Rope Pressdowns"]);
  assert.equal(push.athlete_ids, undefined);
  assert.deepEqual(file.groups, [{ name: "Football", athletes: ["Ann Lee", "Sam Ode"] }]);
});

test("progress counts athletes, then programs", async () => {
  const seen = [];
  await collectAccount(account(), ({ done, total, what }) => seen.push(`${done}/${total} ${what}`));
  assert.deepEqual(seen, ["0/3 athletes", "1/3 athletes", "2/3 athletes", "3/3 athletes",
    "0/2 programs", "1/2 programs", "2/2 programs"]);
});

test("one failed piece fails the whole download", async () => {
  for (const piece of ["me", "athletes", "athlete", "programs", "program", "groups"]) {
    const fail = async () => { throw new Error(`no ${piece}`); };
    await assert.rejects(collectAccount(account({ [piece]: fail })), new RegExp(`no ${piece}`));
  }
  const good = account();
  const one = async (id) => { if (id === 2) throw new Error("lost one"); return good.athlete(id); };
  await assert.rejects(collectAccount(account({ athlete: one })), /lost one/);
});

test("a few pieces at a time, and none started after a failure", async () => {
  const many = Array.from({ length: 20 }, (_, i) => athlete(i + 1, `A ${i}`));
  let running = 0;
  let most = 0;
  let asked = 0;
  const slow = async (id) => {
    asked++;
    most = Math.max(most, ++running);
    await new Promise((resolve) => setTimeout(resolve, 1));
    running--;
    if (id === 1) throw new Error("boom");
    return document("x");
  };
  await assert.rejects(collectAccount(account({ athletes: async () => many, athlete: slow })), /boom/);
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(most, 4);
  assert.ok(asked < 20, `asked for ${asked}`);
});

test("nothing is saved while converting, or if the unit changed on the way", async () => {
  const answers = (...list) => async () => ({ weight_unit: "lb", converting: null, ...list.shift() });
  await assert.rejects(collectAccount(account({ me: answers({ converting: "kg" }, {}) })), /being converted/);
  await assert.rejects(collectAccount(account({ me: answers({}, { converting: "kg" }) })), /being converted/);
  await assert.rejects(collectAccount(account({ me: answers({}, { weight_unit: "kg" }) })), /unit changed/);
});
