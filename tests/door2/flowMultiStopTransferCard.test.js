import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';

// Standing rule 2 (docs/adr/README.md) for removing the unsupported estimates
// from the classic /find Combine transfer cards.
//
// This is the completion gate: it runs the REAL stitched generator
// (src/lib/multiDestItinerary.js) and feeds its output to the REAL TripView
// (src/components/TripView.jsx) in a DOM, clicks the transfer day open with a
// real click, and asserts on what the traveller sees.
//
// What it pins, for a generic inter-stop stitch:
//   - the card is headed by a plain "From → To", not an estimate;
//   - the expanded card carries one untimed "Check transport options" item with
//     the route/connection/travel-time guidance;
//   - no numeric duration and no mode appears anywhere in that card — with
//     gateway coordinates present OR absent, since neither establishes a route,
//     a direct service or an arrival time;
//   - the day is still a travel day, still the leg boundary, still overnight at
//     the arrival stop, still tagged with its leg, and the day accounting and
//     the time-at-destination count are unchanged;
//   - the day marker is mode-neutral, while other travel days keep the plane.
//
// Only the network client and the SDK's axios client are stubbed by
// loadClassicPlannerModule; the generator, TripView, DayCard and the storage
// module are the shipped ones.

import {
  classicHarness,
  clearStorage,
  loadClassicPlannerModule,
  resetLocation,
  teardown,
} from './helpers/domHarness.js';

const PREFS = {
  residenceCountry: 'Canada', departureCity: 'Testville', citizenship: 'Canada',
  travelMonth: 4, travelDays: 14, travellerType: 'solo', budget: 'mid',
  interests: ['Food', 'Nature'], climate: ['Warm'], pace: 'Balanced',
  activity: 'Moderate', dietary: 'None', dietaryOther: '',
};

// Enough authored days for the generator to build a full leg; without
// day_templates generateItinerary returns [] and the leg is dropped.
const dayTemplates = (name) => Array.from({ length: 14 }, (_, i) => ({
  title: `${name} day ${i + 1}`,
  intensity: 'Moderate',
  interests: ['Food'],
  morning: `${name} morning ${i + 1}`,
  afternoon: `${name} afternoon ${i + 1}`,
  evening: `${name} evening ${i + 1}`,
}));

const destination = (id, name, extra = {}) => ({
  id, name, country: 'Peru', region: 'Test Region',
  intro: `${name} intro text.`, min_days: 2, max_days: 14,
  budget_categories: ['mid'], climate_tags: ['Warm'], traveller_types: ['solo'],
  best_for_summary: '', top_experiences: [`${name} experience one`], image_url: '',
  primary_interests: ['Food'], day_templates: dayTemplates(name),
  ...extra,
});

// The reported Peru route shape: Lima dropped, Cusco then Huaraz built.
const LIMA = destination('lima', 'Lima', { gateway_lat: -12.02, gateway_lng: -77.11 });
const CUSCO = destination('cusco', 'Cusco', { gateway_lat: -13.52, gateway_lng: -71.97 });
const HUARAZ = destination('huaraz', 'Huaraz', { gateway_lat: -9.53, gateway_lng: -77.53 });

// The same stops with no gateway coordinates at all: the generator must behave
// identically, because it no longer derives anything from coordinates.
const LIMA_NO_COORDS = destination('lima', 'Lima');
const CUSCO_NO_COORDS = destination('cusco', 'Cusco');
const HUARAZ_NO_COORDS = destination('huaraz', 'Huaraz');

// A generic stitch must never assert a mode or a duration.
const MODE_WORDS = /\bflight\b|\bfly\b|\boverland\b|\btrain\b|\bbus\b|\bdrive\b|\bferry\b|\bshuttle\b/i;
const DURATION_WORDS = /\bhr\b|\bhrs\b|\bhour\b|\bhours\b|\bmin\b|\bmins\b|\bminutes\b/i;
const DIGITS = /\d/;

const GUIDANCE = 'Confirm the route, any connections and travel time before booking.';

let M;
let harness;

before(async () => {
  harness = classicHarness({ destinations: [LIMA, CUSCO, HUARAZ, LIMA_NO_COORDS, CUSCO_NO_COORDS, HUARAZ_NO_COORDS] });
  M = await loadClassicPlannerModule();
});

