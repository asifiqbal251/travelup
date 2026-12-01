// Travel-estimate presentation on fresh classic curated trip results
// (standing rule 2, docs/adr/README.md).
//
// The reported defect: a Peru Combine trip built with no departure city expanded
// its outbound day and read "Estimated total journey: about 26.5 hours each way."
// TWICE — once in the timeline, once on the separate journey line — even though
// no origin was ever assessed. That figure is the conservative planning number
// used when the origin is unknown, not a route estimate, and it must not be
// presented as one.
//
// This file drives the REAL trip page (/trip, the fresh classic result) and its
// REAL TripView/DayCard itinerary in a DOM with real expansion clicks, then
// asserts on what the traveller sees. Only the network client is stubbed
// (classicHarness), so the shipped generator, storage and components all run.
//
// What it pins:
//   - unknown origin: no journey hours anywhere, including the timeline copy,
//     and the neutral "travel time depends on where you start" line instead;
//   - known origin: the estimate stays, at most once per card, and a Combine
//     trip whose first and last stops differ never claims "each way" symmetry;
//   - the day count, the retained leg allocation and the estimate-free
//     inter-stop connector card are all unchanged;
//   - a SAVED two-stop trip is not a fresh plan: its cards keep the journey
//     sentence exactly as stored, "each way" included;
//   - a Combine plan whose boundary legs are not BOTH assessed prints no
//     numeric estimate on either side.

import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import {
  classicHarness,
  clearStorage,
  loadClassicPlannerModule,
  resetLocation,
  teardown,
} from './helpers/domHarness.js';

// Blank origin: nothing typed, so nothing assessable.
const NO_ORIGIN = {
  residenceCountry: '',
  departureCity: '',
  citizenship: '',
  travelMonth: '4',
  travelDays: 14,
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
};

// A resolvable origin — the known-origin control.
const VANCOUVER = { departureCity: 'Vancouver', residenceCountry: 'Canada', citizenship: 'Canada' };

const UNKNOWN_LINE = 'Travel time depends on where you start.';

const dayTemplates = (name) =>
  Array.from({ length: 14 }, (_, i) => ({
    title: `${name} day ${i + 1}`,
    intensity: 'Moderate',
    interests: ['Food'],
    morning: `${name} morning ${i + 1}`,
    afternoon: `${name} afternoon ${i + 1}`,
    evening: `${name} evening ${i + 1}`,
  }));

const destination = (id, name, extra = {}) => ({
  id,
  name,
  country: 'Peru',
  region: 'South America',
  intro: `${name} intro text.`,
  min_days: 2,
  max_days: 14,
  budget_categories: ['Moderate'],
  climate_tags: ['Mild'],
  traveller_types: ['Solo'],
  best_for_summary: 'Cities and food',
  top_experiences: [`${name} experience one`],
  image_url: '',
  primary_interests: ['Food'],
  day_templates: dayTemplates(name),
  gateway_lat: -13.52,
  gateway_lng: -71.97,
  ...extra,
});

// The reported route shape: the opening stop yields no days, so it is dropped
// and its days are handed to the survivors — Cusco 9, Huaraz 5, 14 in total.
const LIMA = destination('lima', 'Lima', { day_templates: [] });
const CUSCO = destination('cusco', 'Cusco');
const HUARAZ = destination('huaraz', 'Huaraz');

const BY_ID = { lima: LIMA, cusco: CUSCO, huaraz: HUARAZ };

// The same two stops without usable gateway coordinates: assessPracticality()
// cannot resolve a distance for them, so they are not assessed legs even with a
// perfectly resolvable origin.
const CUSCO_NO_COORDS = destination('cusco', 'Cusco', { gateway_lat: undefined, gateway_lng: undefined });
const HUARAZ_NO_COORDS = destination('huaraz', 'Huaraz', { gateway_lat: undefined, gateway_lng: undefined });

// The proposal the /find Combine step leaves behind for the three stops.
const PERU_LEGS = [
  { destinationId: 'lima', days: 4 },
  { destinationId: 'cusco', days: 7 },
  { destinationId: 'huaraz', days: 3 },
];

let M;
let harness;

before(async () => {
  harness = classicHarness({ getDestination: (id) => BY_ID[id] });
  M = await loadClassicPlannerModule();
});

after(async () => {
  await teardown();
});

async function testingLibrary() {
  const rtl = await import('@testing-library/react');
  const userEvent = (await import('@testing-library/user-event')).default;
  return { ...rtl, userEvent };
}

/** Open the real /trip page. Pass `legs` for a Combine plan, or `single` for a
 * one-destination trip. */
