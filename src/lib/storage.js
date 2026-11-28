// Relative, not the @/ alias: this module is also loaded directly by the Node
// test harness, which resolves relative specifiers only.
import { cleanTripName } from "./tripName.js";

// Browser-only storage for TravelUp. No questionnaire data is sent to any server.
const KEY = "travelup_state_v1";

// Centralized MVP cap on saved trips. Consumed by every limit check and the
// user-facing limit message so it is cheap to adjust later.
export const MAX_SAVED_TRIPS = 30;

export function loadState() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

// Persist the full state and return a discriminated result so mutation helpers
// can surface quota/unavailable failures without false success. Existing void
// saveState() wraps this for backward compatibility.
function persistState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return { ok: true };
  } catch (e) {
    const name = e && e.name;
    const code = e && e.code;
    if (name === "QuotaExceededError" || code === 22 || code === 1014) {
      return { ok: false, reason: "quota" };
    }
    return { ok: false, reason: "unavailable" };
  }
}

export function saveState(state) {
  persistState(state);
}

export function clearState() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

// ---- Existing prefs / selection / legacy packing (compatibility) ----

export function getPrefs() {
  return loadState().prefs || null;
}

export function setPrefs(prefs) {
  const s = loadState();
  s.prefs = prefs;
  persistState(s);
}

export function getSelectedDestinationId() {
  return loadState().selectedDestinationId || null;
}

// ODI, one-destination-intent (W-1/W-3): choosing a single destination retires
// any multi-stop plan, so stale legs can never outrank the destination the
// traveller just picked when TripDetail resolves the trip. A null/undefined id
// means "no single destination is chosen", never "abandon the multi-stop plan"
// -- DoorB writes the legs and then nulls the selection, so clearing here would
// destroy every multi-stop trip at the moment it is built. Cancelling a plan
// stays the explicit job of clearMultiStopLegs(). Both fields change on the one
// loaded object so the pair is written in a single persistState call.
export function setSelectedDestinationId(id) {
  const s = loadState();
  s.selectedDestinationId = id;
  if (id != null) delete s.multiStopLegs;
  persistState(s);
}

// Legacy destination-keyed packing. Kept for backward-compatibility seeding only;
// new writes go to the trip-keyed store via setActiveTripPacking.
export function getPackingState(destId) {
  const s = loadState();
  return (s.packing && s.packing[destId]) || { checked: [], custom: [] };
}

export function setPackingState(destId, packing) {
  const s = loadState();
  s.packing = s.packing || {};
  s.packing[destId] = packing;
  persistState(s);
}

// ---- Trip fingerprint ----

function normStr(v) {
  if (v == null) return "";
  return String(v).trim().toLowerCase();
}

function dedupeSort(arr) {
  if (!Array.isArray(arr)) return [];
  return [...new Set(arr.map((s) => String(s == null ? "" : s).trim()).filter(Boolean))].sort();
}

// Canonical trip fingerprint: the selected destination plus the preferences
// that define the itinerary. Discovery filters (travelScope, visitedCountries,
// excludedDestinations) are intentionally excluded — they shape ranking, not
// the selected trip. Stored as "v1:" + canonical JSON so changes are auditable.
//
// Multi-stop extension (§7): when destinationId is an array of {destinationId,
// days} objects the fingerprint is built from the ordered leg list so two
// different orderings or splits produce different fingerprints. Existing
// single-destination callers pass a plain string and are unaffected.
export function tripFingerprint(prefs, destinationId) {
  if (!prefs) return "v1:";
  let destField;
  if (Array.isArray(destinationId)) {
    destField = destinationId.map((l) => `${l.destinationId}:${l.days}`).join("|");
  } else {
    destField = String(destinationId || "");
  }
  const fields = {
    destinationId: destField,
    residenceCountry: normStr(prefs.residenceCountry),
    departureCity: normStr(prefs.departureCity),
    citizenship: normStr(prefs.citizenship),
    travelMonth: prefs.travelMonth != null ? String(prefs.travelMonth) : "",
    travelDays: prefs.travelDays != null ? String(prefs.travelDays) : "",
    travellerType: normStr(prefs.travellerType),
    budget: normStr(prefs.budget),
    interests: dedupeSort(prefs.interests),
    climate: dedupeSort(prefs.climate), // now an array, same pattern as interests
    pace: normStr(prefs.pace),
    activity: normStr(prefs.activity),
    dietary: normStr(prefs.dietary),
    dietaryOther: normStr(prefs.dietaryOther)
  };
  return "v1:" + JSON.stringify(fields);
}