after(async () => {
  await teardown();
});

/** Run the real generator for a route and return its stitched output. */
function buildRoute(legs, prefs = PREFS) {
  return M.generateMultiDestItinerary(legs, prefs);
}

/** The transfer days, in route order. */
function transferDays(days) {
  return days.filter((d) => d.isTransitBoundary);
}

/** Every string a traveller could read on a transfer day's card. */
function readableStrings(day) {
  return [
    day.title,
    ...(day.timeline || []).flatMap((e) => [e.slot, e.name, e.note, e.duration]),
  ].filter((s) => typeof s === 'string' && s.length > 0);
}

/** Assert one transfer day is the estimate-free card the brief specifies. */
function assertTransferDay(day, fromDest, toDest) {
  // From → to heading, and nothing else on the title line.
  assert.equal(day.title, `${fromDest.name} → ${toDest.name}`, 'the transfer day is headed by from → to');

  // Preserved day structure.
  assert.equal(day.isTravel, true, 'a transfer day stays a travel day');
  assert.equal(day.isTransitBoundary, true, 'a transfer day stays the leg boundary');
  assert.equal(day.legDestinationId, toDest.id, 'the transfer day stays associated with the arrival leg');
  assert.equal(day.overnight, toDest.name, 'overnight stays at the arrival stop');
  assert.equal(day.label, 'Travel day', 'the travel-day label is unchanged');

  // One untimed item with the verification guidance.
  assert.equal(day.timeline.length, 1, 'the expanded card carries exactly one item');
  const [item] = day.timeline;
  assert.equal(item.time, null, 'the item is untimed');
  assert.equal(item.name, 'Check transport options');
  assert.equal(item.note, GUIDANCE);

  // No unsupported estimate, mode or direct-service claim.
  for (const s of readableStrings(day)) {
    assert.equal(MODE_WORDS.test(s), false, `no mode may be named: ${JSON.stringify(s)}`);
    assert.equal(DURATION_WORDS.test(s), false, `no duration wording may appear: ${JSON.stringify(s)}`);
    assert.equal(DIGITS.test(s), false, `no numeric estimate may appear: ${JSON.stringify(s)}`);
  }

  // The estimate-only fields are gone, not merely unrendered.
  for (const key of ['transitKm', 'transitHours', 'transitMode', 'description', 'events']) {
    assert.equal(Object.prototype.hasOwnProperty.call(day, key), false, `${key} must not be produced`);
  }
}

/** Assert the stitched day accounting is exactly what it was. */
function assertAccounting(result, legs) {
  const total = legs.reduce((n, l) => n + l.days, 0);
  assert.equal(result.days.length, total, 'the itinerary is still exactly the requested number of days');
  assert.equal(
    result.legDays.reduce((n, l) => n + l.days, 0),
    result.days.length,
    'leg day counts still add up to the itinerary length'
  );
  assert.equal(
    transferDays(result.days).length,
    Math.max(result.legDays.length - 1, 0),
    'one transfer day per seam between built legs'
  );
  // Sequential renumbering still holds across the stitch.
  assert.deepEqual(result.days.map((d) => d.day), result.days.map((_, i) => i + 1));
}

test('generator (coordinates present): a Peru-shape stitch carries from → to and no estimate', () => {
  const legs = [
    { destination: LIMA, days: 4 },
    { destination: CUSCO, days: 6 },
    { destination: HUARAZ, days: 4 },
  ];
  const result = buildRoute(legs);

  assert.ok(result.legDays.length >= 2, `need at least two built legs, got ${result.legDays.length}`);
  assertAccounting(result, legs);

  const byId = { lima: LIMA, cusco: CUSCO, huaraz: HUARAZ };
  const transfers = transferDays(result.days);
  assert.equal(transfers.length, result.legDays.length - 1);

  transfers.forEach((day, i) => {
    const from = byId[result.legDays[i].destinationId];
    const to = byId[result.legDays[i + 1].destinationId];
    assertTransferDay(day, from, to);
  });
});