async function openTrip({ prefs = NO_ORIGIN, legs = null, single = null }) {
  const { render, screen, cleanup, userEvent } = await testingLibrary();
  cleanup();
  resetLocation('/trip');
  clearStorage();
  M.setPrefs({ ...prefs });
  if (legs) {
    M.setMultiStopLegs(legs);
    M.setSelectedDestinationId(null);
  } else {
    M.clearMultiStopLegs();
    M.setSelectedDestinationId(single);
  }

  const el = M.React.createElement;
  render(
    el(M.AuthProvider, null,
      el(M.MemoryRouter, { initialEntries: ['/trip'] },
        el(M.Routes, null,
          el(M.Route, { path: '/trip', element: el(M.TripDetail) }),
          el(M.Route, { path: '/results', element: el('div', null, 'RESULTS-FALLBACK') }))))
  );
  await screen.findByRole('button', { name: 'Save itinerary' }, { timeout: 10000 });
  return { screen, user: userEvent.setup() };
}

/** The itinerary day headers, in page order. */
function dayHeaders() {
  return [...document.querySelectorAll('button')]
    .filter((b) => /View details|Hide details/.test(b.textContent) && /^Day \d/.test(b.textContent.trim()))
    .map((b) => ({ day: Number(b.textContent.trim().match(/^Day (\d+)/)[1]), text: b.textContent }));
}

/** Combine plans open on the first leg only; later legs are collapsed until the
 * traveller expands them, so their days are not in the DOM yet. */
async function expandAllLegs(user) {
  for (const button of [...document.querySelectorAll('button[aria-label$=" leg"]')]) {
    if (button.getAttribute('aria-expanded') === 'false') await user.click(button);
  }
}

/** Open one day the way a traveller does and return its card element (header and
 * expanded panel together — everything that card shows). */
async function openDay(user, dayNumber) {
  const header = dayHeaders().find((h) => h.day === dayNumber);
  assert.ok(header, `day ${dayNumber} must be on the page`);
  const row = document.getElementById(`day-${dayNumber}`);
  const toggle = [...row.querySelectorAll('button')].find((b) => /View details|Hide details/.test(b.textContent));
  assert.ok(toggle, `day ${dayNumber} must have a card toggle`);
  if (!/Hide details/.test(toggle.textContent)) await user.click(toggle);
  assert.ok(document.getElementById(`day-${dayNumber}-details`), `day ${dayNumber} must open`);
  return row;
}

const countOf = (haystack, needle) => haystack.split(needle).length - 1;

/** Seed one saved two-stop trip and open it on the real saved-trip page. It is
 * built here with a known origin, so its stored cards carry a numeric "each way"
 * estimate — the thing a saved trip must keep. Nothing about it is passed to the
 * page: SavedTripDetail reads the snapshot and nothing else. */
async function openSavedTwoStopTrip() {
  const { render, screen, cleanup, userEvent } = await testingLibrary();
  cleanup();
  resetLocation('/saved-trips');
  clearStorage();

  const prefs = { ...NO_ORIGIN, ...VANCOUVER };
  const itinerary = M.generateMultiDestItinerary(
    [{ destination: CUSCO, days: 9 }, { destination: HUARAZ, days: 5 }],
    prefs
  ).days;
  const snapshot = M.buildTripSnapshot({
    dest: CUSCO,
    prefs,
    fingerprint: 'saved-two-stop-control',
    itinerary,
    packingGroups: [],
    packingState: { checkedItemIds: [], customItems: [], removedItemIds: [] },
    travelFit: null,
    score: null,
    legs: [
      { destinationId: 'cusco', days: 9, name: 'Cusco', country: 'Peru' },
      { destinationId: 'huaraz', days: 5, name: 'Huaraz', country: 'Peru' },
    ],
  });
  const saved = M.saveNewTrip(snapshot);
  assert.ok(saved.ok, 'the seeded saved trip must store');

  const id = saved.value.id;
  resetLocation(`/saved-trips/${id}`);
  const el = M.React.createElement;
  render(
    el(M.AuthProvider, null,
      el(M.MemoryRouter, { initialEntries: [`/saved-trips/${id}`] },
        el(M.Routes, null,
          el(M.Route, { path: '/saved-trips/:savedTripId', element: el(M.SavedTripDetail) }),
          el(M.Route, { path: '/saved-trips', element: el('div', null, 'SAVED-TRIPS-LIST') }))))
  );
  await screen.findByRole('button', { name: /Delete saved trip/ }, { timeout: 10000 });
  return { screen, user: userEvent.setup() };
}

