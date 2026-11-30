// What a generated Japan plan actually covers — classic single-entry only.
//
// The catalogue record "Tokyo & Kyoto, Japan" is ONE entry covering several
// cities, and its travel notes are written for the whole record: the local note
// says networks "cover both cities" and the intercity note offers a Tokyo–Kyoto
// Shinkansen. A short trip never leaves the first base, so on a Tokyo-only plan
// that copy describes journeys the traveller does not make.
//
// This module turns the reviewed route's authored places plus the itinerary's
// verified base output into what the page says about its own scope. It is
// presentation only: nothing here changes the itinerary, the fingerprint, the
// saved snapshot or the catalogue entry shown. Which places are "on the plan"
// comes from the route's authored metadata and each generated day's own
// location — never from reading the record's prose.

const formatList = (items) =>
  items.length <= 1
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/** Shown in Travel Fit when no usable departure city was given. */
export const UNKNOWN_ORIGIN_TRAVEL_TIME = "Travel time depends on where you start.";

/**
 * @param {object}  args
 * @param {object}  args.route       resolved Japan route, or null
 * @param {Array}   args.itinerary   the generated days (already route-applied)
 * @param {object}  args.display     normalised destination display
 * @param {boolean} args.knownOrigin whether a usable departure city was known
 * @returns {{coverage: object, travelNotes: object, travelTimeUnknown: boolean}|null}
 */
export function japanPlanScope({ route, itinerary, display, knownOrigin }) {
  if (!route) return null;

  // Each base the plan establishes, in order, taken from the day's own verified
  // location (set by the route's applyBases/adaptFoldedDay). Travel days are in
  // transit and are not places the plan is based in.
  const bases = [];
  for (const day of itinerary || []) {
    if (!day || day.isTravel) continue;
    if (day.location && !bases.includes(day.location)) bases.push(day.location);
  }
  if (!bases.length) return null;

  // Every place the reviewed route knows, in route order, minus the ones this
  // plan reaches. A day trip (Nikko, Nara, Himeji) is authored as its base city,
  // so a day trip is never reported as missing.
  const routePlaces = [];
  for (const template of route.ordered || []) {
    const entry = route.entryFor(template);
    if (entry && entry.city && !routePlaces.includes(entry.city)) routePlaces.push(entry.city);
  }
  const missing = routePlaces.filter((place) => !bases.includes(place));

  const coverage = {
    summary:
      bases.length === 1
        ? `This plan is based in ${bases[0]}.`
        : `This plan covers ${formatList(bases)}.`,
    route: bases.length > 1 ? bases.join(" → ") : null,
    missing: missing.length
      ? `${formatList(missing)} ${missing.length === 1 ? "is" : "are"} not on this itinerary.`
      : null
  };

  const travelNotes = {
    airportTransferNote: display.airportTransferNote,
    localTransportNote: display.localTransportNote,
    intercityNote: display.intercityNote
  };

  // A single base makes the record's two-city guidance untrue: "both cities" and
  // a Tokyo–Kyoto train describe journeys this plan does not make. The base's own
  // local options replace it, and the intercity row goes. Multi-base plans keep
  // the record's guidance, which is what a Tokyo–Hakone–Kyoto–Osaka trip uses.
  if (bases.length === 1) {
    travelNotes.localTransportNote =
      bases[0] === route.firstBase
        ? `Subway and bus networks cover ${bases[0]}; an IC card keeps fares simple.`
        : `Local transport covers ${bases[0]}; check current options for the areas you visit.`;
    travelNotes.intercityNote = null;
  }

  return { coverage, travelNotes, travelTimeUnknown: knownOrigin === false };
}