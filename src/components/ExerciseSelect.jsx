// The exercise picker: a button showing the chosen exercise, which opens a dialog with a
// search box and every exercise under its muscle group. Used on the lift pages, the program
// pages and the Strength chart. A dialog, not a popup inside the page, because a set's
// column scrolls sideways and would cut a popup off.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { describeRatings } from "../exerciseInfo.js";
import { searchExercises } from "../exerciseSearch.js";

/**
 * @typedef {object} PickerProps
 * @property {import("../types.js").Exercise[]} exercises
 * @property {import("../types.js").MuscleGroup[]} muscleGroups
 * @property {string} value  The chosen exercise's id as text, or "" for none.
 * @property {(exerciseId: string) => void} onChange  Called only when a different one is chosen.
 */

/** @param {PickerProps} props */
function ExerciseSelect({ exercises, muscleGroups, value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const button = useRef(/** @type {HTMLButtonElement | null} */ (null));
  const chosen = exercises.find((exercise) => String(exercise.id) === value);
  const shown = chosen?.name ?? "Choose an exercise";

  function close() {
    setIsOpen(false);
    button.current?.focus();
  }

  return (
    <>
      <button
        type="button"
        ref={button}
        className="exercise-button"
        aria-haspopup="dialog"
        aria-label={`Exercise: ${shown}`}
        onClick={() => setIsOpen(true)}
      >
        <span>{shown}</span>
        <span aria-hidden="true">▾</span>
      </button>
      {isOpen && (
        <ExerciseDialog
          exercises={exercises}
          muscleGroups={muscleGroups}
          value={value}
          onPick={(id) => {
            close();
            if (id !== value) onChange(id);
          }}
          onClose={close}
        />
      )}
    </>
  );
}

/**
 * Drawn at the end of the page, outside whatever form the button is in, so that Enter in
 * the search box can't send that form.
 * @param {Omit<PickerProps, "onChange"> & { onPick: (id: string) => void, onClose: () => void }} props
 */
function ExerciseDialog({ exercises, muscleGroups, value, onPick, onClose }) {
  const [query, setQuery] = useState("");
  const dialog = useRef(/** @type {HTMLDialogElement | null} */ (null));
  const search = useRef(/** @type {HTMLInputElement | null} */ (null));
  const groups = searchExercises(exercises, muscleGroups, query);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    search.current.focus();
    // A phone's on-screen keyboard covers the page without resizing it, so the dialog is
    // sized to the part that can still be seen.
    const view = window.visualViewport;
    const fit = () => element.style.setProperty("--visible-height", `${view.height}px`);
    if (view) {
      fit();
      view.addEventListener("resize", fit);
    }
    return () => {
      view?.removeEventListener("resize", fit);
      element.close();
    };
  }, []);

  // The browser ignores focus() on anything behind an open modal dialog, so the dialog is
  // closed before the parent puts the focus back on the button.
  function leave(then) {
    dialog.current.close();
    then();
  }

  // Up and down move between the search box and the exercises; Tab works too.
  function handleKeyDown(event) {
    const options = [...dialog.current.querySelectorAll(".picker-option")];
    const at = options.indexOf(document.activeElement);
    if (event.key === "ArrowDown" || (event.key === "Enter" && event.target === search.current)) {
      event.preventDefault();
      /** @type {HTMLElement | undefined} */ (options[at + 1])?.focus();
    } else if (event.key === "ArrowUp" && at >= 0) {
      event.preventDefault();
      /** @type {HTMLElement} */ (options[at - 1] ?? search.current).focus();
    }
  }

  return createPortal(
    <dialog
      ref={dialog}
      className="picker"
      aria-label="Choose an exercise"
      // Escape.
      onCancel={(event) => {
        event.preventDefault();
        leave(onClose);
      }}
      // The browser can close a dialog without asking first (Escape pressed twice).
      onClose={() => {
        if (dialog.current && !dialog.current.open) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="picker-head">
        <input
          type="text"
          ref={search}
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          aria-label="Search exercises"
          placeholder="Search by name or muscle"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="button" onClick={() => leave(onClose)}>Close</button>
      </div>
      <div className="picker-list">
        <p className="visually-hidden" role="status">
          {query.trim() === "" ? "" : `${groups.reduce((n, g) => n + g.exercises.length, 0)} found`}
        </p>
        {groups.length === 0 && (
          <div className="picker-empty">
            <p>No exercise matches “{query.trim()}”.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                search.current.focus();
              }}
            >
              Clear search
            </button>
          </div>
        )}
        {groups.map((group) => (
          <section key={group.id} aria-label={group.name}>
            <h5>{group.name}</h5>
            <ul>
              {group.exercises.map((exercise) => (
                <li key={exercise.id}>
                  <button
                    type="button"
                    className="picker-option"
                    aria-current={String(exercise.id) === value ? "true" : undefined}
                    onClick={() => leave(() => onPick(String(exercise.id)))}
                  >
                    <span>{exercise.name}</span>
                    <span className="picker-detail">{describeRatings(exercise)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </dialog>,
    document.querySelector(".app") ?? document.body
  );
}

export default ExerciseSelect;
