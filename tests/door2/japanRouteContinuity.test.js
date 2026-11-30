// Japan route continuity — unit and matrix checks for the classic single-entry
// itinerary (src/lib/japanRoute.js applied through generateItinerary).
//
// The repro these pin, read-only on the record itself: "Tokyo & Kyoto, Japan"
// is one catalogue record covering several cities, its templates carry no place
// metadata, so a 7-day trip ranks Himeji & Kobe into the plan and shows "Return
// to Osaka" without Osaka ever being established, and every day's overnight is
// the catalogue title. With the route, the reviewed sequence fixes order, base
// and overnight; without it (Combine, every other destination) nothing changes.
//
// The real DOM flow is flowJapanRoute.test.js — standing rule 2 needs both.

import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import { loadClassicPlannerModule, teardown } from './helpers/domHarness.js';
import { JAPAN_ID, JAPAN_TEMPLATES, japanDestination, sameNameOtherRecord } from './fixtures/japanRoute.js';

let M;

before(async () => {
  M = await loadClassicPlannerModule();
});

after(async () => {
  await teardown();
});

// April, solo, Balanced — the brief's repro prefs. These interests are what
// rank Himeji & Kobe into the default short-trip selection, which is the bug.
const prefs = (over = {}) => ({
  residenceCountry: '',
  departureCity: '',
  citizenship: '',
  travelScope: 'both',
  travelMonth: '4',
  travelDays: 7,
  travellerType: 'Solo',
  budget: 'Moderate',
  interests: ['History and culture', 'Cities', 'Food'],
  climate: [],
  pace: 'Balanced',
  activity: 'Moderate',
  dietary: 'None',
  dietaryOther: '',
  visitedCountries: [],
  excludedDestinations: [],
  ...over,
});

const BLANK = {};
const VANCOUVER = { departureCity: 'Vancouver', residenceCountry: 'Canada', citizenship: 'Canada' };
const TOKYO = { departureCity: 'Tokyo', residenceCountry: 'Canada', citizenship: 'Canada' };
// A ~6h flight: the medium tier, which keeps a dedicated outbound day.
const BANGKOK = { departureCity: 'Bangkok', residenceCountry: 'Canada', citizenship: 'Canada' };

/** The activity slots of a day (the travel wording around them excluded). */
const activitySlotNames = (day) =>
  (day.timeline || [])
    .filter((i) => ['Morning', 'Late morning', 'Afternoon', 'Evening'].includes(i.slot))
    .map((i) => i.name);

const REVIEWED_TITLES = [
  'Asakusa & the old city',
  'Meiji Shrine, Harajuku & Shibuya',
  'Day trip to Nikko',
  'Hakone & Mt Fuji views',
  'Bullet train to Kyoto & Gion',
  'Arashiyama bamboo & temples',
  'Fushimi Inari & Nara',
  'Kyoto to Osaka',
  'Himeji & Kobe day trip',
];

const ROUTE_CITIES = /^Overnight in (Tokyo|Hakone|Kyoto|Osaka)\.$/;

/** Generate through the real generator with the real route for the fixture. */
function build({ days, origin = BLANK, dest = japanDestination() }) {
  return M.generateItinerary(dest, prefs({ travelDays: days, ...origin }), M.resolveJapanRoute(dest));
}

const destinationDays = (days) => days.filter((d) => d.isTravel === false);
const citiesOf = (days) => destinationDays(days).map((d) => d.location);
const titlesOf = (days) => destinationDays(days).map((d) => d.title);

/** Every day that is not a travel day must name a real city to sleep in. The
 * final day of a folded trip is an activity day that still ends at home. */
function assertOvernightsArePlaces(days) {
  days.forEach((day, index) => {
    if (day.isTravel) return;
    if (day.overnight === 'Home') {
      assert.equal(index, days.length - 1, `only the final day may end at home, but "${day.title}" is day ${index + 1}`);
      return;
    }
    assert.match(day.overnight, ROUTE_CITIES, `"${day.title}" must name its own overnight, got "${day.overnight}"`);
    assert.equal(day.overnight.includes('Tokyo & Kyoto, Japan'), false, `"${day.title}" must not use the catalogue title as its overnight`);
  });
}

