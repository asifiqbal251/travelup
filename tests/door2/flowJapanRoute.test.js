// Japan route continuity — the real user flow (standing rule 2, docs/adr/README.md).
//
// Renders the ACTUAL TripDetail page and its TripView/DayCard itinerary in a DOM
// and drives it with real expansion clicks, then asserts on what the traveller
// sees. japanRouteContinuity.test.js covers the engine matrix; this file is the
// completion gate for the visible behaviour: the overnight a day names, the
// order the days appear in, and the Osaka text that must not appear.
//
// The pages are bundled exactly as shipped. Only the network client is stubbed
// (classicHarness), so the real itinerary engine, the real route module and the
// real components all run.

import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import {
  classicHarness,
  clearStorage,
  loadClassicPlannerModule,
  resetLocation,
  teardown,
} from './helpers/domHarness.js';
import { JAPAN_ID, japanDestination, sameNameOtherRecord } from './fixtures/japanRoute.js';

// April, solo, Balanced, blank origin — the brief's repro.
const PREFS = {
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
};

let M;
let harness;
let realConsoleError;

before(async () => {
  harness = classicHarness({ getDestination: () => japanDestination() });
  M = await loadClassicPlannerModule();
  realConsoleError = console.error;
  console.error = (...args) => {
    if (typeof args[0] === 'string' && args[0].startsWith('User auth check failed:')) return;
    realConsoleError(...args);
  };
});

after(async () => {
  console.error = realConsoleError;
  await teardown();
});

async function testingLibrary() {
  const rtl = await import('@testing-library/react');
  const userEvent = (await import('@testing-library/user-event')).default;
  return { ...rtl, userEvent };
}

/** Mount the real trip page for the Japan record at the given trip length. */
async function openTrip({ days, origin = {} }) {
  const { render, screen, cleanup, userEvent } = await testingLibrary();
  cleanup();
  resetLocation('/trip');
  clearStorage();
  harness.getDestination = () => japanDestination();
  M.setPrefs({ ...PREFS, ...origin, travelDays: days });
  M.setSelectedDestinationId(JAPAN_ID);

  const el = M.React.createElement;
  render(
    el(M.AuthProvider, null,
      el(M.MemoryRouter, { initialEntries: ['/trip'] },
        el(M.Routes, null,
          el(M.Route, { path: '/trip', element: el(M.TripDetail) }),
          el(M.Route, { path: '/results', element: el('div', null, 'RESULTS-FALLBACK') }))))
  );
  await screen.findByRole('button', { name: 'Save itinerary' }, { timeout: 10000 });
  return { user: userEvent.setup(), screen };
}

/** The itinerary day headers, in page order (the jump-nav chips are excluded). */
function dayHeaders() {
  return [...document.querySelectorAll('button')]
    .filter((b) => /View details|Hide details/.test(b.textContent) && /^Day \d/.test(b.textContent.trim()))
    .map((b) => ({ button: b, day: Number(b.textContent.trim().match(/^Day (\d+)/)[1]), text: b.textContent }));
}

/** Open each day the way a traveller does, one at a time, and keep what it shows.
 * The itinerary opens on day 1 by design, so a header already reading "Hide
 * details" is left alone rather than toggled shut. */
async function expandEveryDay(user) {
  const headers = dayHeaders();
  const details = {};
  for (const { day } of headers) {
    const { button } = dayHeaders().find((h) => h.day === day);
    if (!/Hide details/.test(button.textContent)) await user.click(button);
    const panel = document.getElementById(`day-${day}-details`);
    assert.ok(panel, `day ${day} must open when its header is clicked`);
    details[day] = panel.textContent;
  }
  return { headers, details };
}

const allText = ({ headers, details }) =>
  `${headers.map((h) => h.text).join('\n')}\n${Object.values(details).join('\n')}`;

const headerFor = (headers, title) => headers.find((h) => h.text.includes(title));

test('short trip (7 days, blank origin): the real page shows Tokyo-based days including Nikko, and no Osaka text at all', async () => {
  const { user } = await openTrip({ days: 7 });
  const opened = await expandEveryDay(user);

  assert.equal(opened.headers.length, 7, 'the page must still show 7 calendar days');
  assert.ok(opened.headers.some((h) => h.text.includes('Day trip to Nikko')), 'Nikko must be scheduled');

  const shown = allText(opened);
  assert.equal(shown.includes('Osaka'), false, 'no Osaka text may reach a 7-day plan, including swaps');
  assert.equal(shown.includes('Himeji'), false, 'Himeji & Kobe must not be scheduled');
  assert.equal(shown.includes('Swap for'), false, 'no swap is offered when nothing compatible exists');

  // Each of the three Tokyo days names Tokyo as its overnight, not the record title.
  for (const title of ['Asakusa & the old city', 'Meiji Shrine, Harajuku & Shibuya', 'Day trip to Nikko']) {
    const header = headerFor(opened.headers, title);
    assert.ok(header, `${title} must be on the page`);
    assert.match(opened.details[header.day], /Overnight in Tokyo\./, `${title} must name Tokyo as its overnight`);
    assert.match(header.text, /Tokyo/, `${title} must show its city, not only the catalogue title`);
  }
  assert.equal(shown.includes('Overnight in Tokyo & Kyoto, Japan'), false, 'the catalogue title is never an overnight');

  // Arrival recovery starts in Tokyo; the terminal days keep in-transit/home wording.
  assert.match(opened.details[2], /Overnight in Tokyo\./, 'arrival recovery must start in Tokyo');
  assert.match(opened.details[1], /Overnight in transit\./, 'the outbound day is still in transit');
  assert.match(opened.details[7], /Arrive home/, 'the last day still returns home');
});

