// Every call to the backend lives in this file, one small function per endpoint.
// Pages import these functions; they never call fetch themselves.
//
// The backend works out which coach is signed in from the access token, so the
// frontend never sends a coach id. Anything that isn't theirs comes back as 404,
// and a sign-in that isn't a coach gets 403.

import { fetchAuthSession } from "aws-amplify/auth";
import { errorMessage, OFFLINE, SIGNED_OUT } from "./errorMessages.js";

/**
 * @typedef {import("./types.js").Id} Id
 * @typedef {import("./types.js").Exercise} Exercise
 * @typedef {import("./types.js").MuscleGroup} MuscleGroup
 * @typedef {import("./types.js").Lift} Lift
 * @typedef {import("./types.js").LiftSummary} LiftSummary
 * @typedef {import("./types.js").LiftSet} LiftSet
 * @typedef {import("./types.js").LiftSubset} LiftSubset
 * @typedef {import("./types.js").NewLiftSubset} NewLiftSubset
 * @typedef {import("./types.js").Program} Program
 * @typedef {import("./types.js").ProgramSummary} ProgramSummary
 * @typedef {import("./types.js").ProgramDay} ProgramDay
 * @typedef {import("./types.js").ProgramSet} ProgramSet
 * @typedef {import("./types.js").ProgramSubset} ProgramSubset
 * @typedef {import("./types.js").NewProgramSubset} NewProgramSubset
 * @typedef {import("./types.js").Coach} Coach
 * @typedef {import("./types.js").Athlete} Athlete
 * @typedef {import("./types.js").AthleteDetail} AthleteDetail
 * @typedef {import("./types.js").AthleteFields} AthleteFields
 * @typedef {import("./types.js").RosterEntry} RosterEntry
 * @typedef {import("./types.js").AthleteProgram} AthleteProgram
 * @typedef {import("./types.js").Note} Note
 * @typedef {import("./types.js").CoachGroup} CoachGroup
 * @typedef {import("./types.js").Deleted} Deleted
 * @typedef {import("./types.js").SubsetResult} SubsetResult
 * @typedef {import("./types.js").BodyWeightPoint} BodyWeightPoint
 * @typedef {import("./types.js").StrengthProgress} StrengthProgress
 */

// Remove a trailing slash so we can always write paths like "/lifts".
const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

// The unit the screen is showing. It goes with every change, so the backend can refuse one typed
// before the coach changed unit (in another tab, say) instead of storing kg as lb.
let screenUnit = null;
/** @param {import("./types.js").WeightUnit} unit */
export const setScreenUnit = (unit) => { screenUnit = unit; };

// The one place that talks to the network. Returns the parsed JSON on success
// and throws an Error (worded for the coach by errorMessages.js) on failure.
// The endpoint functions below say what the JSON holds.
/**
 * @param {"GET" | "POST" | "PUT" | "DELETE"} method
 * @param {string} path  Starting with "/", for example "/lifts".
 * @param {object} [body]  Sent as JSON when given.
 * @returns {Promise<any>}
 */
async function request(method, path, body) {
  // fetchAuthSession() refreshes the token for us if it has expired.
  const session = await fetchAuthSession().catch((err) => {
    throw new Error(err?.name === "NetworkError" ? OFFLINE : SIGNED_OUT);
  });
  const accessToken = session.tokens?.accessToken;
  if (!accessToken) {
    throw new Error(SIGNED_OUT);
  }

  const options = {
    method: method,
    headers: { Authorization: `Bearer ${accessToken.toString()}` },
  };
  // Only send a body (and its content type) when there is one.
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(screenUnit ? { weight_unit: screenUnit, ...body } : body);
  }

  // fetch only throws when no answer came back at all.
  const response = await fetch(`${API_URL}${path}`, options).catch(() => {
    throw new Error(OFFLINE);
  });

  // If the body isn't JSON we still want a useful error below, so don't throw here.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Our backend sends {"error": "..."}; API Gateway's own 401 sends {"message": "..."}.
    const message = errorMessage(response.status, data?.error ?? data?.message);
    // Keep the status, so a page can tell "not found" from other failures.
    throw Object.assign(new Error(message), { status: response.status });
  }
  return data;
}

// Builds "?a=1&b=2" from an object, skipping empty values (null, undefined, "").
/** @param {Record<string, string | number | null | undefined>} params */
function buildQueryString(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined && value !== "") {
      query.append(key, String(value));
    }
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

