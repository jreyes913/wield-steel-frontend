// The shapes of the data the backend sends, written as JSDoc types.
// Nothing here runs: the file exists so VS Code can show a type's fields when you
// hover or autocomplete. Use them in other files like this:
//
//   /** @param {import("./types.js").Lift} lift */
//
// The shapes come from the backend's routes (wield-steel-backend/src/routes/).
// Any number a person may leave blank is `number | null`.

// ---------- Reference data ----------

/** An id as the pages hold it: a number from the backend, or a string from the URL or a <select>. @typedef {number | string} Id */

/** @typedef {{ id: number, name: string }} MuscleGroup */

/**
 * @typedef {object} Exercise
 * @property {number} id
 * @property {string} name
 * @property {number} muscle_group_id
 * @property {number | null} difficulty  Effort or fatigue cost, 1 (light) to 5 (very taxing).
 * @property {string | null} complexity  "Low", "Moderate" or "High": how much technique it needs.
 */

/** An exercise as nested inside a subset: just its id and name. @typedef {{ id: number, name: string }} ExerciseRef */

// ---------- Lifts (planned and performed) ----------

/**
 * One exercise inside a set. reps, rir and weight are what was performed; the target_
 * values are what was planned. Any of them can be blank.
 * @typedef {object} LiftSubset
 * @property {number} id
 * @property {number} position  Order within the set, starting at 1.
 * @property {ExerciseRef} exercise
 * @property {number | null} reps
 * @property {number | null} rir
 * @property {number | null} weight  May be a decimal.
 * @property {number | null} target_reps
 * @property {number | null} target_rir
 * @property {number | null} target_weight
 */

/**
 * One set: one or more exercises done together (for example a superset).
 * @typedef {object} LiftSet
 * @property {number} id
 * @property {number} position  Order within the lift, starting at 1. Shown as the set number.
 * @property {LiftSubset[]} subsets
 */

/**
 * A lift as listed: one training session, without its sets.
 * @typedef {object} LiftSummary
 * @property {number} id
 * @property {number} athlete_id
 * @property {string} date  YYYY-MM-DD.
 * @property {number | null} body_weight  May have decimals.
 * @property {number | null} program_lift_id  The program day it follows, if any.
 * @property {string | null} program_name
 * @property {string | null} program_day_name
 */

/**
 * The athlete's sets of one exercise in their most recent earlier lift with it.
 * @typedef {object} PreviousSets
 * @property {number} exercise_id
 * @property {number} lift_id
 * @property {string} date
 * @property {{ reps: number | null, rir: number | null, weight: number | null }[]} sets
 */

/**
 * GET /lifts/{id}.
 * @typedef {LiftSummary & { athlete: { id: number, name: string }, sets: LiftSet[], previous: PreviousSets[] }} Lift
 */

/**
 * What was performed for one subset, as sent to PUT /lifts/{id}/results.
 * @typedef {{ id: number, reps: number | null, rir: number | null, weight: number | null }} SubsetResult
 */

// ---------- Programs (the plan) ----------

/**
 * One exercise inside a program set.
 * @typedef {object} ProgramSubset
 * @property {number} id
 * @property {number} position
 * @property {ExerciseRef} exercise
 * @property {number | null} reps
 * @property {number | null} rir
 * @property {number | null} weight  A target weight, or
 * @property {number | null} percent_1rm  a share of the athlete's 1RM. Never both.
 */

/**
 * @typedef {object} ProgramSet
 * @property {number} id
 * @property {number} position
 * @property {ProgramSubset[]} subsets
 */

/**
 * One day of a program, such as "Leg day".
 * @typedef {object} ProgramDay
 * @property {number} id
 * @property {string} name
 * @property {ProgramSet[]} sets
 */

/**
 * A program as listed by GET /programs.
 * @typedef {object} ProgramSummary
 * @property {number} id
 * @property {string} name
 * @property {string | null} start_date  YYYY-MM-DD.
 * @property {string | null} end_date  YYYY-MM-DD.
 * @property {number[]} athlete_ids  Who it is assigned to.
 */

/** GET /programs/{id}. @typedef {ProgramSummary & { days: ProgramDay[] }} Program */

/**
 * A program as assigned to one athlete, with just its days' names.
 * @typedef {object} AthleteProgram
 * @property {number} id
 * @property {string} name
 * @property {string | null} start_date
 * @property {string | null} end_date
 * @property {{ id: number, name: string }[]} days
 */

// ---------- Either kind of set ----------
// Several components work on both lifts and programs. A set from either one has this shape.

/** @typedef {LiftSet | ProgramSet} AnySet */

// ---------- Coach, athletes, groups, notes ----------

/**
 * The signed-in coach. weight_unit labels weights; "kg" also means cm, "lb" inches.
 * converting is the unit a change that hasn't finished is going to.
 * @typedef {{ id: number, first_name: string | null, last_name: string | null, weight_unit: WeightUnit, converting?: WeightUnit }} Coach
 */

/**
 * GET /me/weight-unit.
 * @typedef {{ weight_unit: WeightUnit, weights: number, body_weights: number, heights: number }} UnitCounts
 */

