// Navigation bar shown on every page once the coach is signed in.

import { Link, NavLink, useLocation } from "react-router-dom";
import { confirmLeave } from "../unsaved.js";

/** @param {{ signOut?: () => void }} props  signOut comes from the Authenticator in App.jsx. */
function NavBar({ signOut }) {
  // The roster is "/", and the athlete pages belong to it.
  const { pathname } = useLocation();
  const inAthletes = pathname === "/" || pathname.startsWith("/athletes");

  function handleSignOut() {
    if (confirmLeave()) signOut?.();
  }

  return (
    <nav className="navbar">
      {/* The way home, not a section, so it never gets the current-page line. */}
      <Link to="/" className="navbar-name">Wield Steel</Link>
      <div className="navbar-group navbar-group--main">
        <NavLink to="/" className={inAthletes ? "active" : ""}>Athletes</NavLink>
        <NavLink to="/programs">Programs</NavLink>
        <NavLink to="/exercises">Exercises</NavLink>
        <NavLink to="/export">Excel</NavLink>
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
