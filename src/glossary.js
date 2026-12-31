// The plain-language explanations shown on the Get Started page. Keep every entry short: say what it is, then what it means for you.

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
    meaning: "The athlete's own weight on the day, such as 80.5. Optional.",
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

/** @type {Entry[]} */
export const EXERCISE_TERMS = [DIFFICULTY, COMPLEXITY];

// ---------- The roster ----------
// The limit matches the backend (wield-steel-backend/src/config.py).

/** @type {Entry[]} */
export const ROSTER_TERMS = [
  { term: "Flag: no session", meaning: "Nothing logged in the last 10 days, or ever." },
];