// ---- 1. The reported repro: Peru Combine, 14 days, no departure city ----

test('Peru Combine 14 days, no origin: 14 days, Cusco 9 and Huaraz 5 retained, and no journey hours anywhere', async () => {
  const { user } = await openTrip({ legs: PERU_LEGS });
  await expandAllLegs(user);

  // The plan itself is unchanged: 14 calendar days, the opening stop dropped,
  // the survivors at the day counts the generator assigns them.
  const headers = dayHeaders();
  assert.equal(headers.length, 14, 'the itinerary must still show 14 calendar days');
  const page = document.body.textContent;
  assert.ok(page.includes('· 9d'), 'Cusco must keep its 9 days');
  assert.ok(page.includes('· 5d'), 'Huaraz must keep its 5 days');
  assert.equal(page.includes('Lima · '), false, 'the stop that yielded no days is not part of the route');

  // The defect: the unknown-origin planning figure, printed as a route estimate,
  // twice, on the outbound day.
  const outbound = await openDay(user, 1);
  assert.equal(outbound.textContent.includes('Estimated total journey'), false, 'the outbound card must not present a journey estimate');
  assert.equal(/hours/i.test(outbound.textContent), false, `no journey hours may be rendered: ${JSON.stringify(outbound.textContent)}`);
  assert.ok(outbound.textContent.includes(UNKNOWN_LINE), 'the neutral origin line replaces it');

  // …and on the return day, which carries the same kind of estimate.
  const returnDay = await openDay(user, 14);
  assert.equal(/hours/i.test(returnDay.textContent), false, `no journey hours may be rendered: ${JSON.stringify(returnDay.textContent)}`);
  assert.ok(returnDay.textContent.includes(UNKNOWN_LINE), 'the return card states the same neutral line');

  // Nothing anywhere else on the page claims a duration either.
  assert.equal(document.body.textContent.includes('each way'), false, 'no card may claim an each-way time');
});

test('Peru Combine 14 days, no origin: the inter-stop connector card is unchanged', async () => {
  const { user } = await openTrip({ legs: PERU_LEGS });

  // Cusco's 9 days end with the transfer day into Huaraz, day 9.
  const transfer = await openDay(user, 9);
  const transferText = transfer.textContent;
  assert.ok(transferText.includes('Cusco → Huaraz'), 'the connector still names its two stops');
  assert.ok(transferText.includes('Check transport options'), 'the connector still asks the traveller to check transport');
  assert.ok(
    transferText.includes('Confirm the route, any connections and travel time before booking.'),
    'the connector guidance is unchanged'
  );
  const panel = document.getElementById('day-9-details').textContent;
  assert.equal(/\d/.test(panel), false, `the connector must carry no number: ${JSON.stringify(panel)}`);
});

// ---- 2. Known-origin control: the estimate stays, once, and honestly ----

test('Peru Combine 14 days, known origin: one truthful estimate per card, with no each-way claim across different endpoints', async () => {
  const { user } = await openTrip({ prefs: { ...NO_ORIGIN, ...VANCOUVER }, legs: PERU_LEGS });
  await expandAllLegs(user);

  assert.equal(dayHeaders().length, 14, 'the day count is unchanged with a known origin');

  for (const dayNumber of [1, 14]) {
    const card = (await openDay(user, dayNumber)).textContent;
    assert.equal(
      countOf(card, 'Estimated total journey'),
      1,
      `day ${dayNumber} must state the estimate exactly once, not once per render site`
    );
    assert.equal(countOf(card, 'hours'), 1, `day ${dayNumber} must not repeat the hours line`);
    assert.equal(/each way/i.test(card), false, 'a trip that starts and ends at different stops makes two different journeys');
    assert.match(card, /Estimated total journey: about [\d.]+ hours\./, 'the estimate is kept, in one direction');
    assert.equal(card.includes(UNKNOWN_LINE), false, 'a known origin needs no origin prompt');
  }

  assert.equal(document.body.textContent.includes('each way'), false);
});

// ---- 3. Combine collapsing to one surviving destination ----

test('Combine collapsing to one stop, no origin: still no journey hours, and the neutral line still appears', async () => {
  const { user } = await openTrip({ legs: [{ destinationId: 'cusco', days: 9 }, { destinationId: 'lima', days: 5 }] });

  const headers = dayHeaders();
  assert.equal(headers.length, 14, 'the surviving stop still takes the whole trip length');
  const page = document.body.textContent;
  assert.ok(page.includes('Cusco'), 'the surviving stop is on the page');
  assert.equal(page.includes('Cusco → Lima'), false, 'the dropped stop has no leg and no connector day');

  const outbound = await openDay(user, 1);
  assert.equal(/hours/i.test(outbound.textContent), false, `no journey hours may be rendered: ${JSON.stringify(outbound.textContent)}`);
  assert.ok(outbound.textContent.includes(UNKNOWN_LINE), 'the neutral origin line is shown even with no Travel Fit card');
  assert.equal(page.includes('each way'), false);
});

