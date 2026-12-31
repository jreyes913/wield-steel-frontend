// Shown when a page can't be drawn. Usually that is a tab left open across a release: the
// page files it asks for have gone, and reloading picks up the new ones.

import { Component } from "react";

/** What browsers say when a page's file can't be loaded. */
const MISSING_FILE = /dynamically imported module|module script failed/i;

class PageBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div>
        <p className="state state--error" role="alert">
          {MISSING_FILE.test(error.message) ? "A new version is available." : "Something went wrong on this page."}
        </p>
        <button type="button" className="primary" onClick={() => window.location.reload()}>Reload</button>
      </div>
    );
  }
}

export default PageBoundary;
