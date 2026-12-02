// Japan authored route continuity — classic single-entry itinerary only.
//
// "Tokyo & Kyoto, Japan" is ONE catalogue record covering several cities, and
// its day templates carry no place metadata at all: no place ids, no base, no
// overnight field. Generated on their own they can schedule a Himeji & Kobe day
// trip before anything has established Osaka, and every day is labelled with the
// catalogue title rather than the city the traveller actually sleeps in.
//
// This module holds the reviewed route for that one record: the order its days
// appear in, the base each day starts from, the city it is spent in, and the
// city slept in that night. Nothing is inferred from prose — each entry binds to
// an exact catalogue title, and if any reviewed title is missing (the copy
// drifted) the whole route fails closed and the caller keeps the default
// generator rather than half-applying stale metadata.
//
// itinerary.js applies it only when a caller passes it in. TripDetail (the
// classic single-entry flow) does; Combine and every other destination do not,
// so their generation is untouched.

export const JAPAN_ROUTE_DESTINATION_ID = "6a7ced35c41497521b54e0bc";

// base       — the established base the day starts from
// city       — the city shown for the day (where its authored content is)
// overnight  — the city slept in at the end of the day
// relocates  — the day moves the traveller's base (never a swap candidate, and
//              never usable in a truncated travel slot)
// local      — the day is spent at its base with no remote excursion, so it can
//              survive being truncated into a folded travel day
const AUTHORED_ROUTE = [
  { title: "Asakusa & the old city",           base: "Tokyo", city: "Tokyo",  overnight: "Tokyo",  relocates: false, local: true },
  { title: "Meiji Shrine, Harajuku & Shibuya", base: "Tokyo", city: "Tokyo",  overnight: "Tokyo",  relocates: false, local: true },
  { title: "Day trip to Nikko",                base: "Tokyo", city: "Tokyo",  overnight: "Tokyo",  relocates: false, local: false },
  { title: "Hakone & Mt Fuji views",           base: "Tokyo", city: "Hakone", overnight: "Hakone", relocates: true,  local: false },
  { title: "Bullet train to Kyoto & Gion",     base: "Tokyo", city: "Kyoto",  overnight: "Kyoto",  relocates: true,  local: false },
  { title: "Arashiyama bamboo & temples",      base: "Kyoto", city: "Kyoto",  overnight: "Kyoto",  relocates: false, local: true },
  { title: "Fushimi Inari & Nara",             base: "Kyoto", city: "Kyoto",  overnight: "Kyoto",  relocates: false, local: false },
  { title: "Kyoto to Osaka",                   base: "Kyoto", city: "Osaka",  overnight: "Osaka",  relocates: true,  local: false },
  { title: "Himeji & Kobe day trip",           base: "Osaka", city: "Osaka",  overnight: "Osaka",  relocates: false, local: false },
];

// A truncated travel slot has no room for an excursion or a change of base, so
// its activity becomes simple time at the day's own base.
function localActivityLabel(slot, base) {
  if (slot === "Late morning") return `Late morning at leisure in ${base}`;
  if (slot === "Evening") return `Evening at leisure in ${base}`;
  return `Free time in ${base}`;
}

/**
 * The reviewed route for this destination record, or null.
 *
 * Null means "not this record" or "the record no longer matches the reviewed
 * titles" — in both cases the caller must keep the default generator.
 */
