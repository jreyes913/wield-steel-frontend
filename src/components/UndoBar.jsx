// "Deleted … Undo", at the bottom of the screen until it is used, dismissed or replaced.
// Always on the page, so screen readers hear it when it changes; focus is not moved.

import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { undoDelete } from "../api.js";
import { currentOffer, dismissUndo, undoLast, useUndoOffer } from "../undo.js";

const GAP = 8;
// Longer than the browser's own smooth scroll to a newly focused control.
const SCROLL_SETTLED_MS = 500;

/** Scrolls so that neither bar at the bottom of the screen covers the focused control. */
function keepFocusClear() {
  const focused = document.activeElement;
  if (!focused || focused === document.body || focused.closest(".undo-bar, .save-bar, dialog")) return;
  for (const bar of document.querySelectorAll(".undo-bar--shown, .save-bar")) {
    const covered = focused.getBoundingClientRect();
    const over = bar.getBoundingClientRect();
    if (covered.bottom > over.top && covered.top < over.bottom) {
      window.scrollBy(0, covered.bottom - over.top + GAP);
    }
  }
}

/** @param {{ hidden: boolean }} props  Hidden on the progress report, which athletes see. */
function UndoBar({ hidden }) {
  const offer = useUndoOffer();
  const bar = useRef(/** @type {HTMLDivElement | null} */ (null));
  const { pathname } = useLocation();

  // Signing out takes the pages, and this, off the screen.
  useEffect(() => dismissUndo, []);

  // "Restored" has said its piece once the coach moves on.
  useEffect(() => {
    if (currentOffer()?.status === "restored") dismissUndo();
  }, [pathname]);

  // The page and the save bar make room for this bar, whatever height its words need.
  useEffect(() => {
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      root.style.setProperty("--undo-height", `${bar.current.offsetHeight}px`);
      keepFocusClear();
    });
    observer.observe(bar.current);
    // Looked at again once the page has stopped moving: while it scrolls, the control isn't
    // yet where it will end up.
    let settled;
    const onFocus = () => {
      requestAnimationFrame(keepFocusClear);
      clearTimeout(settled);
      settled = setTimeout(keepFocusClear, SCROLL_SETTLED_MS);
    };
    document.addEventListener("focusin", onFocus);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", onFocus);
      clearTimeout(settled);
      root.style.removeProperty("--undo-height");
    };
  }, []);

  const shown = offer !== null && !hidden;
  return (
    <div ref={bar} className={shown ? "undo-bar undo-bar--shown" : "undo-bar"}>
      <p className="undo-text" role="status">
        {shown && (offer.status === "restored" ? `✓ Restored ${offer.what}.` : `Deleted ${offer.what}.`)}
        {shown && offer.error && <span className="undo-error"> {offer.error}</span>}
      </p>
      {shown && (
        <div className="button-row">
          {offer.status !== "restored" && (
            <button type="button" className="primary" disabled={offer.status === "restoring"} onClick={() => undoLast(undoDelete)}>
              {offer.status === "restoring" ? "Restoring…" : "Undo"}
            </button>
          )}
          <button type="button" onClick={dismissUndo}>Dismiss</button>
        </div>
      )}
    </div>
  );
}

export default UndoBar;
