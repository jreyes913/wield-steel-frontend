// Top-level layout: login wall, coach check, navigation bar, and the route table.
// Add new pages by importing them here and adding a <Route> line.
//
// Every page except the first one (Athletes) is loaded the first time it is visited,
// not up front. That keeps big libraries, such as Chart.js on the athlete page,
// out of the first download.

import { lazy, Suspense } from "react";
import { Routes, Route, Link, Navigate, ScrollRestoration, useMatch } from "react-router-dom";
import { Authenticator } from "@aws-amplify/ui-react";
import CoachGate from "./components/CoachGate.jsx";
import NavBar from "./components/NavBar.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import UndoBar from "./components/UndoBar.jsx";
import Athletes from "./pages/Athletes.jsx";
import Privacy from "./pages/Privacy.jsx";
import Terms from "./pages/Terms.jsx";
import { useUnsavedGuard } from "./unsaved.js";

const Athlete = lazy(() => import("./pages/Athlete.jsx"));
const LiftDetail = lazy(() => import("./pages/LiftDetail.jsx"));
const Report = lazy(() => import("./pages/Report.jsx"));
const Export = lazy(() => import("./pages/Export.jsx"));
const Exercises = lazy(() => import("./pages/Exercises.jsx"));
const Programs = lazy(() => import("./pages/Programs.jsx"));
const ProgramDetail = lazy(() => import("./pages/ProgramDetail.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const GetStarted = lazy(() => import("./pages/GetStarted.jsx"));

/** What the app is, above the sign-in form, and links to the legal pages under it. */
const signInComponents = {
  Header() {
    return (
      <div className="signin-header">
        <h1>Wield Steel</h1>
        <p>For coaches: record your athletes&apos; training and see how they are doing.</p>
        <p>Sign in with the email address your invitation was sent to.</p>
      </div>
    );
  },
  Footer() {
    return (
      <p className="site-footer">
        <Link to="/privacy">Privacy Policy</Link>
        <Link to="/terms">Terms of Service</Link>
      </p>
    );
  },
};

/**
 * The sign-in name is an email address, so both forms that ask for it say so. The type gives
 * phones the email keyboard; autocomplete stays "username" for password managers.
 */
const emailField = {
  label: "Email",
  placeholder: "Enter your email",
  type: "email",
  autocomplete: "username",
};
const signInFields = {
  signIn: { username: emailField },
  forgotPassword: { username: emailField },
};

/** The navigation bar and pages. The progress report stands alone, so it can be shown to an athlete. */
function Pages({ signOut }) {
  const isReport = useMatch("/athletes/:id/report") !== null;
  useUnsavedGuard();

  return (
    <>
      {/* A new page starts at its top; Back returns to where you were. */}
      <ScrollRestoration />
      {!isReport && <NavBar signOut={signOut} />}
      <main className="page">
        <Suspense fallback={<p className="state">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Athletes />} />
            <Route path="/athletes/:id" element={<Athlete />} />
            <Route path="/athletes/:id/lifts/:liftId" element={<LiftDetail />} />
            <Route path="/athletes/:id/report" element={<Report />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/programs/:id" element={<ProgramDetail />} />
            <Route path="/exercises" element={<Exercises />} />
            <Route path="/export" element={<Export />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/get-started" element={<GetStarted />} />
            {/* Old links, such as to Friends or Progress. */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      {!isReport && <SiteFooter />}
      <UndoBar hidden={isReport} />
    </>
  );
}

/** Everything that needs a signed-in coach. */
function SignedInApp() {
  return (
    // The app is invite-only (users are created in Cognito), so sign-up is hidden.
    // Nothing inside renders until the user has signed in.
    <Authenticator hideSignUp components={signInComponents} formFields={signInFields}>
      {({ signOut }) => (
        // "app" here too, so the gate's buttons are styled like the rest.
        <div className="app">
          <CoachGate signOut={signOut}>
            <Pages signOut={signOut} />
          </CoachGate>
        </div>
      )}
    </Authenticator>
  );
}

/** The routes: the legal pages are public, everything else sits behind sign-in. */
function App() {
  return (
    <Routes>
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="*" element={<SignedInApp />} />
    </Routes>
  );
}

export default App;