// ---- Preferences history ----
//
// Automatic memory, not a filing system (see docs/wherenova-travelfit-history-brief.md):
// the last MAX_PREFS_HISTORY sets of preferences that were current before the
// present one, most-recent-first. No naming, no manual save/delete -- entries
// are pushed and dropped automatically on questionnaire completion and on
// switching. Stored in the same whole-state blob as `prefs`, so
// clearState() clears history for free.
export const MAX_PREFS_HISTORY = 3;

export function getPrefsHistory() {
  const h = loadState().prefsHistory;
  return Array.isArray(h) ? h : [];
}

function setPrefsHistoryRaw(history) {
  const s = loadState();
  s.prefsHistory = history;
  return persistState(s);
}

// destinationId is deliberately omitted (passed as "") -- at questionnaire
// completion no destination has been chosen yet (setSelectedDestinationId(null)
// runs right after), and history dedup only cares about the preferences
// themselves.
function prefsFingerprint(prefs) {
  return tripFingerprint(prefs, "");
}

// Move `outgoing` into `history` (most-recent-first, capped, deduped by
// fingerprint against its own current occurrence) unless it's already
// identical to `skipIfMatches`.
function pushIntoHistory(history, outgoing, skipIfMatches) {
  if (!outgoing) return history;
  const outgoingFp = prefsFingerprint(outgoing);
  if (skipIfMatches && prefsFingerprint(skipIfMatches) === outgoingFp) return history;
  const deduped = history.filter((p) => prefsFingerprint(p) !== outgoingFp);
  return [outgoing, ...deduped].slice(0, MAX_PREFS_HISTORY);
}

// Call at questionnaire completion instead of setPrefs(). Moves the outgoing
// current preferences into history (deduped, capped at three) before writing
// the new ones as current. A user with no prior preferences (first-ever
// completion) has nothing to push -- history stays empty.
export function setPrefsWithHistory(newPrefs) {
  const outgoing = getPrefs();
  const history = pushIntoHistory(getPrefsHistory(), outgoing, newPrefs);
  setPrefsHistoryRaw(history);
  setPrefs(newPrefs);
}

// Make a history entry the current preferences; what was current moves into
// history in its place, so switching is non-destructive in both directions.
// Looked up by fingerprint (not array index) so a stale index can't swap the
// wrong entry. Returns { ok: false, reason: "invalid" } if the entry is no
// longer in history (already switched away by another tab, etc).
export function switchToPrefsHistoryEntry(entry) {
  const targetFp = prefsFingerprint(entry);
  const history = getPrefsHistory();
  const idx = history.findIndex((p) => prefsFingerprint(p) === targetFp);
  if (idx < 0) return { ok: false, reason: "invalid" };
  const remaining = history.filter((_, i) => i !== idx);
  const outgoing = getPrefs();
  const nextHistory = pushIntoHistory(remaining, outgoing, entry);
  setPrefsHistoryRaw(nextHistory);
  setPrefs(history[idx]);
  return { ok: true, value: history[idx] };
}

// ---- Active-trip packing (keyed by fingerprint) ----

// Normalize any packing state (new shape or legacy) to the canonical shape.
// removedItemIds is additive (see docs/wherenova-profile-packing-brief.md
// Feature 2): a generated packing item a user has deleted for this trip.
// Absent on any packing state saved before this field existed -- defaults to
// [] so old saves keep working with nothing treated as removed.
function normalizePackingState(p) {
  if (!p || typeof p !== "object") return { checkedItemIds: [], customItems: [], removedItemIds: [] };
  const checked = Array.isArray(p.checkedItemIds) ? p.checkedItemIds
    : Array.isArray(p.checked) ? p.checked : [];
  const custom = Array.isArray(p.customItems) ? p.customItems
    : Array.isArray(p.custom) ? p.custom : [];
  const removed = Array.isArray(p.removedItemIds) ? p.removedItemIds : [];
  return { checkedItemIds: [...checked], customItems: [...custom], removedItemIds: [...removed] };
}

export function getActiveTripPacking(fingerprint) {
  const s = loadState();
  if (s.packingByTrip && s.packingByTrip[fingerprint]) {
    return normalizePackingState(s.packingByTrip[fingerprint]);
  }
  return null;
}

