// Trip names: an optional name for a saved trip, suggested automatically from
// the trip itself ("Peru · 12 days", "Tofino · 7 days").
//
// The name lives on the saved snapshot as `name`. It is optional everywhere: a
// trip saved before names existed has none, and any empty name falls back to the
// automatic suggestion, so no saved trip can ever be nameless in the UI.

const MAX_NAME_LENGTH = 80;

/** "Kerala", "Kerala and Goa", "Kerala, Goa and Jaipur" */
function formatNameList(names) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

function tripLabel(trip) {
  const legs = Array.isArray(trip?.legs) ? trip.legs.filter((l) => l && l.name) : [];
  if (legs.length >= 2) return formatNameList(legs.map((l) => String(l.name)));
  const destination = trip?.destination || {};
  return destination.name || destination.country || "Saved trip";
}

function tripDays(trip) {
  const fromPrefs = Number(trip?.preferences?.travelDays);
  if (Number.isFinite(fromPrefs) && fromPrefs > 0) return fromPrefs;
  const fromItinerary = Array.isArray(trip?.itinerary) ? trip.itinerary.length : 0;
  return fromItinerary > 0 ? fromItinerary : null;
}

/** The name to suggest for this trip: "Peru · 12 days". */
export function autoTripName(trip) {
  const label = tripLabel(trip);
  const days = tripDays(trip);
  if (!days) return label;
  return `${label} · ${days} ${days === 1 ? "day" : "days"}`;
}

/** The name to show for this trip: the traveller's own if they gave one, else the suggestion. */
export function resolveTripName(trip) {
  return cleanTripName(trip?.name) || autoTripName(trip);
}

/** A name as it should be stored: trimmed and length-capped, empty when unusable. */
export function cleanTripName(value) {
  return typeof value === "string" ? value.trim().slice(0, MAX_NAME_LENGTH) : "";
}