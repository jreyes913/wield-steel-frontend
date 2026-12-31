// The plain-language explanations shown on the Get Started page and beside the strength
// charts. Keep every entry short: say what it is, then what it means for you.
// The strength formulas below match the backend (wield-steel-backend/src/strength.py).

/** @typedef {{ term: string, meaning: string }} Entry */

/** Lifting terms, in the order someone new meets them. @type {Entry[]} */
export const TERMS = [
  { term: "Rep", meaning: "One full movement of an exercise, such as one squat." },
  {
    term: "Set",
    meaning: "A group of reps done without rest. Sets are numbered in the order they were done.",
  },
  {
    term: "Superset",
    meaning:
      "A set with more than one exercise, done back to back. Add a second exercise to a set to make one.",
  },
  {
    term: "Block",
    meaning:
      "Sets that contain the same exercises, grouped under a letter (A, B, C…). Display only; nothing is saved.",
  },
  {
    term: "Weight",
    meaning:
      "What was lifted, in kg or lb: choose which on Profile. Changing it later converts what you have entered. Decimals are fine.",
  },
  {
    term: "RIR (reps in reserve)",
    meaning:
      "Reps the athlete could still have done. 0 means failure; 2 means they stopped with two left. Whole numbers only.",
  },
  {
    term: "1RM (one-rep max)",
    meaning: "The most weight someone could lift for a single rep.",
  },
  {
    term: "Body weight",
    meaning: "The athlete's own weight on the day, such as 80.5. Optional; it feeds the Body weight chart.",
  },
  {
    term: "Program",
    meaning:
      "A plan: named days (such as Leg day), each with planned sets: reps, RIR and a weight or % 1RM. Assign it to the athletes who follow it.",
  },
  {
    term: "% 1RM",
    meaning:
      "A planned weight as a share of the athlete's best estimated 1RM from the 90 days before the session. It becomes a weight when the day is applied, and stays blank without an estimate.",
  },
];

/** Shown above the boxes where RIR is typed. */
export const RIR_HINT =
  "RIR is reps in reserve: how many more reps they could have done. 0 means none left.";

/** Shown above a program's days. */
export const TARGET_HINT =
  "Give each set a weight or a % 1RM (a share of the most they could lift once), not both. Filling in one empties the other.";

/**
 * What each Strength chart metric means. Keys match the backend's metric names.
 * A set is charted only with weight and reps. A 1RM needs RIR 0–5. Intensity and load also
 * need an RIR and a 1RM from that day.
 * @type {Record<string, string>}
 */
export const METRIC_HELP = {
  weight: "The weight lifted in each set.",
  e1rm: "The 1RM this set suggests: weight × (1 + (reps + RIR) ÷ 30). RIR above 3 uses ÷ 40. Needs RIR 0–5.",
  daily_1rm: "The day's best estimated 1RM. One point per day.",
  intensity: "Set weight ÷ that day's 1RM. 0.8 means 80% of your best that day.",
  load: "Intensity × weight × reps ÷ (1 + 0.5 × RIR). Rises with heavier weight, more reps, and fewer reps left in reserve.",
  volume: "Running total of load through the day. The last set's value is the day's total.",
};

// ---------- Exercise ratings ----------

/** @type {Entry} */
export const DIFFICULTY = {
  term: "Difficulty (1–5)",
  meaning: "How taxing the exercise is to train hard. Higher means more fatiguing.",
};

/** @type {Entry} */
export const COMPLEXITY = {
  term: "Complexity",
  meaning: "How much technique and coordination the exercise needs: Low, Moderate or High.",
};

/** @type {Entry} */
const FATIGUE_SCORE = {
  term: "Fatigue score",
  meaning:
    "Total Difficulty of every set in the day. A rough measure of how taxing the day is. Ignores weight and reps.",
};

/** @type {Entry[]} */
export const EXERCISE_TERMS = [DIFFICULTY, COMPLEXITY, FATIGUE_SCORE];

// ---------- The roster ----------
// The numbers and limits match the backend (wield-steel-backend/src/roster.py and config.py).

/** @type {Entry[]} */
export const ROSTER_TERMS = [
  { term: "Main exercise", meaning: "The one logged on the most days in the last 8 weeks." },
  {
    term: "Trend",
    meaning:
      "Best estimated 1RM of the main exercise in the last 28 days against the 28 days before. Blank if either has none.",
  },
  {
    term: "Completion",
    meaning:
      "Of the planned sets (with target reps) in sessions of the last 28 days, the share with reps filled in. It cannot see a session that was skipped and never logged.",
  },
  { term: "Flag: no session", meaning: "Nothing logged in the last 10 days, or ever." },
  { term: "Flag: strength down", meaning: "The trend is down 5% or more." },
  { term: "Flag: planned sets", meaning: "Completion is below 80%." },
];