// One-time backward-compat seeding: if a fingerprint has no packing state yet,
// copy legacy destination-keyed packing into the trip-keyed store. Does not
// delete legacy data. Subsequent reads return the trip-keyed state.
export function seedActiveTripPacking(fingerprint, legacyDestinationId) {
  const existing = getActiveTripPacking(fingerprint);
  if (existing) return existing;
  if (!legacyDestinationId) return { checkedItemIds: [], customItems: [], removedItemIds: [] };
  const s = loadState();
  if (s.packing && s.packing[legacyDestinationId]) {
    const seeded = normalizePackingState(s.packing[legacyDestinationId]);
    setActiveTripPacking(fingerprint, seeded);
    return seeded;
  }
  return { checkedItemIds: [], customItems: [], removedItemIds: [] };
}

export function setActiveTripPacking(fingerprint, packing) {
  const s = loadState();
  s.packingByTrip = s.packingByTrip || {};
  s.packingByTrip[fingerprint] = normalizePackingState(packing);
  const res = persistState(s);
  return res.ok ? { ok: true } : res;
}

// ---- Guest trip limit ----

// A guest (no account) may save exactly one trip locally before hitting the
// sign-up prompt. This is independent of MAX_SAVED_TRIPS, which remains a
// general storage sanity cap (relevant once signed-in accounts exist).
// Deliberately NOT enforced retroactively: a guest who already has more than
// one saved trip from before this limit existed keeps every one of them —
// this only gates NEW additions. See docs/wherenova-guest-flow-brief.md.
export const GUEST_TRIP_LIMIT = 1;

// ---- Pending trip (hard-prompt safety net) ----
//
// When a guest at the trip limit attempts to save an additional trip, that
// attempt is preserved here instead of being saved or discarded, so it
// survives a page reload / the user leaving to check email mid-sign-up and
// coming back later. Cleared only once trip migration confirms it has been
// written to the user's account (see src/lib/tripMigration.js) — never on
// mere dismissal of the sign-up prompt.

export function getPendingTripSnapshot() {
  const p = loadState().pendingTripSnapshot;
  return isValidSavedTrip(p) ? p : null;
}

export function setPendingTripSnapshot(snapshot) {
  const s = loadState();
  s.pendingTripSnapshot = snapshot;
  return persistState(s);
}

export function clearPendingTripSnapshot() {
  const s = loadState();
  delete s.pendingTripSnapshot;
  return persistState(s);
}

// ---- Pending email verification (OTP resumability) ----
//
// Base44 requires mandatory OTP verification for email/password accounts:
// register() sends a code and does not create a session, so the user leaves
// the app to find it and may return minutes later, in a new tab, or after a
// full reload. Set right after register() succeeds; cleared once a session
// is confirmed (see TripMigrationEffect) or verification completes. Lets
// Register.jsx resume at the OTP-entry screen instead of dumping a
// mid-verification user back at the signup form. Deliberately excludes the
// password -- it never gets persisted to localStorage.

export function getPendingEmailVerification() {
  const v = loadState().pendingEmailVerification;
  return v && typeof v === "object" && typeof v.email === "string" ? v : null;
}

export function setPendingEmailVerification(email) {
  const s = loadState();
  s.pendingEmailVerification = { email, startedAt: new Date().toISOString() };
  return persistState(s);
}

export function clearPendingEmailVerification() {
  const s = loadState();
  delete s.pendingEmailVerification;
  return persistState(s);
}

// ---- Guest soft-prompt dismissal ----
//
// Persisted so the "create an account" banner never re-appears once a guest
// has dismissed it, across reloads and sessions.

export function isGuestSavePromptDismissed() {
  return !!loadState().guestSavePromptDismissed;
}

export function dismissGuestSavePrompt() {
  const s = loadState();
  s.guestSavePromptDismissed = true;
  return persistState(s);
}

// ---- Saved trips ----

function genId() {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch {
    /* fall through to timestamp/random fallback */
  }
  return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
}

function isValidSavedTrip(t) {
  return !!t && typeof t === "object" &&
    t.schemaVersion === 1 && typeof t.id === "string" &&
    typeof t.fingerprint === "string" && !!t.destination && Array.isArray(t.itinerary);
}

function rawSavedTrips(state) {
  return Array.isArray(state.savedTrips) ? state.savedTrips : [];
}