// Repeats a delete the backend does in several rounds (202 until it is finished).
async function deleteInRounds(path, confirm) {
  for (;;) {
    const result = await request("DELETE", path, { confirm });
    if (result?.done) return;
  }
}

// ---------- The signed-in coach ----------

/** @returns {Promise<Coach>} */
export const getMe = () => request("GET", "/me");

/**
 * @param {{ first_name?: string | null, last_name?: string | null, weight_unit?: import("./types.js").WeightUnit }} fields
 * @returns {Promise<Coach>}
 */
export const updateMe = (fields) => request("PUT", "/me", fields);

/**
 * The unit, and how many stored numbers changing it would convert.
 * @returns {Promise<import("./types.js").UnitCounts>}
 */
export const getUnitCounts = () => request("GET", "/me/weight-unit");

/**
 * Converts every stored weight and height, or with convert false only relabels them
 * (confirm then repeats `to`). Repeats until the backend has finished.
 * @param {{ to: "kg" | "lb", convert: boolean, confirm?: string }} change
 * @returns {Promise<void>}
 */
export async function changeWeightUnit(change) {
  for (;;) {
    const result = await request("POST", "/me/weight-unit", change);
    if (result?.done) return;
  }
}

/** Everything the coach holds, as the backend's JSON. @returns {Promise<object>} */
export const exportMyData = () => request("GET", "/me/export");

/**
 * Deletes every athlete and program, then the coach and their sign-in.
 * After it resolves the sign-in no longer exists: make no more API calls.
 * @returns {Promise<void>}
 */
export const deleteMyAccount = () => deleteInRounds("/me", "DELETE");

// ---------- Athletes ----------

/**
 * @param {string} today  The coach's date, YYYY-MM-DD.
 * @returns {Promise<RosterEntry[]>} Active athletes, flagged ones first.
 */
export const getRoster = (today) => request("GET", `/roster${buildQueryString({ today })}`);

/** @returns {Promise<Athlete[]>} Every athlete by name, archived ones included. */
export const getAthletes = () => request("GET", "/athletes");

/**
 * @param {AthleteFields} fields  first_name is required.
 * @returns {Promise<Athlete>}
 */
export const createAthlete = (fields) => request("POST", "/athletes", fields);

/**
 * @param {Id} athleteId
 * @param {string} today  The coach's date, YYYY-MM-DD.
 * @returns {Promise<AthleteDetail>}
 */
export const getAthlete = (athleteId, today) =>
  request("GET", `/athletes/${athleteId}${buildQueryString({ today })}`);

/**
 * @param {Id} athleteId
 * @param {Partial<AthleteFields> & { archived?: boolean }} fields  Send only what changed.
 * @returns {Promise<Athlete>}
 */
export const updateAthlete = (athleteId, fields) => request("PUT", `/athletes/${athleteId}`, fields);

/**
 * Deletes the athlete with their lifts and notes. Programs stay.
 * @param {Id} athleteId
 * @param {string} name  The athlete's name, typed to confirm.
 */
export const deleteAthlete = (athleteId, name) => deleteInRounds(`/athletes/${athleteId}`, name);

/** Everything held about one athlete. @param {Id} athleteId @returns {Promise<object>} */
export const exportAthlete = (athleteId) => request("GET", `/athletes/${athleteId}/export`);

// ---------- Reference data ----------

/** @returns {Promise<MuscleGroup[]>} */
export const getMuscleGroups = () => request("GET", "/muscle-groups");

/** @returns {Promise<Exercise[]>} */
export const getExercises = () => request("GET", "/exercises");

// ---------- Lifts ----------

/**
 * @param {Id} athleteId
 * @returns {Promise<LiftSummary[]>} Newest first, without their sets.
 */
export const getAthleteLifts = (athleteId) => request("GET", `/athletes/${athleteId}/lifts`);

/**
 * Logs a session. With program_day_id the day's plan is applied in the same step.
 * @param {Id} athleteId
 * @param {{ date: string, body_weight: number | null, program_day_id: number | null }} fields
 * @returns {Promise<LiftSummary>}
 */
export const createLift = (athleteId, fields) => request("POST", `/athletes/${athleteId}/lifts`, fields);

/**
 * @param {Id} liftId
 * @returns {Promise<Lift>} The lift with its sets, its athlete and their last results.
 */
export const getLift = (liftId) => request("GET", `/lifts/${liftId}`);

/**
 * @param {Id} liftId
 * @param {{ date?: string, body_weight?: number | null }} fields  Send only what changed.
 * @returns {Promise<LiftSummary>}
 */
