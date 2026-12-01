// Planner → organizer handoff: the trip draft a traveller can download from a
// generated curated result.
//
// One-way and browser-local. This module only shapes a plain object; nothing
// here fetches, uploads or navigates. The schema below is the whole payload, so
// nothing outside it can leak: no origin, dates, budget, profile, keys,
// accommodation or booking detail, and no free text from the questionnaire.
//
// The draft is built from the itinerary actually on screen, using the reviewed
// catalogue and route titles. Where a generated plan's scope is already known
// (planScope), that scope names the draft, so a Tokyo-only plan is never
// labelled with the whole catalogue entry.
import { nameWithCountry } from "@/lib/destinationLabel";
import { resolveCountryCodes } from "@/lib/countryFlag";

export const DRAFT_KIND = "wherenova.trip-draft";
export const DRAFT_SCHEMA_VERSION = 1;
export const DRAFT_SOURCE = "curated";

export const MAX_DRAFT_DAYS = 30;
export const MAX_TITLE_LENGTH = 120;
// The receiver's own limit for a day title, so a reviewed title is never
// truncated to something the organizer would have accepted in full.
export const MAX_DAY_TITLE_LENGTH = 200;
export const MAX_OVERNIGHT_LENGTH = 120;

// Outbound and return titles are built as "<Label>: <origin> → <destination>",
// so the traveller's own starting city rides along in them. Those categories
// become the explicit labels below. A folded return day carries the same
// origin-bearing title while flagged as an activity day, so this matches the
// title's shape rather than the travel flag.
const ORIGIN_BEARING_TITLE = /^(outbound|return)\b/i;
const OUTBOUND_LABEL = "Outbound travel";
const RETURN_LABEL = "Return travel";
const TRAVEL_DAY_LABEL = "Travel day";

function clamp(value, max) {
  const s = String(value ?? "").trim();
  return s.length <= max ? s : s.slice(0, max).trimEnd();
}

/**
 * The draft's country codes: every distinct country component resolved through
 * the reviewed map, or null when one of them cannot be. The receiver requires at
 * least one code and expects the trip's countries, so a partial set is declined
 * rather than exported.
 */
export function draftCountryCodes(countries) {
  const list = Array.isArray(countries) ? countries : [countries];
  const codes = [];
  for (const country of list) {
    const { codes: resolved, unresolved } = resolveCountryCodes(country);
    if (unresolved.length) return null;
    for (const code of resolved) {
      const upper = String(code).toUpperCase();
      if (/^[A-Z]{2}$/.test(upper) && !codes.includes(upper)) codes.push(upper);
    }
  }
  return codes.length ? codes : null;
}

/**
 * The draft's trip title: the plan's own scope where one exists, otherwise the
 * reviewed destination label. Never the catalogue name of a plan that covers
 * less than that name claims.
 */
export function draftTitle({ display, planScope, legs }) {
  const bases = Array.isArray(planScope?.bases) ? planScope.bases.filter(Boolean) : [];
  if (bases.length) {
    const country = (display?.country || "").trim();
    return clamp(country ? `${bases.join(" → ")}, ${country}` : bases.join(" → "), MAX_TITLE_LENGTH);
  }
  // A scoped plan that reaches no base (every day is travel) still states its
  // own scope rather than borrowing the catalogue label.
  const scopeSummary = typeof planScope?.coverage?.summary === "string" ? planScope.coverage.summary.trim() : "";
  if (scopeSummary) return clamp(scopeSummary, MAX_TITLE_LENGTH);

  const legNames = (Array.isArray(legs) ? legs : []).map((l) => l?.name).filter(Boolean);
  if (legNames.length >= 2) return clamp(legNames.join(" → "), MAX_TITLE_LENGTH);
  return clamp(nameWithCountry(display?.name, display?.country), MAX_TITLE_LENGTH);
}

/**
 * A place the day positively confirms it sleeps in, or null.
 *
 * Read only from the itinerary's own structured place field, which the authored
 * route sets from reviewed metadata. The day's display prose (`overnight`) is
 * never parsed: it mixes transit wording, catalogue titles and the traveller's
 * own city, so a day without the structured field exports no place at all.
 */
function draftOvernight(day) {
  const raw = typeof day?.overnightPlace === "string" ? day.overnightPlace.trim() : "";
  if (!raw) return null;
  if (/[,&→]/.test(raw) || /^(in transit|home)$/i.test(raw)) return null;
  return clamp(raw, MAX_OVERNIGHT_LENGTH) || null;
}

/**
 * One day's title. Only a curated activity title and a stitched transfer's
 * structured stop names are exported as they stand; any travel category whose
 * copy this module does not own becomes an explicit safe label.
 */