/** No scheduled outing may appear before the base it leaves from exists. */
function assertRouteContinuity(days) {
  const titles = days.map((d) => d.title);
  const osakaEstablished = titles.indexOf('Kyoto to Osaka');
  const himeji = titles.indexOf('Himeji & Kobe day trip');
  if (himeji >= 0) {
    assert.ok(osakaEstablished >= 0, 'Himeji & Kobe must never be scheduled before Osaka exists');
    assert.ok(osakaEstablished < himeji, 'Kyoto to Osaka must come before the Himeji & Kobe day trip');
  }
  const kyotoEstablished = titles.indexOf('Bullet train to Kyoto & Gion');
  const kyotoDays = ['Arashiyama bamboo & temples', 'Fushimi Inari & Nara'];
  for (const t of kyotoDays) {
    const at = titles.indexOf(t);
    if (at >= 0) assert.ok(kyotoEstablished >= 0 && kyotoEstablished < at, `${t} must come after the move to Kyoto`);
  }
  const hakone = titles.indexOf('Hakone & Mt Fuji views');
  if (hakone >= 0) assert.ok(titles.indexOf('Asakusa & the old city') < hakone, 'Hakone must follow the Tokyo days');
}

test('the route binds the reviewed sequence to the record, and fails closed on title drift', () => {
  const route = M.resolveJapanRoute(japanDestination());
  assert.ok(route, 'the live record must resolve');
  assert.deepEqual(route.ordered.map((t) => t.title), REVIEWED_TITLES);
  assert.equal(route.firstBase, 'Tokyo');

  // A single drifted title takes the whole route out — no half-applied metadata.
  const drifted = japanDestination({
    day_templates: JAPAN_TEMPLATES.map((t) => (t.title === 'Kyoto to Osaka' ? { ...t, title: 'Osaka transfer' } : t)),
  });
  assert.equal(M.resolveJapanRoute(drifted), null, 'a missing reviewed title must fail the route closed');

  // Same name, different record: never this route.
  assert.equal(M.resolveJapanRoute(sameNameOtherRecord()), null);
  assert.equal(M.resolveJapanRoute({ ...japanDestination(), id: `${JAPAN_ID}-copy` }), null);
});

test('the route is opt-in: without it the default generator is unchanged and still shows the unestablished Osaka text', () => {
  const legacy = M.generateItinerary(japanDestination(), prefs({ travelDays: 7 }));
  assert.deepEqual(titlesOf(legacy), ['Asakusa & the old city', 'Meiji Shrine, Harajuku & Shibuya', 'Himeji & Kobe day trip']);
  assert.ok(JSON.stringify(legacy).includes('Return to Osaka'), 'the default selection still shows the Osaka return it never established');
  assert.ok(legacy.some((d) => d.overnight === 'Overnight in Tokyo & Kyoto, Japan.'), 'and still labels days with the catalogue title');
});

test('blank origin: 7 / 9 / 10 / 14 days keep their destination-day counts (3 / 5 / 6 / 10)', () => {
  const expected = [[7, 3], [9, 5], [10, 6], [14, 10]];
  for (const [days, count] of expected) {
    const itinerary = build({ days });
    assert.equal(itinerary.length, days, `${days} calendar days must be preserved`);
    assert.equal(destinationDays(itinerary).length, count, `${days} days must keep ${count} destination days`);
    assertOvernightsArePlaces(itinerary);
    assertRouteContinuity(itinerary);
  }
});

test('blank origin 7: Tokyo days including Nikko, no Osaka anywhere in the plan', () => {
  const itinerary = build({ days: 7 });
  assert.deepEqual(titlesOf(itinerary), ['Asakusa & the old city', 'Meiji Shrine, Harajuku & Shibuya', 'Day trip to Nikko']);
  assert.deepEqual(citiesOf(itinerary), ['Tokyo', 'Tokyo', 'Tokyo']);
  assert.equal(JSON.stringify(itinerary).includes('Osaka'), false, 'no Osaka text may reach a 7-day plan');
  assert.equal(JSON.stringify(itinerary).includes('Swap for'), false, 'no swap may be offered when no same-base alternative exists');
});