/**
 * @typedef {object} AthleteFields
 * @property {string} first_name
 * @property {string | null} last_name
 * @property {string | null} dob  YYYY-MM-DD.
 * @property {string | null} gender
 * @property {number | null} height  Whole number.
 */

/** A person the coach trains. They have no sign-in. @typedef {AthleteFields & { id: number, name: string, archived: boolean }} Athlete */

/**
 * The numbers the backend works out for an athlete.
 * @typedef {object} AthleteStats
 * @property {string | null} last_session  YYYY-MM-DD.
 * @property {number | null} days_since_last
 * @property {number} sessions_7d
 * @property {ExerciseRef | null} main_exercise
 * @property {number | null} trend_pct  Change in best estimated 1RM, last 28 days against the 28 before.
 * @property {number | null} completion_pct  Planned sets performed in the last 28 days.
 * @property {number} planned_sets
 * @property {number} performed_sets
 * @property {("inactive" | "declining" | "low_completion")[]} flags
 */

/**
 * @typedef {object} RecentBest
 * @property {ExerciseRef} exercise
 * @property {number} days  Days it was trained in the last 56.
 * @property {number | null} best_e1rm
 * @property {string | null} e1rm_date
 * @property {number | null} top_weight
 * @property {number | null} top_reps
 * @property {string | null} top_date
 */

/** @typedef {{ athlete: Athlete, stats: AthleteStats }} RosterEntry */

/** GET /athletes/{id}. @typedef {Athlete & { stats: AthleteStats, recent_bests: RecentBest[] }} AthleteDetail */

/**
 * A coach's group of athletes.
 * @typedef {object} CoachGroup
 * @property {number} id
 * @property {string} name
 * @property {number[]} athlete_ids
 */

/**
 * A private note about an athlete.
 * @typedef {object} Note
 * @property {number} id
 * @property {number} athlete_id
 * @property {number | null} lift_id
 * @property {string | null} lift_date
 * @property {string} body
 * @property {string} created_at
 * @property {string} updated_at
 */

// ---------- Progress ----------

/** @typedef {{ date: string, body_weight: number }} BodyWeightPoint */

/**
 * One set of the chosen exercise, with the numbers worked out from it.
 * Each is null when it can't be worked out (for example no RIR was recorded).
 * @typedef {object} StrengthSet
 * @property {string} date
 * @property {number} lift_id
 * @property {number} set_position
 * @property {number} subset_position
 * @property {number} weight
 * @property {number} reps
 * @property {number | null} rir
 * @property {number | null} e1rm  Estimated one-rep max from this set.
 * @property {number | null} daily_1rm  The day's best e1rm.
 * @property {number | null} intensity
 * @property {number | null} load
 * @property {number | null} volume  Running total of load within the day.
 */

/**
 * One day's summary of the chosen exercise.
 * @typedef {object} StrengthDay
 * @property {string} date
 * @property {number | null} daily_1rm
 * @property {number} top_weight
 * @property {number} set_count
 * @property {number | null} volume
 */

/**
 * @typedef {object} StrengthProgress
 * @property {ExerciseRef} exercise
 * @property {StrengthDay[]} days  One per day. Holds daily_1rm.
 * @property {StrengthSet[]} sets  One per set. Holds every other metric.
 */

// ---------- Values the frontend sends ----------
// These are the `fields` the create and update calls in api.js take.

/**
 * A subset in a request body. Send null, never "", for blanks.
 * @typedef {object} NewLiftSubset
 * @property {number} exercise_id
 * @property {number} position
 * @property {number | null} reps
 * @property {number | null} rir
 * @property {number | null} weight
 */

/**
 * A program subset in a request body. weight and percent_1rm can't both be set.
 * @typedef {object} NewProgramSubset
 * @property {number} exercise_id
 * @property {number} position
 * @property {number | null} reps
 * @property {number | null} rir
 * @property {number | null} weight
 * @property {number | null} percent_1rm
 */

// ---------- Shared component helpers ----------

/** Tells a page to reload its data after a change. @typedef {() => void | Promise<void>} OnChanged */

/** Shows a message on the page. @typedef {(message: string) => void} OnError */

/**
 * A block of sets that contain the same exercises (see blocks.js).
 * @template [S=AnySet]
 * @typedef {object} Block
 * @property {string} key  The exercise ids joined together. Stays the same when the letter changes.
 * @property {string} label  "A", "B", ... "AA".
 * @property {S[]} sets
 */

export {};

/** @typedef {"kg" | "lb" | null} WeightUnit  Null until the coach chooses. */

/**
 * What a delete answers. POST /undo/{undo_id} puts it back, for 24 hours.
 * @typedef {object} Deleted
 * @property {number | number[]} deleted
 * @property {string} undo_id
 */

/**
 * A file the backend built, as base64.
 * @typedef {{ filename: string, content_type: string, data: string }} ExportFile
 */

/** POST /exports/program. missing: % 1RM weights left blank. @typedef {ExportFile & { missing: { athlete: string, exercise: string }[] }} ProgramExport */

/** POST /exports/data. @typedef {ExportFile & { sets: number, athletes: number }} DataExport */