test('generator (coordinates absent): the same stitch, with no estimate derived from the lack of coordinates', () => {
  const legs = [
    { destination: LIMA_NO_COORDS, days: 4 },
    { destination: CUSCO_NO_COORDS, days: 6 },
    { destination: HUARAZ_NO_COORDS, days: 4 },
  ];
  const result = buildRoute(legs);

  assert.ok(result.legDays.length >= 2, `need at least two built legs, got ${result.legDays.length}`);
  assertAccounting(result, legs);

  const byId = { lima: LIMA_NO_COORDS, cusco: CUSCO_NO_COORDS, huaraz: HUARAZ_NO_COORDS };
  const transfers = transferDays(result.days);
  assert.equal(transfers.length, result.legDays.length - 1);

  transfers.forEach((day, i) => {
    const from = byId[result.legDays[i].destinationId];
    const to = byId[result.legDays[i + 1].destinationId];
    assertTransferDay(day, from, to);
  });
});

test('generator: a coordinate-present transfer day and its coordinate-absent twin are structurally identical', () => {
  const withCoords = buildRoute([{ destination: CUSCO, days: 6 }, { destination: HUARAZ, days: 4 }]);
  const withoutCoords = buildRoute([{ destination: CUSCO_NO_COORDS, days: 6 }, { destination: HUARAZ_NO_COORDS, days: 4 }]);

  const a = transferDays(withCoords.days);
  const b = transferDays(withoutCoords.days);
  assert.equal(a.length, 1);
  assert.equal(b.length, 1);
  assert.deepEqual(a[0], b[0], 'coordinates must make no difference to a stitched transfer day');
});

/** Render the real TripView around a generated itinerary. */
async function renderTripView(itinerary, legs, display) {
  const { render, cleanup } = await import('@testing-library/react');
  const userEvent = (await import('@testing-library/user-event')).default;
  cleanup();
  resetLocation('/trip');
  clearStorage();
  const el = M.React.createElement;
  const noop = () => {};
  const view = render(el(M.TripView, {
    display,
    itinerary,
    packingGroups: [],
    packingState: { checkedItemIds: [], customItems: [], removedItemIds: [] },
    packingHandlers: {
      onToggle: noop, onAdd: noop, onRemove: noop, onReset: noop,
      onDelete: noop, onRestore: noop, onSetChecked: noop,
    },
    travelFit: null,
    legs,
  }));
  return { ...view, user: userEvent.setup() };
}

/** Click a day's card open and return its row element. */
async function openDay(user, dayNumber) {
  const row = document.getElementById(`day-${dayNumber}`);
  assert.ok(row, `day ${dayNumber} must be on the page`);
  const toggle = [...row.querySelectorAll('button')]
    .find((b) => /View details|Hide details/.test(b.textContent));
  assert.ok(toggle, `day ${dayNumber} must have a card toggle`);
  await user.click(toggle);
  return row;
}