test('blank origin 9 and 10: Tokyo, then Hakone, then Kyoto', () => {
  const nine = build({ days: 9 });
  assert.deepEqual(titlesOf(nine), REVIEWED_TITLES.slice(0, 5));
  assert.deepEqual(citiesOf(nine), ['Tokyo', 'Tokyo', 'Tokyo', 'Hakone', 'Kyoto']);
  assert.equal(JSON.stringify(nine).includes('Osaka'), false);

  const ten = build({ days: 10 });
  assert.equal(destinationDays(ten).length, 6);
  // The inserted flexible day sits between two Tokyo days and stays in Tokyo.
  assert.deepEqual(citiesOf(ten), ['Tokyo', 'Tokyo', 'Tokyo', 'Tokyo', 'Hakone', 'Kyoto']);
  assert.equal(destinationDays(ten)[2].title, 'Flexible day');
  assert.equal(destinationDays(ten)[2].overnight, 'Overnight in Tokyo.');
  assert.equal(JSON.stringify(ten).includes('Osaka'), false);
});

test('blank origin 14: Osaka is established before Himeji & Kobe, and the flexible day stays after Hakone', () => {
  const itinerary = build({ days: 14 });
  assert.deepEqual(titlesOf(itinerary), [
    'Asakusa & the old city',
    'Meiji Shrine, Harajuku & Shibuya',
    'Day trip to Nikko',
    'Hakone & Mt Fuji views',
    'Flexible day',
    'Bullet train to Kyoto & Gion',
    'Arashiyama bamboo & temples',
    'Fushimi Inari & Nara',
    'Kyoto to Osaka',
    'Himeji & Kobe day trip',
  ]);
  assert.deepEqual(citiesOf(itinerary), [
    'Tokyo', 'Tokyo', 'Tokyo', 'Hakone', 'Hakone',
    'Kyoto', 'Kyoto', 'Kyoto', 'Osaka', 'Osaka',
  ]);
  const flexible = destinationDays(itinerary).find((d) => d.title === 'Flexible day');
  assert.equal(flexible.overnight, 'Overnight in Hakone.', 'a flexible day stays at the most recently established base');
  assert.equal(destinationDays(itinerary)[8].title, 'Kyoto to Osaka');
  assert.equal(destinationDays(itinerary)[9].overnight, 'Overnight in Osaka.');
  assertRouteContinuity(itinerary);
});

test('Vancouver origin reaches the same reviewed route and the same counts', () => {
  const expected = [[7, 3], [9, 5], [10, 6], [14, 10]];
  for (const [days, count] of expected) {
    const itinerary = build({ days, origin: VANCOUVER });
    assert.equal(itinerary.length, days);
    assert.equal(destinationDays(itinerary).length, count);
    assert.deepEqual(titlesOf(itinerary), titlesOf(build({ days })), `${days} days must not depend on the origin`);
    assertOvernightsArePlaces(itinerary);
    assertRouteContinuity(itinerary);
  }
  // Arrival recovery starts in Tokyo; the terminal days keep in-transit/home wording.
  const itinerary = build({ days: 9, origin: VANCOUVER });
  assert.equal(itinerary[1].title, 'Arrival & recovery');
  assert.equal(itinerary[1].overnight, 'Overnight in Tokyo.');
  assert.equal(itinerary[0].overnight, 'Overnight in transit.');
  assert.equal(itinerary[itinerary.length - 2].overnight, 'Overnight in transit.');
  assert.equal(itinerary[itinerary.length - 1].overnight, 'Arrive home in Vancouver.');
});

test('Tokyo departure (folded travel): a short trip has no orphan and no base-changing return slot', () => {
  const short = build({ days: 3, origin: TOKYO });
  assert.equal(short.length, 3, 'the folded trip keeps its calendar days');
  assert.deepEqual(short.map((d) => d.title), ['Asakusa & the old city', 'Meiji Shrine, Harajuku & Shibuya', 'Free time in Tokyo, then home']);
  assert.equal(JSON.stringify(short).includes('Himeji'), false, 'no orphan Himeji & Kobe day');
  assert.equal(JSON.stringify(short).includes('Osaka'), false, 'no Osaka text');
  assert.equal(short[2].overnight, 'Home', 'the last day still ends at home');
  assert.equal(short[2].location, 'Tokyo', 'the truncated slot is spent at the established base');
  assert.match(JSON.stringify(short[2].timeline), /Free time in Tokyo/, 'the slot becomes local free time');
  assert.match(JSON.stringify(short[2].timeline), /Arrive home/, 'the return travel wording is kept');
  assertOvernightsArePlaces(short);
});