export function getSavedTrips() {
  const arr = rawSavedTrips(loadState()).filter(isValidSavedTrip);
  return arr.slice().sort((a, b) =>
    String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""))
  );
}

export function getSavedTrip(id) {
  return getSavedTrips().find((t) => t.id === id) || null;
}

export function findSavedTripByFingerprint(fingerprint) {
  return getSavedTrips().find((t) => t.fingerprint === fingerprint) || null;
}

export function getSavedTripCount() {
  return getSavedTrips().length;
}

export function saveNewTrip(snapshot) {
  if (!isValidSavedTrip(snapshot)) return { ok: false, reason: "invalid" };
  const s = loadState();
  const arr = rawSavedTrips(s).filter(isValidSavedTrip);
  if (arr.length >= MAX_SAVED_TRIPS) return { ok: false, reason: "limit" };
  if (arr.some((t) => t.fingerprint === snapshot.fingerprint)) {
    return { ok: false, reason: "duplicate" };
  }
  s.savedTrips = [snapshot, ...arr];
  const res = persistState(s);
  return res.ok ? { ok: true, value: snapshot } : res;
}

// Replace an existing saved trip's snapshot while preserving its id and
// original savedAt; sets a new updatedAt and moves it to the top of the list.
export function replaceSavedTrip(id, snapshot) {
  const s = loadState();
  const arr = rawSavedTrips(s).filter(isValidSavedTrip);
  const original = arr.find((t) => t.id === id);
  if (!original) return { ok: false, reason: "invalid" };
  const updated = {
    ...snapshot,
    id: original.id,
    savedAt: original.savedAt,
    updatedAt: new Date().toISOString()
  };
  s.savedTrips = [updated, ...arr.filter((t) => t.id !== id)];
  const res = persistState(s);
  return res.ok ? { ok: true, value: updated } : res;
}

// Update only a saved trip's packing progress and bump its updatedAt.
export function updateSavedTripPacking(id, packing) {
  const s = loadState();
  const arr = rawSavedTrips(s).filter(isValidSavedTrip);
  const idx = arr.findIndex((t) => t.id === id);
  if (idx < 0) return { ok: false, reason: "invalid" };
  const updated = {
    ...arr[idx],
    packing: {
      ...(arr[idx].packing || {}),
      checkedItemIds: Array.isArray(packing.checkedItemIds) ? packing.checkedItemIds : [],
      customItems: Array.isArray(packing.customItems) ? packing.customItems : [],
      removedItemIds: Array.isArray(packing.removedItemIds) ? packing.removedItemIds : []
    },
    updatedAt: new Date().toISOString()
  };
  s.savedTrips = [updated, ...arr.filter((t) => t.id !== id)];
  const res = persistState(s);
  return res.ok ? { ok: true, value: updated } : res;
}

// Rename a saved trip in place, leaving the rest of its snapshot untouched.
// The name is optional: an empty one clears it, so the trip falls back to its
// automatic name. Bumps updatedAt like any other edit.
export function renameSavedTrip(id, name) {
  const s = loadState();
  const arr = rawSavedTrips(s).filter(isValidSavedTrip);
  const idx = arr.findIndex((t) => t.id === id);
  if (idx < 0) return { ok: false, reason: "invalid" };
  const cleaned = cleanTripName(name);
  const updated = { ...arr[idx], updatedAt: new Date().toISOString() };
  if (cleaned) updated.name = cleaned;
  else delete updated.name;
  s.savedTrips = [updated, ...arr.filter((t) => t.id !== id)];
  const res = persistState(s);
  return res.ok ? { ok: true, value: updated } : res;
}

export function deleteSavedTrip(id) {
  const s = loadState();
  const arr = rawSavedTrips(s).filter(isValidSavedTrip);
  if (!arr.some((t) => t.id === id)) return { ok: false, reason: "invalid" };
  s.savedTrips = arr.filter((t) => t.id !== id);
  const res = persistState(s);
  return res.ok ? { ok: true } : res;
}

// ---- Snapshot builder ----

