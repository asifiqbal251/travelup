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

/** Coverage for a plan that reaches no destination at all — every day is travel. */
export const TRAVEL_ONLY_COVERAGE = "This plan reserves its days for travel.";

/**
 * @param {object}  args
 * @param {object}  args.route       resolved Japan route, or null
 * @param {Array}   args.itinerary   the generated days (already route-applied)
 * @param {object}  args.display     normalised destination display
 * @param {boolean} args.knownOrigin whether a usable departure city was known
 * @returns {{coverage: object, travelNotes: object, travelTimeUnknown: boolean, hideTravelMode: boolean, bases: string[]}|null}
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
  const travelTimeUnknown = knownOrigin === false;

  // No day at any destination: nothing here is a base, so the record's two-city
  // local and intercity copy describes places the plan never reaches, and its
  // travel mode is a catalogue attribute rather than something this plan does.
  // Coverage states the plan instead of returning no scope at all — returning
  // null let the origin-unknown planning figure through as if it were a route.
  if (!bases.length) {
    return {
      coverage: { summary: TRAVEL_ONLY_COVERAGE, route: null, missing: null },
      travelNotes: {
        airportTransferNote: display.airportTransferNote,
        localTransportNote: null,
        intercityNote: null
      },
      travelTimeUnknown,
      hideTravelMode: true,
      bases
    };
  }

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
    // The record's local note is written for its two cities ("both cities"),
    // which is untrue of any plan that does not visit exactly those two: a single
    // base, and equally a three- or four-base trip. The plan's own bases replace
    // it, in its own words.
    localTransportNote:
      bases.length === 1 && bases[0] === route.firstBase
        ? `Subway and bus networks cover ${bases[0]}; an IC card keeps fares simple.`
        : `Local transport covers ${formatList(bases)}; check current options for the areas you visit.`,
    // The record's intercity note describes one journey between the two cities
    // its name carries. It is offered only when the plan establishes both of
    // them, checked against the itinerary's own bases — never inferred from the
    // note's wording, and never on a plan that reaches a different pair (Tokyo
    // and Hakone), where that rail line is not the journey the traveller makes.
    intercityNote:
      Array.isArray(route.intercityPair) && route.intercityPair.every((place) => bases.includes(place))
        ? display.intercityNote
        : null
  };

  // `bases` is the plan's own place list, in travel order. The page states it as
  // coverage; the downloadable draft names itself with it, so a plan that covers
  // less than its catalogue entry never exports the wider label.
  return { coverage, travelNotes, travelTimeUnknown, hideTravelMode: false, bases };
}