// 5 days: day 4 ends in Hakone, so the truncated final period must start there.
// It used to read "Free time in Tokyo, then home" because the slot took the
// static base of the Kyoto template it displaced, a city the trip never reached.
test('Tokyo departure, 5 days: the return slot keeps the base the trip actually ended in', () => {
  const five = build({ days: 5, origin: TOKYO });
  assert.equal(five.length, 5, 'the folded trip keeps its calendar days');
  assert.equal(five[3].title, 'Hakone & Mt Fuji views');
  assert.equal(five[3].overnight, 'Overnight in Hakone.');

  const last = five[4];
  assert.equal(last.title, 'Free time in Hakone, then home');
  assert.equal(last.location, 'Hakone', 'the final period is spent where the trip ended');
  assert.equal(last.overnight, 'Home', 'and still ends at home');

  const slots = activitySlotNames(last);
  assert.ok(slots.length > 0, 'the day still carries its activity slots');
  for (const name of slots) {
    assert.match(name, /Hakone/, `the travel-day activity is spent in Hakone, got "${name}"`);
    assert.equal(name.includes('Tokyo'), false, 'no Tokyo time slots once the trip has left');
  }
  const shown = JSON.stringify(last);
  assert.match(shown, /Head to airport or station/, 'the ordinary home-return detail is kept');
  assert.match(shown, /Return to Tokyo/, 'home is still Tokyo — no transit invented before the return');
  assert.equal(JSON.stringify(five).includes('Free time in Tokyo'), false);
  assertOvernightsArePlaces(five);
});

// 12 and 14 days: the reviewed sequence is shorter than the day budget, so the
// day trip is no longer spent as the return placeholder. It keeps a full day
// after the Osaka move, and simple local time fills the actual return slot.
test('Tokyo departure, 12 and 14 days: Osaka, then a full Himeji & Kobe day, then a local return slot', () => {
  for (const days of [12, 14]) {
    const itinerary = build({ days, origin: TOKYO });
    assert.equal(itinerary.length, days, 'the folded trip keeps its calendar days');

    const titles = itinerary.map((d) => d.title);
    const osakaMove = titles.indexOf('Kyoto to Osaka');
    const himeji = titles.indexOf('Himeji & Kobe day trip');
    assert.ok(osakaMove >= 0, `${days} days: the trip must establish Osaka`);
    assert.ok(himeji > osakaMove, `${days} days: the excursion keeps a full day after the Osaka move`);

    const excursion = itinerary[himeji];
    assert.equal(excursion.isTravel, false, 'the excursion is a full day, not a travel slot');
    assert.equal(excursion.overnight, 'Overnight in Osaka.');
    assert.match(JSON.stringify(excursion.timeline), /Himeji Castle/, 'its own content is intact');

    const last = itinerary[itinerary.length - 1];
    assert.equal(last.title, 'Free time in Osaka, then home');
    assert.equal(last.location, 'Osaka', 'the return slot starts where the trip actually is');
    assert.equal(last.overnight, 'Home', 'and still ends at home');
    assert.match(JSON.stringify(last.timeline), /Head to airport or station/, 'the ordinary home-return detail is kept');
    assert.equal(JSON.stringify(last.timeline).includes('Himeji'), false, 'the slot itself carries no excursion');

    assertOvernightsArePlaces(itinerary);
    // Every scheduled day keeps a real base and a real overnight.
    assertRouteContinuity(itinerary);
  }
});

test('a same-day outbound arrival sleeps at the base, not at the catalogue label', () => {
  const itinerary = build({ days: 12, origin: BANGKOK });
  assert.match(itinerary[0].title, /^Outbound: Bangkok/, 'this origin keeps a dedicated outbound day');
  assert.equal(itinerary[0].overnight, 'Overnight in Tokyo.', 'the arrival night is the route\u2019s first base');
  assert.equal(JSON.stringify(itinerary).includes('Tokyo & Kyoto area'), false, 'the catalogue label is never an overnight');
  assert.equal(itinerary[itinerary.length - 1].overnight, 'Arrive home in Bangkok.');
});