// Build a self-contained immutable display snapshot from the live destination
// record, preferences, practicality result, generated itinerary and packing
// groups plus the current trip-specific packing progress. Stored verbatim so a
// saved trip renders identically later even if data or code change.
//
// Multi-stop extension (§7): pass `legs` ([{destinationId, days, name,
// country}]) for a multi-stop trip. The snapshot gains `isMultiStop: true`
// and `legs`. The `dest` param remains the first leg's destination for
// isValidSavedTrip compatibility — behavior for existing single-destination
// calls is completely unchanged.
export function buildTripSnapshot({
  dest, prefs, fingerprint, itinerary, packingGroups, packingState, travelFit,
  score, existingId, existingSavedAt, legs, name
}) {
  const now = new Date().toISOString();
  const id = existingId || genId();
  const cleanedName = cleanTripName(name);
  return {
    schemaVersion: 1,
    id,
    savedAt: existingSavedAt || now,
    updatedAt: now,
    // The traveller's own name for this trip, when they gave one. Optional and
    // additive: a snapshot without it (every trip saved before names existed)
    // still validates, and readers fall back to the automatic name.
    ...(cleanedName ? { name: cleanedName } : {}),
    fingerprint,
    // Travel Fit final score (0-100) at save time, for the ring badge on the
    // Saved Trips card. Optional: trips saved before this field existed
    // simply omit it — isValidSavedTrip() doesn't require it, so old saves
    // stay valid and callers fall back to the qualitative fit badge.
    score: typeof score === "number" ? score : null,
    destination: {
      id: dest.id,
      name: dest.name,
      country: dest.country,
      region: dest.region,
      imageUrl: dest.image_url,
      intro: dest.intro,
      topExperiences: dest.top_experiences || [],
      bestForSummary: dest.best_for_summary || "",
      minDays: dest.min_days,
      maxDays: dest.max_days,
      budgetCategories: dest.budget_categories || [],
      climateTags: dest.climate_tags || [],
      travellerTypes: dest.traveller_types || [],
      dietaryNotes: dest.dietary_notes || "",
      currencyCode: dest.currency_code || "",
      currencyName: dest.currency_name || "",
      languages: dest.languages || [],
      plugTypes: dest.plug_types || [],
      voltage: dest.voltage || "",
      emergencyNumbers: dest.emergency_number || [],
      connectivityNote: dest.connectivity_note || "",
      etiquetteNotes: dest.etiquette_notes || [],
      tippingNorm: dest.tipping_norm || "",
      paymentNorm: dest.payment_norm || "",
      dailyCostLow: dest.daily_cost_low,
      dailyCostMid: dest.daily_cost_mid,
      dailyCostHigh: dest.daily_cost_high,
      airportTransferNote: dest.airport_transfer_note || "",
      localTransportNote: dest.local_transport_note || "",
      intercityNote: dest.intercity_note || "",
      entryOverview: dest.entry_overview || "",
      passportValidity: dest.passport_validity || "",
      typicalTouristStay: dest.typical_tourist_stay || "",
      entryRequirementsNotes: dest.entry_requirements_notes || [],
      officialSourceName: dest.official_source_name || "",
      officialSourceUrl: dest.official_source_url || "",
      entryLastReviewed: dest.entry_last_reviewed || ""
    },
    preferences: {
      residenceCountry: prefs.residenceCountry,
      departureCity: prefs.departureCity,
      citizenship: prefs.citizenship,
      travelMonth: prefs.travelMonth,
      travelDays: prefs.travelDays,
      travellerType: prefs.travellerType,
      budget: prefs.budget,
      interests: prefs.interests || [],
      climate: prefs.climate,
      pace: prefs.pace,
      activity: prefs.activity,
      dietary: prefs.dietary,
      dietaryOther: prefs.dietaryOther
    },
    travelFit: travelFit ? {
      level: travelFit.level,
      tier: travelFit.tier,
      message: travelFit.message,
      oneWayHours: travelFit.oneWayHours,
      roundTripHours: travelFit.roundTripHours,
      travelShare: travelFit.travelShare,
      travelPenalty: travelFit.travelPenalty,
      usableDestinationDays: travelFit.usableDestinationDays,
      travelMode: travelFit.travelMode,
      distanceKm: travelFit.distanceKm,
      known: travelFit.known,
      isDomestic: travelFit.isDomestic,
      isOverride: travelFit.isOverride
    } : null,
    itinerary,
    packing: {
      groups: packingGroups,
      checkedItemIds: (packingState && packingState.checkedItemIds) || [],
      customItems: (packingState && packingState.customItems) || [],
      removedItemIds: (packingState && packingState.removedItemIds) || []
    },
    ...(legs ? { isMultiStop: true, legs } : {})
  };
}