export const updateLift = (liftId, fields) => request("PUT", `/lifts/${liftId}`, fields);

/** @param {Id} liftId @returns {Promise<Deleted>} */
export const deleteLift = (liftId) => request("DELETE", `/lifts/${liftId}`);

/**
 * Creates a set together with its subsets in one request.
 * @param {Id} liftId
 * @param {{ position: number, subsets: NewLiftSubset[] }} fields
 * @returns {Promise<LiftSet>}
 */
export const createLiftSet = (liftId, fields) => request("POST", `/lifts/${liftId}/sets`, fields);

/**
 * Adds a program day's plan to the lift as targets.
 * @param {Id} liftId
 * @param {Id} programDayId
 * @returns {Promise<Lift>} The updated lift.
 */
export const applyProgramDay = (liftId, programDayId) =>
  request("POST", `/lifts/${liftId}/apply`, { program_day_id: programDayId });

/**
 * Stores what was performed, all of it or none.
 * @param {Id} liftId
 * @param {SubsetResult[]} subsets
 * @returns {Promise<Lift>} The updated lift.
 */
export const saveResults = (liftId, subsets) => request("PUT", `/lifts/${liftId}/results`, { subsets });

/**
 * Deletes several of a lift's sets, all or none.
 * @param {Id} liftId
 * @param {number[]} setIds
 * @returns {Promise<Deleted>}
 */
export const deleteLiftSets = (liftId, setIds) =>
  request("POST", `/lifts/${liftId}/sets/delete`, { set_ids: setIds });

/**
 * @param {Id} setId
 * @param {NewLiftSubset} fields
 * @returns {Promise<LiftSubset>}
 */
export const createLiftSubset = (setId, fields) =>
  request("POST", `/sets/${setId}/subsets`, fields);

/**
 * @param {Id} subsetId
 * @param {Partial<NewLiftSubset>} fields  Send only what changed.
 * @returns {Promise<LiftSubset>}
 */
export const updateLiftSubset = (subsetId, fields) =>
  request("PUT", `/subsets/${subsetId}`, fields);

/** @param {Id} subsetId @returns {Promise<Deleted>} */
export const deleteLiftSubset = (subsetId) => request("DELETE", `/subsets/${subsetId}`);

// ---------- Progress ----------

/**
 * @param {Id} athleteId
 * @returns {Promise<BodyWeightPoint[]>} Only lifts that have a body weight.
 */
export const getBodyWeightProgress = (athleteId) =>
  request("GET", `/athletes/${athleteId}/progress/body-weight`);

/**
 * @param {Id} athleteId
 * @param {Id} exerciseId
 * @param {string} [start]  YYYY-MM-DD, optional.
 * @param {string} [end]  YYYY-MM-DD, optional.
 * @returns {Promise<StrengthProgress>}
 */
export const getStrengthProgress = (athleteId, exerciseId, start, end) =>
  request(
    "GET",
    `/athletes/${athleteId}/progress/strength${buildQueryString({ exercise_id: exerciseId, start, end })}`
  );

// ---------- Programs ----------
/** @returns {Promise<ProgramSummary[]>} Without their days. */
export const getPrograms = () => request("GET", "/programs");

/**
 * @param {Id} programId
 * @returns {Promise<Program>} The program with all its days, sets and subsets.
 */
export const getProgram = (programId) => request("GET", `/programs/${programId}`);

/**
 * @param {{ name: string, start_date: string | null, end_date: string | null }} fields
 * @returns {Promise<ProgramSummary>}
 */
export const createProgram = (fields) => request("POST", "/programs", fields);

/**
 * @param {Id} programId
 * @param {{ name?: string, start_date?: string | null, end_date?: string | null }} fields
 *   Send only what changed.
 * @returns {Promise<ProgramSummary>}
 */
export const updateProgram = (programId, fields) =>
  request("PUT", `/programs/${programId}`, fields);

/**
 * Replaces who the program is assigned to.
 * @param {Id} programId
 * @param {number[]} athleteIds
 */
export const setProgramAthletes = (programId, athleteIds) =>
  request("PUT", `/programs/${programId}/athletes`, { athlete_ids: athleteIds });

/**
 * @param {Id} athleteId
 * @returns {Promise<AthleteProgram[]>} Programs assigned to the athlete, with their days' names.
 */
export const getAthletePrograms = (athleteId) => request("GET", `/athletes/${athleteId}/programs`);

