// Planner → organizer handoff — the real user flow (standing rule 2,
// docs/adr/README.md).
//
// Renders the ACTUAL classic generated-trip result (/trip, TripDetail) in a DOM,
// clicks the real Download itinerary control, and reads the file the browser was
// handed. Nothing is stubbed but the network client and the browser's download
// plumbing, so the real itinerary engine, the real serializer and the real page
// all run.
//
// Covered here: the single curated destination, the curated Combine retained
// result (same page, same result model), the untouched Save action, and the
// pending state. tripDraft.test.js pins the payload itself and proves the
// excluded surfaces never offer the control.

import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import {
  classicHarness,
  clearStorage,
  loadClassicPlannerModule,
  resetLocation,
  teardown,
} from './helpers/domHarness.js';
import { JAPAN_ID, japanDestination } from './fixtures/japanRoute.js';
import { CUSCO, HUARAZ, LIMA, PERU_CATALOGUE } from './fixtures/peruCombine.js';
import { KENYA, UNMAPPED } from './fixtures/countryFixtures.js';

const PREFS = {
  residenceCountry: 'Canada',
  departureCity: 'Vancouver',
  citizenship: 'Canada',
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
};

let M;
let harness;

before(async () => {
  harness = classicHarness({ getDestination: () => japanDestination() });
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

function renderTrip() {
  const el = M.React.createElement;
  return (
    el(M.AuthProvider, null,
      el(M.MemoryRouter, { initialEntries: ['/trip'] },
        el(M.Routes, null,
          el(M.Route, { path: '/trip', element: el(M.TripDetail) }),
          el(M.Route, { path: '/results', element: el('div', null, 'RESULTS-FALLBACK') }))))
  );
}

/** Stand in for the browser's download plumbing and record what it received. */
function captureDownload() {
  const capture = { blobs: [], anchors: [] };
  const realCreate = URL.createObjectURL;
  const realRevoke = URL.revokeObjectURL;
  const realClick = window.HTMLAnchorElement.prototype.click;
  URL.createObjectURL = (blob) => { capture.blobs.push(blob); return 'blob:harness'; };
  URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () {
    capture.anchors.push({ download: this.download, href: this.href });
  };
  capture.restore = () => {
    URL.createObjectURL = realCreate;
    URL.revokeObjectURL = realRevoke;
    window.HTMLAnchorElement.prototype.click = realClick;
  };
  return capture;
}

const DOWNLOAD = { name: 'Download itinerary' };

test('7-day Japan: the traveller downloads the draft the page actually shows', async () => {
  const { render, screen, cleanup, userEvent } = await testingLibrary();
  cleanup();
  resetLocation('/trip');
  clearStorage();
  harness.getDestination = () => japanDestination();
  M.setPrefs({ ...PREFS, travelDays: 7 });
  M.setSelectedDestinationId(JAPAN_ID);

  render(renderTrip());
  await screen.findByRole('button', { name: 'Save itinerary' }, { timeout: 10000 });

  // Save is untouched and stays the primary action; Download is secondary.
  assert.ok(screen.getByRole('button', { name: 'Save itinerary' }));

  const capture = captureDownload();
  try {
    await userEvent.setup().click(screen.getByRole('button', DOWNLOAD));
  } finally {
    capture.restore();
  }

  assert.equal(capture.blobs.length, 1, 'one file is handed to the browser');
  assert.equal(capture.anchors.length, 1);
  assert.equal(capture.anchors[0].download, 'wherenova-tokyo-japan-draft.json');
  assert.equal(capture.anchors[0].href, 'blob:harness');

  const draft = JSON.parse(await capture.blobs[0].text());
  assert.equal(draft.kind, 'wherenova.trip-draft');
  assert.equal(draft.schemaVersion, 1);
  assert.equal(draft.source, 'curated');
  assert.deepEqual(draft.countryCodes, ['JP']);

  // The plan is Tokyo-only, so the draft says so rather than naming the
  // catalogue entry it came from.
  assert.equal(draft.title, 'Tokyo, Japan');
  assert.equal(draft.days.length, 7, 'every calendar day of the plan, travel included');
  assert.deepEqual(draft.days.map((d) => d.day), [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(draft.days[0].title, 'Outbound travel');
  assert.equal(draft.days[6].title, 'Return travel');

  const json = JSON.stringify(draft);
  assert.equal(json.includes('Vancouver'), false, 'the origin never leaves the planner');
  assert.equal(json.includes('Canada'), false);
  assert.equal(json.includes('Tokyo & Kyoto'), false, 'the catalogue label is not a place');
  assert.deepEqual([...new Set(draft.days.map((d) => d.overnightPlace).filter(Boolean))], ['Tokyo']);
});

test('14-day curated Combine: the retained result downloads with its stops and transfer day intact', async () => {
  const { render, screen, cleanup, userEvent } = await testingLibrary();
  cleanup();
  resetLocation('/trip');
  clearStorage();
  harness.destinations = PERU_CATALOGUE;
  harness.getDestination = null;
  M.setPrefs({ ...PREFS, travelDays: 14, departureCity: 'Testville' });

  // Door B's own setter order for the Combine path.
  M.setMultiStopLegs([
    { destinationId: LIMA.id, days: 4 },
    { destinationId: CUSCO.id, days: 6 },
    { destinationId: HUARAZ.id, days: 4 },
  ]);
  M.setSelectedDestinationId(null);

  render(renderTrip());
  await screen.findByRole('button', { name: 'Save itinerary' }, { timeout: 10000 });
  assert.ok(screen.getByRole('button', DOWNLOAD), 'the retained Combine result offers the handoff too');

  const capture = captureDownload();
  try {
    await userEvent.setup().click(screen.getByRole('button', DOWNLOAD));
  } finally {
    capture.restore();
  }

  const draft = JSON.parse(await capture.blobs[0].text());
  assert.equal(draft.days.length, 14, 'the retained itinerary is exported in full');
  assert.deepEqual(draft.days.map((d) => d.day), Array.from({ length: 14 }, (_, i) => i + 1));
  assert.deepEqual(draft.countryCodes, ['PE']);

  const names = ['Lima', 'Cusco', 'Huaraz'];
  const legs = draft.title.split(' → ');
  assert.ok(legs.length >= 2, `the title names the stops it actually built, got ${draft.title}`);
  for (const leg of legs) assert.ok(names.includes(leg), `unexpected leg ${leg}`);

  assert.equal(draft.days[0].title, 'Outbound travel');
  assert.equal(draft.days[13].title, 'Return travel');

  // A stitched internal transfer keeps its structured stop names and no estimate.
  const transfers = draft.days.filter((d) => d.title.includes('→'));
  assert.ok(transfers.length >= 1, 'the transfer day between legs is exported');
  for (const transfer of transfers) {
    const [from, to] = transfer.title.split(' → ');
    assert.ok(names.includes(from) && names.includes(to), `unexpected transfer ${transfer.title}`);
    assert.equal(/\d|\bhr\b|\bhour|\bflight|\btrain|\bbus\b/i.test(transfer.title), false);
  }

  for (const entry of draft.days) {
    if (entry.overnightPlace) assert.ok(names.includes(entry.overnightPlace), entry.overnightPlace);
  }
  // The stitcher carries no structured overnight place, so none is exported —
  // a day's display prose is never parsed for one.
  assert.equal(draft.days.some((d) => d.overnightPlace !== undefined), false);

  const json = JSON.stringify(draft);
  assert.equal(json.includes('Testville'), false, 'the origin never leaves the planner');
});

test('pending result: the control is absent until the trip has actually been built', async () => {
  const { render, screen, cleanup } = await testingLibrary();
  cleanup();
  resetLocation('/trip');
  clearStorage();
  harness.getDestination = () => japanDestination();
  M.setPrefs({ ...PREFS, travelDays: 7 });
  M.setSelectedDestinationId(JAPAN_ID);

  render(renderTrip());

  assert.match(document.body.textContent, /Building your trip/, 'the page is still generating');
  assert.equal(screen.queryByRole('button', DOWNLOAD), null, 'nothing is offered for a result that does not exist yet');

  await screen.findByRole('button', { name: 'Save itinerary' }, { timeout: 10000 });
  assert.ok(screen.getByRole('button', DOWNLOAD), 'and it appears once the result is on screen');
});

test('country support: a resolved country exports, an unmapped one declines cleanly', async () => {
  const { render, screen, cleanup, userEvent } = await testingLibrary();

  // Kenya resolves through the reviewed map, so the trip is draftable.
  cleanup();
  resetLocation('/trip');
  clearStorage();
  harness.getDestination = () => KENYA;
  M.setPrefs({ ...PREFS, travelDays: 7 });
  M.setSelectedDestinationId(KENYA.id);
  render(renderTrip());
  await screen.findByRole('button', { name: 'Save itinerary' }, { timeout: 10000 });

  const capture = captureDownload();
  try {
    await userEvent.setup().click(screen.getByRole('button', DOWNLOAD));
  } finally {
    capture.restore();
  }
  const kenya = JSON.parse(await capture.blobs[0].text());
  assert.deepEqual(kenya.countryCodes, ['KE'], 'the reviewed mapping resolves Kenya');
  assert.ok(kenya.days.length >= 1);

  // A country the reviewed map cannot resolve: the page still works normally and
  // the handoff is simply not offered, rather than shipping an empty code list.
  cleanup();
  resetLocation('/trip');
  clearStorage();
  harness.getDestination = () => UNMAPPED;
  M.setPrefs({ ...PREFS, travelDays: 7 });
  M.setSelectedDestinationId(UNMAPPED.id);
  render(renderTrip());
  await screen.findByRole('button', { name: 'Save itinerary' }, { timeout: 10000 });
  assert.equal(screen.queryByRole('button', DOWNLOAD), null, 'an unsupported result declines cleanly');
});