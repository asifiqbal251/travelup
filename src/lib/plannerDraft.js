// The in-progress Door 2 trip, kept in this browser so a plain reload doesn't
// throw away work the page says is kept here.
//
// This is a working draft, NOT a saved trip: it lives under its own storage key,
// never joins the saved-trip list, and never writes to it. Saving stays an
// explicit action, and starting a new trip (or a trip that no longer exists)
// discards it.
const KEY = "wherenova_plan_in_progress_v1";

/**
 * The trip that was on screen when the page was last closed, or null.
 * Anything unreadable or incomplete is treated as no draft — the stored value is
 * left alone rather than rewritten, and the planner simply opens at the start.
 * @returns {{trip: Object, lock: Object | null} | null}
 */
export function readInProgressTrip() {
  let raw;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  try {
    const stored = JSON.parse(raw);
    const trip = stored?.trip;
    if (!trip || typeof trip !== "object") return null;
    if (!Array.isArray(trip.days) || trip.days.length === 0) return null;
    if (!trip.spec || typeof trip.spec !== "object") return null;
    if (typeof trip.versions?.schema !== "string") return null;
    const lock = stored.lock && typeof stored.lock === "object" ? stored.lock : null;
    return { trip, lock };
  } catch {
    return null;
  }
}

/** Keep this trip as the in-progress draft. Storage being full or unavailable must never break the planner. */
export function writeInProgressTrip(trip, lock) {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ savedAt: new Date().toISOString(), trip, lock: lock ?? null })
    );
    return true;
  } catch {
    return false;
  }
}

export function clearInProgressTrip() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}