export function resolveJapanRoute(dest) {
  if (!dest || dest.id !== JAPAN_ROUTE_DESTINATION_ID) return null;

  const templatesByTitle = new Map((dest.day_templates || []).map((t) => [t.title, t]));
  const entries = AUTHORED_ROUTE.map((entry) => ({ ...entry, template: templatesByTitle.get(entry.title) }));
  if (entries.some((entry) => !entry.template)) return null;

  const entryByTitle = new Map(entries.map((entry) => [entry.title, entry]));
  const entryFor = (template) => entryByTitle.get(template && template.title) || null;

  return {
    firstBase: entries[0].base,

    // The two cities the record's own intercity note connects — the pair its name
    // carries. Authored here so the page can gate that note on a plan that
    // actually establishes both, without ever reading the note's wording.
    intercityPair: ["Tokyo", "Kyoto"],

    // The reviewed order, as templates. The day budget still comes from the
    // caller, so a short trip takes the front of the route and a long one takes
    // more of it — never a day from further along before its base exists.
    ordered: entries.map((entry) => entry.template),

    entryFor,

    /**
     * Swap text for one day, or null.
     *
     * Only an authored day that keeps the same base qualifies: never a day that
     * relocates the traveller, and never a day from another city. With no
     * compatible alternative the day carries no swap at all.
     */
    swapText(template, selected) {
      const entry = entryFor(template);
      if (!entry || entry.relocates) return null;
      const chosen = new Set((selected || []).map((t) => t.title));
      const alternative = entries.find(
        (e) => e !== entry && !e.relocates && e.base === entry.base && !chosen.has(e.title)
      );
      return alternative ? `Swap for “${alternative.title}” if it suits your pace.` : null;
    },

    /**
     * Which authored day can hold a truncated travel slot.
     *
     * The last selected day becomes the folded return slot, so an excursion
     * there is lost: a day trip cannot happen in the hours around a departure.
     * When the route is shorter than the day budget there are spare days, so
     * that tail keeps a full day of its own (after the base it needs is
     * established, since it is last in the route) and the return slot is left
     * to local time. With no spare day the tail still fills the slot, exactly
     * as it does without a route.
     */
    foldPlan(selected, templateBudget) {
      const list = selected || [];
      const tail = list.length > 1 ? list[list.length - 1] : null;
      const tailEntry = entryFor(tail);
      const keepsTailFull = !!tailEntry && !tailEntry.local && list.length < templateBudget;
      return {
        middle: keepsTailFull
          ? list.slice(1)
          : (list.length > 2 ? list.slice(1, list.length - 1) : []),
        returnTemplate: tail,
        keepsTailFull,
      };
    },

    /**
     * The base a folded return slot actually starts from: the last base the
     * preceding executed days established, skipping flexible days (which stay
     * where the trip already is). With no authored day before it, the route's
     * first base. Never the static base of the template that happens to be
     * placeholder for the slot — that city may not have been reached at all.
     */
    foldBase(days) {
      let base = entries[0].base;
      for (const day of days || []) {
        const entry = entryByTitle.get(day.title);
        if (entry) base = entry.overnight;
      }
      return base;
    },

    /**
     * Make a folded travel day honest.
     *
     * The last (or first) day of a folded trip is a travel day with a short
     * activity slot. A remote excursion or a change of base cannot happen in
     * that slot and still get the traveller back to the overnight the day
     * promises, so the slot becomes local free time at the base the day is
     * really spent in — `baseOverride` for a return slot, whose city comes from
     * the days already placed, not from the placeholder template. The calendar
     * day, the travel wording and the home/in-transit overnight are all kept.
     */
    adaptFoldedDay(day, template, kind, baseOverride) {
      const entry = entryFor(template);
      if (!entry || entry.local) return day;
      const base = baseOverride || entry.base;
      const note = `A relaxed stretch based in ${base}; no day trip or change of base on a travel day.`;
      const timeline = (day.timeline || []).map((item) => {
        if (!item.time) return item;
        // The lunch note belongs to the template's own city, so it is replaced
        // with the base the day is actually spent in.
        if (item.slot === "Lunch") return { ...item, note: `A relaxed lunch in ${base}.` };
        return { ...item, name: localActivityLabel(item.slot, base), note };
      });
      return {
        ...day,
        title: kind === "return" ? `Free time in ${base}, then home` : `Free time in ${base}`,
        location: base,
        intensity: "Light",
        highlights:
          kind === "return"
            ? ["Free time", "Return begins", "Arrive home"]
            : ["Arrival", "Free time", "Evening at leisure"],
        optionalSwap: null,
        overnight: kind === "return" ? day.overnight : `Overnight in ${entry.overnight}.`,
        // The structured companion to that display string. A return slot ends in
        // transit or at home, so it confirms no place.
        overnightPlace: kind === "return" ? null : entry.overnight,
        timeline,
      };
    },

    /**
     * Give every day the city it is actually in.
     *
     * Route days take their authored city and overnight instead of the
     * catalogue title; the arrival and recovery day starts at the first base;
     * a flexible day inserted between two route days stays at the base the day
     * before it established. Travel days (in transit, home) are left alone.
     */
    applyBases(days) {
      let base = entries[0].base;
      return (days || []).map((day) => {
        const entry = entryByTitle.get(day.title);
        if (entry) {
          base = entry.overnight;
          return {
            ...day,
            location: entry.city,
            overnight: day.overnight === "Home" ? day.overnight : `Overnight in ${entry.overnight}.`,
            // The authored city slept in, as data rather than display prose.
            overnightPlace: day.overnight === "Home" ? null : entry.overnight,
          };
        }
        if (day.title === "Arrival & recovery" || day.flexible) {
          return { ...day, location: base, overnight: `Overnight in ${base}.`, overnightPlace: base };
        }
        return day;
      });
    },
  };
}