test('folded travel slots never offer a whole-day swap', () => {
  // 6 days ends on a Kyoto-base day that has a same-base alternative (Fushimi
  // Inari & Nara, a Nara day trip) — which cannot happen on a departure day.
  const six = build({ days: 6, origin: TOKYO });
  assert.equal(six[six.length - 1].title, 'Arashiyama bamboo & temples');
  assert.equal(six[six.length - 1].optionalSwap, null, 'no excursion swap on a travel slot');
  assert.equal(JSON.stringify(six).includes('Swap for'), false);

  // The rule itself still stands — only the travel slot declines to use it.
  const route = M.resolveJapanRoute(japanDestination());
  const sixSelected = route.ordered.slice(0, 6);
  assert.match(
    route.swapText(route.ordered[5], sixSelected),
    /Fushimi Inari & Nara/,
    'a same-base alternative is still a fair swap on a full day'
  );

  for (const days of [3, 5, 12, 14]) {
    const itinerary = build({ days, origin: TOKYO });
    assert.equal(itinerary[0].optionalSwap, null, `${days} days: no swap on the arrival slot`);
    assert.equal(itinerary[itinerary.length - 1].optionalSwap, null, `${days} days: no swap on the return slot`);
  }
});

test('swap gating: only a same-base authored alternative is ever offered', () => {
  const route = M.resolveJapanRoute(japanDestination());
  const [asakusa, meiji, nikko, hakone, , arashiyama, , , himeji] = route.ordered;

  assert.match(route.swapText(asakusa, [asakusa]), /Swap for “Meiji Shrine, Harajuku & Shibuya”/);
  assert.match(route.swapText(asakusa, [asakusa, meiji]), /Day trip to Nikko/);
  assert.equal(route.swapText(asakusa, [asakusa, meiji, nikko]), null, 'nothing left in Tokyo to swap to');
  assert.equal(route.swapText(hakone, [asakusa]), null, 'a day that changes base is never offered as a swap');
  assert.equal(route.swapText(route.ordered[4], [asakusa]), null, 'the move to Kyoto is never a swap');
  assert.equal(route.swapText(route.ordered[7], [asakusa]), null, 'the move to Osaka is never a swap');
  assert.equal(route.swapText(himeji, [asakusa]), null, 'no other authored day shares the Osaka base');
  assert.match(route.swapText(arashiyama, []), /Fushimi Inari & Nara/, 'another Kyoto-base day that returns to Kyoto is a fair swap');
});

test('a same-named record with a different id, Peru and India all keep the default generator exactly', () => {
  const synthetic = (id, name, country, region, coords) => ({
    id, name, country, region, ...coords,
    internal_access_penalty: 1, min_days: 3, max_days: 14,
    primary_interests: ['Food'],
    day_templates: [1, 2, 3, 4, 5, 6, 7].map((n) => ({
      title: `${name} day ${n}`, intensity: 'Moderate', interests: ['Food'],
      morning: `Morning ${n}`, afternoon: `Afternoon ${n}`, evening: `Evening ${n}`, food_note: `Food ${n}`,
    })),
  });

  const others = [
    sameNameOtherRecord(),
    synthetic('peru', 'Peru', 'Peru', 'South America', { gateway_lat: -13.53, gateway_lng: -71.97 }),
    synthetic('india', 'India', 'India', 'South Asia', { gateway_lat: 28.61, gateway_lng: 77.21 }),
  ];

  for (const dest of others) {
    assert.equal(M.resolveJapanRoute(dest), null, `${dest.name} (${dest.id}) must not carry the Japan route`);
    for (const days of [7, 10, 14]) {
      const plain = M.generateItinerary(dest, prefs({ travelDays: days }));
      const routed = M.generateItinerary(dest, prefs({ travelDays: days }), M.resolveJapanRoute(dest));
      assert.deepEqual(routed, plain, `${dest.name} at ${days} days must generate identically`);
    }
  }
});