function draftDayTitle(day) {
  const raw = String(day?.title ?? "").trim();
  // A stitched internal transfer already names its two stops from structured
  // leg data and carries no estimate, so its title is used as it stands.
  if (day?.isTransitBoundary) return clamp(raw, MAX_DAY_TITLE_LENGTH) || TRAVEL_DAY_LABEL;
  if (ORIGIN_BEARING_TITLE.test(raw)) {
    return /^outbound/i.test(raw) ? OUTBOUND_LABEL : RETURN_LABEL;
  }
  // Any other place-to-place title is movement copy that may carry the
  // traveller's own starting city, so it never leaves in the draft.
  if (raw.includes("→")) return TRAVEL_DAY_LABEL;
  // A travel day with no title of its own still says what it is.
  if (!raw) return day?.isTravel ? TRAVEL_DAY_LABEL : "";
  return clamp(raw, MAX_DAY_TITLE_LENGTH);
}

/**
 * Build the draft, or decline.
 *
 * Declines (`ok: false`, nothing offered to the traveller) when the plan has no
 * days or more than 30, when it has no title, or when its countries cannot be
 * fully resolved to codes — the receiver requires at least one code and expects
 * every country of the trip, so a partial country set is never exported.
 *
 * @param {object} args
 * @param {string} args.title      trip title (see draftTitle)
 * @param {Array}  args.countries  reviewed country strings for this result
 * @param {Array}  args.itinerary  the generated days actually on screen
 * @returns {{ok: true, draft: object}|{ok: false}}
 */
export function buildTripDraft({ title, countries, itinerary }) {
  const days = Array.isArray(itinerary) ? itinerary : [];
  if (days.length === 0 || days.length > MAX_DRAFT_DAYS) return { ok: false };

  const draftTitleText = clamp(title, MAX_TITLE_LENGTH);
  if (!draftTitleText) return { ok: false };

  // The receiver requires at least one country code and expects every country of
  // the trip; a trip whose country is not fully in the reviewed map is declined
  // here rather than sent incomplete.
  const countryCodes = draftCountryCodes(countries);
  if (!countryCodes) return { ok: false };

  return {
    ok: true,
    draft: {
      kind: DRAFT_KIND,
      schemaVersion: DRAFT_SCHEMA_VERSION,
      source: DRAFT_SOURCE,
      title: draftTitleText,
      countryCodes,
      days: days.map((day, index) => {
        const entry = {
          // Contiguous from 1 in the order shown — travel days included, so the
          // organizer's day count matches the plan's.
          day: index + 1,
          title: draftDayTitle(day) || `Day ${index + 1}`
        };
        const overnightPlace = draftOvernight(day);
        if (overnightPlace) entry.overnightPlace = overnightPlace;
        return entry;
      })
    }
  };
}

/**
 * The invited Anywhere planner sends only the itinerary the traveller can
 * review. An overnight is included only when the stop list accounts for every
 * night and each night's city agrees with that day's city.
 */
export function buildAnywhereDraft(plan) {
  const days = Array.isArray(plan?.days) ? plan.days : [];
  if (days.length < 3 || days.length > MAX_DRAFT_DAYS) return { ok: false };
  if (days.some((day, index) => day?.dayNumber !== index + 1 || !String(day.title || "").trim())) {
    return { ok: false };
  }

  const stops = Array.isArray(plan?.stops) ? plan.stops : [];
  const nights = [];
  let usable = stops.length > 0;
  for (const stop of stops) {
    const place = draftOvernight({ overnightPlace: stop?.place });
    if (!place || !Number.isInteger(stop.nights) || stop.nights < 0 || stop.nights >= days.length) {
      usable = false;
      break;
    }
    for (let i = 0; i < stop.nights; i += 1) nights.push(place);
  }
  const placeKey = (place) => String(place ?? "").trim().normalize("NFKC").toLowerCase();
  const confirmedNights = usable && nights.length === days.length - 1 &&
    nights.every((place, index) => placeKey(place) === placeKey(days[index].place));
  const result = buildTripDraft({
    title: String(plan.country || "").trim(),
    countries: [plan.country],
    itinerary: days.map((day, index) => ({
      title: index === 0 ? "Arrival day" : index === days.length - 1 ? "Departure day" : day.title,
      overnightPlace: confirmedNights ? nights[index] : null,
    })),
  });
  return result.ok ? { ok: true, draft: { ...result.draft, source: "ai" } } : result;
}

export function draftToJson(draft) {
  return JSON.stringify(draft, null, 2);
}

export function draftFileName(draft) {
  const slug = String(draft?.title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `wherenova-${slug || "trip"}-draft.json`;
}
