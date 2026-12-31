// Names the browser tab after the page, so tabs, history and Back say where they lead.

import { useEffect } from "react";

/** @param {string | undefined} title  Leave out while it is still loading. */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Wield Steel` : "Wield Steel";
  }, [title]);
}
