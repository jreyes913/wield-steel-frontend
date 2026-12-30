// Navigation bar shown on every page once the coach is signed in.

import { NavLink, useLocation } from "react-router-dom";
import { hasUnsaved, LEAVE_MESSAGE } from "../unsaved.js";

/** @param {{ signOut?: () => void }} props  signOut comes from the Authenticator in App.jsx. */
function NavBar({ signOut }) {
  // The roster is "/", and the athlete pages belong to it.
  const { pathname } = useLocation();
  const inAthletes = pathname === "/" || pathname.startsWith("/athletes");

  function handleSignOut() {
    if (!hasUnsaved() || window.confirm(LEAVE_MESSAGE)) signOut?.();
  }

  return (
    <nav className="navbar">
      <div className="navbar-group navbar-group--main">
        <NavLink to="/" className={inAthletes ? "active" : ""}>Athletes</NavLink>
        <NavLink to="/programs">Programs</NavLink>
        <NavLink to="/exercises">Exercises</NavLink>
      </div>
      <div className="navbar-group navbar-group--account">
        <NavLink to="/profile">Profile</NavLink>
        <NavLink to="/get-started">Get Started</NavLink>
        <button type="button" className="navbar-signout" onClick={handleSignOut}>Sign out</button>
      </div>
    </nav>
  );
}

export default NavBar;
