// One block of sets (see blocks.js): a header bar with the block's letter, its
// exercises and how many sets it has, above the block's sets (passed as children: one
// column per set, left to right). A collapsible block's header is a button that hides or shows them.
// When the sets can be ticked, a "Select all sets" box sits above the columns.

import { useState } from "react";

/**
 * @param {object} props
 * @param {import("../types.js").Block} props.block
 * @param {boolean} props.collapsible  Whether the header can hide the sets.
 * @param {boolean} [props.forceOpen]  Keeps the sets showing while something inside them needs
 *   to be seen, such as the "add exercise" cell the toolbar just opened.
 * @param {{ checked: boolean, onChange: () => void }} [props.selectAll]  The "Select all sets"
 *   box. Leave out when the sets can't be ticked.
 * @param {import("react").ReactNode} props.children  The block's sets, one <li> each.
 */
function SetBlock({ block, collapsible, forceOpen = false, selectAll, children }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const isOpen = !collapsible || !isCollapsed || forceOpen;

  const exerciseNames =
    block.sets[0].subsets.map((subset) => subset.exercise.name).join(" + ") || "No exercises";
  const setCount = `${block.sets.length} ${block.sets.length === 1 ? "set" : "sets"}`;
  const title = (
    <>
      <span className="block-label">Block {block.label}</span>
      <span className="block-summary">{exerciseNames} · {setCount}</span>
    </>
  );

  return (
    <section className={isOpen ? "block" : "block block--collapsed"}>
      {collapsible ? (
        <button
          type="button"
          className="block-header"
          aria-expanded={isOpen}
          onClick={() => setIsCollapsed(isOpen)}
        >
          <span className="block-toggle" aria-hidden="true">{isOpen ? "▾" : "▸"}</span>
          {title}
        </button>
      ) : (
        <div className="block-header">{title}</div>
      )}
      {isOpen && (
        <div className="block-body">
          {selectAll && (
            <label className="set-select-all">
              <span className="set-tick">
                <input
                  type="checkbox"
                  aria-label={`Select all sets in block ${block.label}`}
                  checked={selectAll.checked}
                  onChange={selectAll.onChange}
                />
              </span>
              Select all sets
            </label>
          )}
          <div className={selectAll ? "set-scroll set-scroll--editable" : "set-scroll"}>
            <ol className="set-list" aria-label={`Sets in block ${block.label}`}>
              {children}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}

export default SetBlock;