// ---- 4. A single-destination classic result with no origin ----

test('Single destination, no origin: no journey hours on any card, and one neutral line in Travel Fit', async () => {
  const { user } = await openTrip({ single: 'cusco' });

  const page = document.body.textContent;
  assert.equal(page.includes('Estimated total journey'), false, 'no journey estimate may be presented without an origin');
  assert.equal(page.includes('each way'), false, 'and no each-way claim either');
  assert.equal(countOf(page, UNKNOWN_LINE), 1, 'Travel Fit states the origin line once for the whole plan');

  const outbound = await openDay(user, 1);
  assert.equal(/hours/i.test(outbound.textContent), false, `no journey hours may be rendered: ${JSON.stringify(outbound.textContent)}`);
  assert.equal(outbound.textContent.includes(UNKNOWN_LINE), false, 'the card does not repeat what Travel Fit already says');
});

// ---- 5. The fresh-only boundary: a saved two-stop trip is not a fresh plan ----
//
// SavedTripDetail renders a stored snapshot: it passes the saved legs but no
// origin state, because there is no origin left to assess. Nothing on that page
// may be recomputed or rewritten, so its cards keep the sentence exactly as it
// was saved — "each way" included — even where the two stops differ. The
// asymmetry correction belongs to freshly generated plans only.

test('a saved two-stop trip renders its stored journey sentence unchanged', async () => {
  const { user } = await openSavedTwoStopTrip();

  const page = document.body.textContent;
  assert.ok(page.includes('Cusco'), 'the saved route still shows its first stop');
  assert.ok(page.includes('Huaraz'), 'and its second');

  await expandAllLegs(user);
  const outbound = await openDay(user, 1);
  const outboundText = outbound.textContent;
  assert.match(
    outboundText,
    /hours each way/,
    `the stored estimate renders exactly as saved: ${JSON.stringify(outboundText)}`
  );
  assert.equal(
    countOf(document.body.textContent, 'each way') >= 1,
    true,
    'the saved page keeps the stored wording rather than rewriting it'
  );
});

// ---- 6. A Combine plan whose boundary legs are not BOTH assessed ----
//
// assessPracticality().known depends on the origin AND that destination's own
// coordinates, while the outbound and return days come from different retained
// legs. A known first stop cannot vouch for a last stop with no usable
// coordinates (nor the reverse), so neither side may print a numeric estimate.

test('Combine with only one assessed boundary leg: no journey hours on either side', async () => {
  const cases = [
    { label: 'known first, unassessed last', stops: { cusco: CUSCO, huaraz: HUARAZ_NO_COORDS } },
    { label: 'unassessed first, known last', stops: { cusco: CUSCO_NO_COORDS, huaraz: HUARAZ } },
  ];

  for (const c of cases) {
    harness.getDestination = (id) => c.stops[id] || BY_ID[id];
    const { user } = await openTrip({
      prefs: { ...NO_ORIGIN, ...VANCOUVER },
      legs: [{ destinationId: 'cusco', days: 9 }, { destinationId: 'huaraz', days: 5 }],
    });
    await expandAllLegs(user);

    assert.equal(dayHeaders().length, 14, `${c.label}: the day count is unchanged`);
    assert.equal(
      document.body.textContent.includes('each way'),
      false,
      `${c.label}: no card may claim an each-way time`
    );

    const outbound = await openDay(user, 1);
    assert.equal(
      /hours/i.test(outbound.textContent),
      false,
      `${c.label}: the outbound card prints no hours: ${JSON.stringify(outbound.textContent)}`
    );
    assert.ok(outbound.textContent.includes(UNKNOWN_LINE), `${c.label}: the outbound card states the neutral line`);

    const returnDay = await openDay(user, 14);
    assert.equal(
      /hours/i.test(returnDay.textContent),
      false,
      `${c.label}: the return card prints no hours: ${JSON.stringify(returnDay.textContent)}`
    );
    assert.ok(returnDay.textContent.includes(UNKNOWN_LINE), `${c.label}: the return card states the neutral line`);
  }

  harness.getDestination = (id) => BY_ID[id];
});