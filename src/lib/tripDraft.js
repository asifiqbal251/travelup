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
import { iso2CodesForCountry } from "@/lib/countryFlag";

export const DRAFT_KIND = "wherenova.trip-draft";
export const DRAFT_SCHEMA_VERSION = 1;
export const DRAFT_SOURCE = "curated";

export const MAX_DRAFT_DAYS = 30;
export const MAX_TITLE_LENGTH = 120;
export const MAX_DAY_TITLE_LENGTH = 160;
export const MAX_OVERNIGHT_LENGTH = 120;

// Outbound and return titles are built as "<Label>: <origin> → <destination>",
// so the traveller's own starting city rides along in them. Those two become
// neutral labels instead.
const ORIGIN_BEARING_TITLE = /^(outbound|return)\b/i;

function clamp(value, max) {
  const s = String(value ?? "").trim();
  return s.length <= max ? s : s.slice(0, max).trimEnd();
}

/** Uppercase two-letter codes from the reviewed country map, deduped in order. */
export function normalizeCountryCodes(countries) {
  const list = Array.isArray(countries) ? countries : [countries];
  const codes = [];
  for (const country of list) {
    for (const code of iso2CodesForCountry(country)) {
      const upper = String(code).toUpperCase();
      if (/^[A-Z]{2}$/.test(upper) && !codes.includes(upper)) codes.push(upper);
    }
  }
  return codes;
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
 * A place the day positively confirms it sleeps in, or null. Only a plain place
 * name qualifies: transit, "home", a journey and a multi-place catalogue label
 * (which is a title, not a place) are all omitted rather than guessed at.
 */
function draftOvernight(day) {
  const raw = typeof day?.overnight === "string" ? day.overnight.trim() : "";
  if (!raw) return null;
  const match = raw.match(/^Overnight in (.+)\.$/);
  const place = (match ? match[1] : raw).trim();
  if (!place || /transit|home|→/i.test(place)) return null;
  if (/[,&]/.test(place)) return null;
  return clamp(place, MAX_OVERNIGHT_LENGTH) || null;
}

/** One day's title, with any traveller origin replaced by a neutral label. */
function draftDayTitle(day, index, total) {
  // A stitched internal transfer already names its two stops from structured
  // leg data and carries no estimate, so its title is used as it stands.
  if (day?.isTransitBoundary) return clamp(day.title, MAX_DAY_TITLE_LENGTH);
  if (day?.isTravel) {
    const title = String(day.title || "").trim();
    if (ORIGIN_BEARING_TITLE.test(title)) {
      return /^outbound/i.test(title) ? "Outbound travel" : "Return travel";
    }
    if (title) return clamp(title, MAX_DAY_TITLE_LENGTH);
    return index === 0 ? "Outbound travel" : index === total - 1 ? "Return travel" : "Travel day";
  }
  return clamp(day?.title, MAX_DAY_TITLE_LENGTH);
}

/**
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

  return {
    ok: true,
    draft: {
      kind: DRAFT_KIND,
      schemaVersion: DRAFT_SCHEMA_VERSION,
      source: DRAFT_SOURCE,
      title: draftTitleText,
      countryCodes: normalizeCountryCodes(countries),
      days: days.map((day, index) => {
        const entry = {
          // Contiguous from 1 in the order shown — travel days included, so the
          // organizer's day count matches the plan's.
          day: index + 1,
          title: draftDayTitle(day, index, days.length) || `Day ${index + 1}`
        };
        const overnightPlace = draftOvernight(day);
        if (overnightPlace) entry.overnightPlace = overnightPlace;
        return entry;
      })
    }
  };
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