test('TripView (coordinates present): clicking the transfer card open shows from → to and the guidance, with no mode or duration', async () => {
  const legs = [{ destination: LIMA, days: 4 }, { destination: CUSCO, days: 6 }, { destination: HUARAZ, days: 4 }];
  const result = buildRoute(legs);
  const byId = { lima: LIMA, cusco: CUSCO, huaraz: HUARAZ };
  const shownLegs = result.legDays.map((l) => ({ destinationId: l.destinationId, days: l.days, name: byId[l.destinationId].name }));

  const { user } = await renderTripView(result.days, shownLegs, byId[shownLegs[0].destinationId]);

  // The day accounting the traveller sees is unchanged: later legs start
  // collapsed, but the transfer day itself is always rendered, at its own
  // sequential day number in the stitched itinerary.
  const transfer = transferDays(result.days)[0];
  const seamIndex = result.legDays.findIndex((l) => l.destinationId === transfer.legDestinationId) - 1;
  const from = byId[result.legDays[seamIndex].destinationId];
  const to = byId[transfer.legDestinationId];

  const row = await openDay(user, transfer.day);
  const card = row.textContent;

  // The transfer day keeps its own place in the stitched itinerary.
  assert.ok(card.includes(`Day ${transfer.day}`), `the card must keep day number ${transfer.day}`);

  // From → to, plainly.
  assert.ok(card.includes(`${from.name} → ${to.name}`), `the card must name ${from.name} → ${to.name}`);

  // The verification guidance, and nothing that claims a mode or a time.
  assert.ok(card.includes('Check transport options'), 'the card must ask the traveller to check transport');
  assert.ok(card.includes(GUIDANCE), 'the card must carry the route/connection/travel-time guidance');
  const details = document.getElementById(`day-${transfer.day}-details`);
  assert.ok(details, 'the card must be open');
  assert.equal(DIGITS.test(details.textContent), false, `no numeric estimate may be rendered: ${JSON.stringify(details.textContent)}`);
  assert.equal(MODE_WORDS.test(details.textContent), false, 'no mode may be rendered');
  assert.equal(DURATION_WORDS.test(details.textContent), false, 'no duration wording may be rendered');

  // Overnight at the arrival stop survives.
  assert.ok(/Overnight/.test(card), 'the overnight line must render');
  assert.ok(card.includes(to.name), 'overnight must name the arrival stop');

  // Mode-neutral marker on this day; the plane is gone from it.
  assert.ok(row.querySelector('.lucide-arrow-right-left'), 'the transfer day marker must be mode-neutral');
  assert.equal(row.querySelector('.lucide-plane-takeoff'), null, 'the transfer day must not show a plane');

  // Other icons are preserved: a travel day that is not a stitch keeps the plane.
  // (Only the rendered ones can be inspected -- later legs start collapsed.)
  const otherTravelRow = result.days
    .filter((d) => d.isTravel && !d.isTransitBoundary)
    .map((d) => document.getElementById(`day-${d.day}`))
    .find(Boolean);
  if (otherTravelRow) {
    assert.ok(otherTravelRow.querySelector('.lucide-plane-takeoff'), 'non-stitched travel days keep the plane icon');
  }
});

test('TripView (coordinates absent): the same card, with the same absence of estimate', async () => {
  const legs = [{ destination: CUSCO_NO_COORDS, days: 6 }, { destination: HUARAZ_NO_COORDS, days: 4 }];
  const result = buildRoute(legs);
  const byId = { cusco: CUSCO_NO_COORDS, huaraz: HUARAZ_NO_COORDS };
  const shownLegs = result.legDays.map((l) => ({ destinationId: l.destinationId, days: l.days, name: byId[l.destinationId].name }));

  const { user } = await renderTripView(result.days, shownLegs, byId[shownLegs[0].destinationId]);

  const transfer = transferDays(result.days)[0];
  const row = await openDay(user, transfer.day);
  const details = document.getElementById(`day-${transfer.day}-details`);

  assert.ok(row.textContent.includes('Cusco → Huaraz'), 'the card must name the two stops');
  assert.ok(row.textContent.includes(GUIDANCE));
  assert.equal(DIGITS.test(details.textContent), false);
  assert.equal(MODE_WORDS.test(details.textContent), false);
  assert.equal(DURATION_WORDS.test(details.textContent), false);
  assert.ok(row.querySelector('.lucide-arrow-right-left'));
  assert.equal(row.querySelector('.lucide-plane-takeoff'), null);
});

test('TripView: the time-at-destination count is unchanged by the transfer card', async () => {
  const legs = [{ destination: LIMA, days: 4 }, { destination: CUSCO, days: 6 }, { destination: HUARAZ, days: 4 }];
  const result = buildRoute(legs);
  const byId = { lima: LIMA, cusco: CUSCO, huaraz: HUARAZ };
  const shownLegs = result.legDays.map((l) => ({ destinationId: l.destinationId, days: l.days, name: byId[l.destinationId].name }));

  const { container } = await renderTripView(result.days, shownLegs, byId[shownLegs[0].destinationId]);

  // Same rule as before the change: days with time at a destination only.
  const expected = result.days.filter((d) => d.isTravel === false && d.isTransitBoundary !== true).length;
  const summary = container.textContent.match(/About (\d+) days?/);
  assert.ok(summary, 'the time-at-destination summary must still render');
  assert.equal(Number(summary[1]), expected, 'the destination-day count must be unchanged');
});