// ---- Multi-stop legs ----
//
// Stores the ordered leg list [{destinationId, days}] for a multi-stop trip
// built via Door 2's "combine" path. Consumed by TripDetail to fetch each
// destination and assemble the stitched itinerary. Cleared when a new trip is
// built (single or multi-stop) so stale legs never bleed into a subsequent trip.

// ODI in the other direction (W-2): a real multi-stop plan retires any single
// destination. Guarded on the same non-empty-array shape getMultiStopLegs()
// accepts, so a write the getter would ignore is not treated as new intent --
// and a bad input is still stored rather than thrown on, exactly as before.
// One persistState call covers both fields.
export function setMultiStopLegs(legs) {
  const s = loadState();
  s.multiStopLegs = legs;
  if (Array.isArray(legs) && legs.length > 0) s.selectedDestinationId = null;
  persistState(s);
}

export function getMultiStopLegs() {
  const legs = loadState().multiStopLegs;
  return Array.isArray(legs) && legs.length > 0 ? legs : null;
}

export function clearMultiStopLegs() {
  const s = loadState();
  delete s.multiStopLegs;
  persistState(s);
}

// ---- Destination display normalization ----

// Map either the entity record (snake_case) or a saved snapshot (camelCase) to
// one common display object so shared view components don't branch on shape.
export function normalizeDestinationDisplay(d) {
  if (!d) return null;
  return {
    id: d.id,
    name: d.name,
    country: d.country,
    region: d.region,
    imageUrl: d.image_url != null ? d.image_url : d.imageUrl,
    intro: d.intro,
    topExperiences: d.top_experiences || d.topExperiences || [],
    bestForSummary: d.best_for_summary != null ? d.best_for_summary : (d.bestForSummary || ""),
    minDays: d.min_days != null ? d.min_days : d.minDays,
    maxDays: d.max_days != null ? d.max_days : d.maxDays,
    budgetCategories: d.budget_categories || d.budgetCategories || [],
    climateTags: d.climate_tags || d.climateTags || [],
    travellerTypes: d.traveller_types || d.travellerTypes || [],
    dietaryNotes: d.dietary_notes != null ? d.dietary_notes : (d.dietaryNotes || ""),
    currencyCode: d.currency_code != null ? d.currency_code : (d.currencyCode || ""),
    currencyName: d.currency_name != null ? d.currency_name : (d.currencyName || ""),
    languages: d.languages || [],
    plugTypes: d.plug_types || d.plugTypes || [],
    voltage: d.voltage || "",
    emergencyNumbers: d.emergency_number || d.emergencyNumbers || [],
    connectivityNote: d.connectivity_note != null ? d.connectivity_note : (d.connectivityNote || ""),
    etiquetteNotes: d.etiquette_notes || d.etiquetteNotes || [],
    tippingNorm: d.tipping_norm != null ? d.tipping_norm : (d.tippingNorm || ""),
    paymentNorm: d.payment_norm != null ? d.payment_norm : (d.paymentNorm || ""),
    dailyCostLow: d.daily_cost_low != null ? d.daily_cost_low : d.dailyCostLow,
    dailyCostMid: d.daily_cost_mid != null ? d.daily_cost_mid : d.dailyCostMid,
    dailyCostHigh: d.daily_cost_high != null ? d.daily_cost_high : d.dailyCostHigh,
    airportTransferNote: d.airport_transfer_note != null ? d.airport_transfer_note : (d.airportTransferNote || ""),
    localTransportNote: d.local_transport_note != null ? d.local_transport_note : (d.localTransportNote || ""),
    intercityNote: d.intercity_note != null ? d.intercity_note : (d.intercityNote || ""),
    entryOverview: d.entry_overview != null ? d.entry_overview : (d.entryOverview || ""),
    passportValidity: d.passport_validity != null ? d.passport_validity : (d.passportValidity || ""),
    typicalTouristStay: d.typical_tourist_stay != null ? d.typical_tourist_stay : (d.typicalTouristStay || ""),
    entryRequirementsNotes: d.entry_requirements_notes || d.entryRequirementsNotes || [],
    officialSourceName: d.official_source_name != null ? d.official_source_name : (d.officialSourceName || ""),
    officialSourceUrl: d.official_source_url != null ? d.official_source_url : (d.officialSourceUrl || ""),
    entryLastReviewed: d.entry_last_reviewed != null ? d.entry_last_reviewed : (d.entryLastReviewed || "")
  };
}