/** @param {Id} programId @returns {Promise<Deleted>} */
export const deleteProgram = (programId) => request("DELETE", `/programs/${programId}`);

/**
 * @param {Id} programId
 * @param {string} name
 * @returns {Promise<ProgramDay>}
 */
export const createProgramDay = (programId, name) =>
  request("POST", `/programs/${programId}/days`, { name });

/**
 * @param {Id} dayId
 * @param {string} name
 * @returns {Promise<ProgramDay>}
 */
export const updateProgramDay = (dayId, name) =>
  request("PUT", `/program-days/${dayId}`, { name });

/** @param {Id} dayId @returns {Promise<Deleted>} */
export const deleteProgramDay = (dayId) => request("DELETE", `/program-days/${dayId}`);

/**
 * Creates a set together with its subsets in one request.
 * @param {Id} dayId
 * @param {{ position: number, subsets: NewProgramSubset[] }} fields
 * @returns {Promise<ProgramSet>}
 */
export const createProgramSet = (dayId, fields) =>
  request("POST", `/program-days/${dayId}/sets`, fields);

/**
 * Deletes several of a program day's sets, all or none.
 * @param {Id} dayId
 * @param {number[]} setIds
 * @returns {Promise<Deleted>}
 */
export const deleteProgramSets = (dayId, setIds) =>
  request("POST", `/program-days/${dayId}/sets/delete`, { set_ids: setIds });

/**
 * @param {Id} setId
 * @param {NewProgramSubset} fields
 * @returns {Promise<ProgramSubset>}
 */
export const createProgramSubset = (setId, fields) =>
  request("POST", `/program-sets/${setId}/subsets`, fields);

/**
 * @param {Id} subsetId
 * @param {Partial<NewProgramSubset>} fields  Send only what changed.
 * @returns {Promise<ProgramSubset>}
 */
export const updateProgramSubset = (subsetId, fields) =>
  request("PUT", `/program-subsets/${subsetId}`, fields);

/** @param {Id} subsetId @returns {Promise<Deleted>} */
export const deleteProgramSubset = (subsetId) =>
  request("DELETE", `/program-subsets/${subsetId}`);

// ---------- Notes (private to the coach) ----------

/** @param {Id} athleteId @returns {Promise<Note[]>} Newest first. */
export const getNotes = (athleteId) => request("GET", `/athletes/${athleteId}/notes`);

/**
 * @param {Id} athleteId
 * @param {{ body: string, lift_id: number | null }} fields
 * @returns {Promise<Note>}
 */
export const createNote = (athleteId, fields) => request("POST", `/athletes/${athleteId}/notes`, fields);

/** @param {Id} noteId @param {string} body @returns {Promise<Note>} */
export const updateNote = (noteId, body) => request("PUT", `/notes/${noteId}`, { body });

/** @param {Id} noteId @returns {Promise<Deleted>} */
export const deleteNote = (noteId) => request("DELETE", `/notes/${noteId}`);

// ---------- Groups ----------

/** @returns {Promise<CoachGroup[]>} By name. */
export const getGroups = () => request("GET", "/coach-groups");

/** @param {string} name @returns {Promise<CoachGroup>} */
export const createGroup = (name) => request("POST", "/coach-groups", { name });

/**
 * Renames a group and/or replaces its athletes. Send only what changed.
 * @param {Id} groupId
 * @param {{ name?: string, athlete_ids?: number[] }} fields
 * @returns {Promise<CoachGroup>}
 */
export const updateGroup = (groupId, fields) => request("PUT", `/coach-groups/${groupId}`, fields);

/** @param {Id} groupId  Deletes the group; its athletes stay. @returns {Promise<Deleted>} */
export const deleteGroup = (groupId) => request("DELETE", `/coach-groups/${groupId}`);

// ---------- Excel exports ----------

/**
 * One workbook per athlete; several come as a .zip.
 * @param {{ program_id: number, athlete_ids: number[], today: string }} fields
 * @returns {Promise<import("./types.js").ProgramExport>}
 */
export const exportProgramWorkbooks = (fields) => request("POST", "/exports/program", fields);

/**
 * @param {{ athlete_ids: number[], start: string, end: string, today: string }} fields
 * @returns {Promise<import("./types.js").DataExport>}
 */
export const exportTrainingData = (fields) => request("POST", "/exports/data", fields);

// ---------- Undo ----------

/** @param {string} undoId  Puts back what a delete removed. */
export const undoDelete = (undoId) => request("POST", `/undo/${undoId}`);
