// Scrolls a subset cell into view when it turns into inputs, because a long set can have
// it partly or wholly off the side. Pass it as the cell's ref: being one function for
// every render, it runs only when the cell appears.

/** @param {HTMLElement | null} cell */
export function showCell(cell) {
  cell?.scrollIntoView({ block: "nearest", inline: "nearest" });
}
