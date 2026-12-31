// Excel: the two kinds of workbook. A program sheet to print or send, and training data for the
// coach's own pivot tables and charts. ?program= and ?athlete= preselect, from those pages.

import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getAthletes, getGroups, getPrograms } from "../api.js";
import DataExport from "../components/DataExport.jsx";
import LoadError from "../components/LoadError.jsx";
import ProgramExport from "../components/ProgramExport.jsx";
import { useUnit } from "../coach.js";
import { usePageTitle } from "../usePageTitle.js";

function Export() {
  usePageTitle("Excel");
  const unit = useUnit();
  const [params] = useSearchParams();
  const programId = params.get("program") ?? "";
  const athleteId = Number(params.get("athlete")) || null;
  const [kind, setKind] = useState(athleteId ? "data" : "program");
  const [loaded, setLoaded] = useState(
    /** @type {{ athletes: import("../types.js").Athlete[], groups: import("../types.js").CoachGroup[], programs: import("../types.js").ProgramSummary[] } | null} */ (null)
  );
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [athletes, groups, programs] = await Promise.all([getAthletes(), getGroups(), getPrograms()]);
      setLoaded({ athletes, groups, programs });
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <h1>Excel</h1>
      {!unit && (
        <p className="notice">
          <Link className="unit-link" to="/profile">Choose kg or lb on Profile</Link> first; the files are labelled with it.
        </p>
      )}
      <div className="button-row">
        <button type="button" aria-pressed={kind === "program"} className={kind === "program" ? "primary" : ""} onClick={() => setKind("program")}>
          Program sheet
        </button>
        <button type="button" aria-pressed={kind === "data"} className={kind === "data" ? "primary" : ""} onClick={() => setKind("data")}>
          Training data
        </button>
      </div>

      {error && <LoadError message={error} onRetry={load} />}
      {!loaded && !error && <p className="state">Loading…</p>}
      {/* Both stay mounted, so choices survive switching between them. */}
      {loaded && (
        <>
          <div hidden={kind !== "program"}>
            <ProgramExport programs={loaded.programs} athletes={loaded.athletes} initialProgramId={programId} disabled={!unit} />
          </div>
          <div hidden={kind !== "data"}>
            <DataExport athletes={loaded.athletes} groups={loaded.groups} initialAthleteId={athleteId} disabled={!unit} />
          </div>
        </>
      )}
    </div>
  );
}

export default Export;