// Folded travel, real clicks: the trip ends in Hakone on day 4, so the page must
// spend the final period there. It used to show "Free time in Tokyo, then home"
// with Tokyo time slots, taken from the Kyoto template the slot displaced.
test('Tokyo departure (5 days): the final period on the page stays in Hakone, the base the trip ended in', async () => {
  const { user } = await openTrip({
    days: 5,
    origin: { departureCity: 'Tokyo', residenceCountry: 'Canada', citizenship: 'Canada' },
  });
  const opened = await expandEveryDay(user);

  assert.equal(opened.headers.length, 5, 'the page must still show 5 calendar days');
  const lastHeader = opened.headers[opened.headers.length - 1];
  assert.match(lastHeader.text, /Free time in Hakone, then home/, 'the final period names the base the trip ended in');
  assert.match(lastHeader.text, /Hakone/);
  assert.match(opened.details[5], /Free time in Hakone/, 'its time slots are spent in Hakone');
  assert.match(opened.details[5], /A relaxed lunch in Hakone/);
  assert.match(opened.details[5], /Head to airport or station/, 'the ordinary home-return detail is kept');
  assert.match(opened.details[4], /Overnight in Hakone\./, 'day 4 sleeps in Hakone');
  assert.equal(allText(opened).includes('Free time in Tokyo'), false, 'the final period is never spent in a city the trip left');
});

test('longer trip (14 days, Vancouver): Osaka is established before Himeji & Kobe, and the flexible day stays after Hakone', async () => {
  const { user } = await openTrip({
    days: 14,
    origin: { departureCity: 'Vancouver', residenceCountry: 'Canada', citizenship: 'Canada' },
  });
  const opened = await expandEveryDay(user);

  assert.equal(opened.headers.length, 14, 'the page must still show 14 calendar days');

  const order = opened.headers.map((h) => h.text);
  const osakaMove = order.findIndex((t) => t.includes('Kyoto to Osaka'));
  const himeji = order.findIndex((t) => t.includes('Himeji & Kobe day trip'));
  assert.ok(osakaMove >= 0, 'the trip must establish Osaka');
  assert.ok(himeji > osakaMove, 'Himeji & Kobe must come after Osaka is established');
  assert.match(opened.details[opened.headers[himeji].day], /Overnight in Osaka\./, 'the Himeji day sleeps in Osaka');

  // The inserted flexible day keeps the base the day before it established.
  const flexible = headerFor(opened.headers, 'Flexible day');
  assert.ok(flexible, 'the 14-day plan carries a flexible day');
  assert.match(opened.details[flexible.day], /Overnight in Hakone\./, 'the flexible day stays where the trip actually is');
  assert.match(flexible.text, /Hakone/);

  assert.match(opened.details[2], /Overnight in Tokyo\./, 'arrival recovery still starts in Tokyo');
  assert.equal(allText(opened).includes('Overnight in Tokyo & Kyoto, Japan'), false);
});

// The red half of the pair, kept in the suite so the two tests above can never
// pass for the wrong reason: the SAME record, under a different id, is not the
// reviewed route, so the page renders the default plan -- the one that still
// schedules Himeji & Kobe and still labels every day with the catalogue title.
test('the same record under a different id renders the default plan, so the assertions above are genuinely route-driven', async () => {
  const { render, screen, cleanup, userEvent } = await testingLibrary();
  cleanup();
  resetLocation('/trip');
  clearStorage();
  harness.getDestination = () => sameNameOtherRecord();
  M.setPrefs({ ...PREFS, travelDays: 7 });
  M.setSelectedDestinationId('not-the-japan-record');

  const el = M.React.createElement;
  render(
    el(M.AuthProvider, null,
      el(M.MemoryRouter, { initialEntries: ['/trip'] },
        el(M.Routes, null,
          el(M.Route, { path: '/trip', element: el(M.TripDetail) }),
          el(M.Route, { path: '/results', element: el('div', null, 'RESULTS-FALLBACK') }))))
  );
  await screen.findByRole('button', { name: 'Save itinerary' }, { timeout: 10000 });

  const opened = await expandEveryDay(userEvent.setup());
  const shown = allText(opened);
  assert.ok(shown.includes('Himeji & Kobe day trip'), 'the default plan still ranks Himeji & Kobe in');
  assert.ok(shown.includes('Return to Osaka'), 'the default plan still shows the Osaka return it never established');
  assert.ok(shown.includes('Overnight in Tokyo & Kyoto, Japan'), 'the default plan still labels days with the catalogue title');
});