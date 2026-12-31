// The signed-in coach, loaded once by CoachGate and shared with every page, mostly for the
// unit that labels weights. Saving Profile updates it everywhere.

import { createContext, useContext } from "react";

/** @typedef {import("./types.js").Coach} Coach */

export const CoachContext = createContext(
  /** @type {{ coach: Coach | null, setCoach: (coach: Coach) => void }} */ ({ coach: null, setCoach: () => {} })
);

export const useCoach = () => useContext(CoachContext);

/** "kg", "lb", or null if the coach hasn't chosen. */
export const useUnit = () => useCoach().coach?.weight_unit ?? null;
