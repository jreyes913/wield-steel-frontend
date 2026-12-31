// Small helpers shared by the forms.
// Text inputs always hold strings, but the backend wants numbers or null
// (never empty strings), so every form converts with these before sending.

// Today as YYYY-MM-DD in the user's local time zone. (toISOString would use UTC,
// which gives tomorrow's date for evening workouts in the Americas.)
/** @returns {string} For example "2026-10-31". */
export function todayAsDateString() {
  return new Date().toLocaleDateString("en-CA");
}

// The next free position in a list of items that each have a `position`.
// Users never type positions, so new items go at the end.
/**
 * @param {{ position: number }[]} items  Sets or subsets.
 * @returns {number}
 */
export function nextPosition(items) {
  let highest = 0;
  for (const item of items) {
    if (item.position > highest) {
      highest = item.position;
    }
  }
  return highest + 1;
}

// A weight for display: whole numbers plain, otherwise at most two decimals.
// 100 -> "100", 22.5 -> "22.5", 112.50000001 -> "112.5", null -> "–"
/**
 * @param {number | null | undefined} value
 * @returns {string}
 */
export function formatWeight(value) {
  if (value === null || value === undefined) {
    return "–";
  }
  return String(Math.round(value * 100) / 100);
}

// A stored number as a box starts with it. A converted weight is kept to 4 decimals but shown,
// here as everywhere, to 2.
/** @param {number | string | null | undefined} value */
export function boxValue(value) {
  if (value === null || value === undefined) return "";
  return typeof value === "number" ? String(Math.round(value * 100) / 100) : value;
}

// A typed value from a text box with a number keyboard. "" -> null. A comma works as the
// decimal point. Returns undefined when it isn't a number of the kind asked for.
/**
 * @param {string} text
 * @param {boolean} whole  Only whole numbers.
 * @returns {number | null | undefined}
 */
export function parseEntry(text, whole) {
  const trimmed = text.trim().replace(",", ".");
  if (trimmed === "") return null;
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0 || (whole && !Number.isInteger(value))) return undefined;
  return value;
}

// A date for reading, in the user's own style. Built from its parts, because
// new Date("2026-10-31") would be read as UTC and can show the day before.
/**
 * @param {string} dateString  YYYY-MM-DD.
 * @returns {string}  For example "Oct 31, 2026".
 */
export function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// An ISO timestamp from the backend as a date in the user's local time zone.
/**
 * @param {string} timestamp  For example "2026-11-02T14:03:00+00:00".
 * @returns {string}  For example "Nov 2, 2026".
 */
export function shortDate(timestamp) {
  return formatDate(new Date(timestamp).toLocaleDateString("en-CA"));
}

// Saves a backend export as a JSON file.
/**
 * @param {object} data
 * @param {string} filename
 */
export function downloadJson(data, filename) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  // Some browsers start the download after click() returns, and this file can be large.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** The bytes of a base64 string. @param {string} data */
export const fromBase64 = (data) => Uint8Array.from(atob(data), (c) => c.charCodeAt(0));

/** Saves a file the backend built. @param {import("./types.js").ExportFile} file */
export function downloadFile({ filename, content_type, data }) {
  const url = URL.createObjectURL(new Blob([fromBase64(data)], { type: content_type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  // Some browsers start the download after click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** The date `days` before a YYYY-MM-DD date. @param {string} date @param {number} days */
export function daysBefore(date, days) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day - days).toLocaleDateString("en-CA");
}
