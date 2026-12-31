// "Download all data", fetched in pieces and joined here. One response holding a whole account
// stops working after a few years of records (Lambda allows 6 MB). The result has the same shape
// as the backend's export_me. All or nothing: any failure rejects, so no partial file is saved.

/** How many pieces are asked for at once. */
const AT_ONCE = 4;

const CONVERTING = "Your numbers are being converted, so nothing was downloaded. Finish the change, then try again.";
const UNIT_CHANGED = "Your unit changed during the download, so nothing was downloaded. Try again.";

/**
 * @typedef {object} Source  Each function asks the backend for one piece.
 * @property {() => Promise<any>} me
 * @property {() => Promise<any[]>} athletes
 * @property {(id: number) => Promise<any>} athlete  One athlete's export.
 * @property {() => Promise<any[]>} programs
 * @property {(id: number) => Promise<any>} program
 * @property {() => Promise<any[]>} groups
 */

/**
 * fn on every item, a few at a time, keeping their order. Stops starting new ones after a failure.
 * @param {any[]} items
 * @param {(item: any) => Promise<any>} fn
 * @param {(done: number) => void} report
 */
async function inTurns(items, fn, report) {
  const results = new Array(items.length);
  let next = 0;
  let done = 0;
  let failed = false;
  async function worker() {
    while (!failed && next < items.length) {
      const i = next++;
      try {
        results[i] = await fn(items[i]);
      } catch (err) {
        failed = true;
        throw err;
      }
      report(++done);
    }
  }
  await Promise.all(Array.from({ length: Math.min(AT_ONCE, items.length) }, worker));
  return results;
}

/** The names the backend's export sorts by: by code point, as Python does. @param {string[]} names */
const sorted = (names) => names.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

/** A program as export_me writes it: exercises by name, athletes by name. */
function programDocument({ athlete_ids, days, ...program }, names) {
  return {
    ...program,
    days: days.map((day) => ({
      ...day,
      sets: day.sets.map((set) => ({
        ...set,
        subsets: set.subsets.map(({ exercise, ...subset }) => ({ ...subset, exercise: exercise.name })),
      })),
    })),
    assigned_to: sorted(athlete_ids.map((id) => names.get(id) ?? "")),
  };
}

/**
 * @param {Source} source
 * @param {(progress: { done: number, total: number, what: "athletes" | "programs" }) => void} [onProgress]
 */
export async function collectAccount(source, onProgress = () => {}) {
  const before = await source.me();
  if (before.converting) throw new Error(CONVERTING);

  const listed = [...(await source.athletes())].sort((a, b) => a.id - b.id);
  const progress = (what, total) => {
    onProgress({ done: 0, total, what });
    return (done) => onProgress({ done, total, what });
  };
  const athletes = await inTurns(listed, (a) => source.athlete(a.id), progress("athletes", listed.length));
  const summaries = await source.programs();
  const programs = await inTurns(summaries, (p) => source.program(p.id), progress("programs", summaries.length));
  const groups = await source.groups();

  // Reads keep working while a unit change rewrites the numbers, so look again at the end.
  const after = await source.me();
  if (after.converting) throw new Error(CONVERTING);
  if (after.weight_unit !== before.weight_unit) throw new Error(UNIT_CHANGED);

  const names = new Map(listed.map((a) => [a.id, a.name]));
  return {
    coach: { first_name: after.first_name, last_name: after.last_name, weight_unit: after.weight_unit },
    athletes: athletes.map(({ profile, lifts, notes }) => ({ profile, lifts, notes })),
    programs: programs.map((program) => programDocument(program, names)),
    groups: groups.map((group) => ({
      name: group.name,
      athletes: sorted(group.athlete_ids.filter((id) => names.has(id)).map((id) => names.get(id))),
    })),
  };
}
