// Turns a failed request into something a coach can act on. The backend writes for
// developers ("body_weight must be a whole number"); this is the one place that rewords it.

export const OFFLINE = "We couldn't reach Wield Steel. Check your internet connection, then try again.";
export const SIGNED_OUT = "You've been signed out. Copy anything you haven't saved, then reload the page to sign in again.";
const BLOCKED = "That was blocked by our security filter. If you typed code or unusual symbols, take them out and try again.";
const NOT_FOUND = "We couldn't find that. It may have been deleted, or the link may be wrong.";
const TOO_MANY = "Too many requests at once. Wait a minute, then try again.";
const OUR_FAULT = "Something went wrong on our side, so this may not have worked. Wait a moment, then try again.";

/** The backend's field names, as the forms label them. @type {Record<string, string>} */
const FIELD_LABELS = {
  first_name: "First name",
  last_name: "Last name",
  dob: "Date of birth",
  gender: "Gender",
  height: "Height",
  body_weight: "Body weight",
  start_date: "Start date",
  end_date: "End date",
  percent_1rm: "% 1RM",
  reps: "Reps",
  rir: "RIR",
  weight: "Weight",
  name: "Name",
  date: "Date",
  body: "Note",
  weight_unit: "Weights in",
  set_ids: "Sets",
};

/**
 * @param {number} status  The HTTP status.
 * @param {string} [sent]  The backend's own message, if it sent one.
 * @returns {string}
 */
export function errorMessage(status, sent) {
  if (status === 401) return SIGNED_OUT;
  if (status === 403) return sent ?? BLOCKED;
  if (status === 404) return NOT_FOUND;
  if (status === 429) return sent && sent !== "Too Many Requests" ? sent : TOO_MANY;
  if (status >= 500 || !sent) return OUR_FAULT;

  const missing = sent.match(/^Missing field\(s\): (.+)$/);
  if (missing) {
    return `Fill in: ${missing[1].split(", ").map((field) => FIELD_LABELS[field] ?? field).join(", ")}.`;
  }
  return sent
    .replace(/^[a-z_0-9]+(?= (must|can))/, (field) => FIELD_LABELS[field] ?? field)
    .replace("must be YYYY-MM-DD", "must be a full date")
    .replace("must be non-empty text", "can't be empty");
}
