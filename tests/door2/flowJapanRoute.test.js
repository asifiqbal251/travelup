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

// A known origin, for the "estimate is kept, but only once" case.
const VANCOUVER = { departureCity: 'Vancouver', residenceCountry: 'Canada', citizenship: 'Canada' };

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

  const user = userEvent.setup();
  const opened = await expandEveryDay(user);
  const shown = allText(opened);
  assert.equal(screen.getByRole('heading', { level: 1 }).textContent, 'Tokyo & Kyoto, Japan');
  assert.equal(screen.getByRole('textbox', { name: 'Trip name' }).value, 'Tokyo & Kyoto, Japan · 7 days');
  assert.ok(shown.includes('Himeji & Kobe day trip'), 'the default plan still ranks Himeji & Kobe in');
  assert.ok(shown.includes('Return to Osaka'), 'the default plan still shows the Osaka return it never established');
  assert.ok(shown.includes('Overnight in Tokyo & Kyoto, Japan'), 'the default plan still labels days with the catalogue title');
  assert.equal(
    document.body.textContent.includes('Plan coverage'),
    false,
    'a record that is not the reviewed route gets no scope statement'
  );

  await user.click(screen.getByRole('tab', { name: 'Overview' }));
  assert.ok(screen.getByText('Top experiences'), 'a record that is not the reviewed route keeps the ordinary heading');
  assert.equal(screen.queryByText('Catalogue highlights'), null);
});

// ---- Launch copy: the page states the scope of the plan it generated ----
//
// The catalogue entry is "Tokyo & Kyoto, Japan", but a 7-day trip is entirely
// Tokyo-based. The record's own travel copy is written for the whole entry, and
// with no departure city the origin-unknown planning figure (25 hours) was
// printed as though it were a route estimate. None of that may reach the page:
// the plan has to describe itself truthfully, without changing the itinerary.

test('7 days, no departure city: the page says it is Tokyo-based, with no Kyoto guidance and no planning hours', async () => {
  const { user } = await openTrip({ days: 7 });
  const opened = await expandEveryDay(user);
  const page = document.body.textContent;

  assert.equal(screen.getByRole('heading', { level: 1 }).textContent, 'Tokyo');
  assert.equal(screen.getByRole('textbox', { name: 'Trip name' }).value, 'Tokyo · 7 days');
  assert.match(page, /This plan is based in Tokyo\./, 'the plan must state the base it actually uses');
  assert.match(page, /Hakone, Kyoto and Osaka are not on this itinerary\./, 'and must name what it leaves out');
  assert.match(page, /Travel time depends on where you start\./, 'no usable origin means no numeric estimate');

  // The record's two-city copy does not describe a Tokyo-only plan.
  assert.match(page, /Subway and bus networks cover Tokyo/, 'Tokyo-local getting-around guidance replaces it');
  assert.equal(page.includes('both cities'), false, 'the catalogue\'s "both cities" claim must not appear');
  assert.equal(page.includes('between Tokyo and Kyoto'), false, 'the Kyoto intercity row must be omitted');
  assert.equal(page.includes('Shinkansen'), false, 'and no Kyoto rail guidance either');
  assert.ok(page.includes('Narita Express'), 'the Tokyo airport transfer guidance still applies');

  // The conservative planning figure is not a route estimate, so it is absent —
  // including the duplicate hours line inside the generated day cards.
  assert.equal(page.includes('25 hours'), false, 'the origin-unknown figure must not be shown');
  assert.equal(allText(opened).includes('hours each way'), false, 'and not inside any day card');
  assert.equal(opened.headers.length, 7, 'travel-day planning and the day count are kept');
});

test('9 and 14 days, no departure city: scoped coverage, applicable guidance kept, original 5 / 10 days', async () => {
  const cases = [
    { days: 9, title: 'Tokyo → Hakone → Kyoto', atDestination: 'About 5 days', covers: 'This plan covers Tokyo, Hakone and Kyoto.', missing: 'Osaka is not on this itinerary.' },
    { days: 14, title: 'Tokyo → Hakone → Kyoto → Osaka', atDestination: 'About 10 days', covers: 'This plan covers Tokyo, Hakone, Kyoto and Osaka.', missing: null }
  ];

  for (const c of cases) {
    const { user } = await openTrip({ days: c.days });
    const opened = await expandEveryDay(user);
    const page = document.body.textContent;

    assert.equal(screen.getByRole('heading', { level: 1 }).textContent, c.title);
    assert.equal(screen.getByRole('textbox', { name: 'Trip name' }).value, `${c.title} · ${c.days} days`);
    assert.equal(opened.headers.length, c.days, `${c.days} days must keep its calendar days`);
    assert.ok(page.includes(c.atDestination), `${c.days} days must keep ${c.atDestination} at the destination`);
    assert.ok(page.includes(c.covers), `${c.days} days must state the plan it actually covers`);
    assert.equal(page.includes('not on this itinerary'), !!c.missing, `${c.days} days: missing places only when there are some`);
    if (c.missing) assert.ok(page.includes(c.missing), `${c.days} days must name ${c.missing}`);

    // A multi-base plan still gets the record's intercity guidance, and a route
    // summary in the order the plan travels it.
    assert.ok(page.includes('between Tokyo and Kyoto'), `${c.days} days keeps the applicable Kyoto guidance`);
    assert.ok(page.includes('Tokyo → Hakone → Kyoto'), `${c.days} days shows its route summary`);
    assert.equal(page.includes('This plan is based in'), false, 'a multi-base plan is not described as single-base');
  }
});

test('known origin (Vancouver, 7 days): the estimate is kept and appears at most once per card', async () => {
  const { user } = await openTrip({ days: 7, origin: VANCOUVER });
  const opened = await expandEveryDay(user);
  const page = document.body.textContent;

  assert.match(page, /About \d+ hours total travel each way/, 'a known origin keeps the numeric estimate');
  assert.equal(page.includes('Travel time depends on where you start'), false);

  let cardsWithEstimate = 0;
  for (const [day, text] of Object.entries(opened.details)) {
    const count = (text.match(/hours each way/g) || []).length;
    assert.ok(count <= 1, `day ${day} must show the estimate at most once, got ${count}`);
    if (count === 1) cardsWithEstimate += 1;
  }
  assert.ok(cardsWithEstimate > 0, 'the estimate still appears on the travel days');
});

// ---- Review corrections: the 8-day intercity copy, the 4-day travel-only
// plan, and what the Overview claims its highlights are ----

// 8 days reaches Tokyo and Hakone. The record's Tokyo–Kyoto rail note is not a
// journey this plan makes, and "both cities" is not true of Tokyo and Hakone, so
// neither may be shown. The gate is the plan's own bases, never the note's prose.
test('8 days, no departure city: Tokyo and Hakone, with no Tokyo–Kyoto rail copy and no "both cities"', async () => {
  const { user } = await openTrip({ days: 8 });
  const opened = await expandEveryDay(user);
  const page = document.body.textContent;

  assert.equal(opened.headers.length, 8, 'the calendar days are kept');
  assert.equal(screen.getByRole('heading', { level: 1 }).textContent, 'Tokyo → Hakone');
  assert.equal(screen.getByRole('textbox', { name: 'Trip name' }).value, 'Tokyo → Hakone · 8 days');
  assert.match(page, /This plan covers Tokyo and Hakone\./, 'the scope states the bases it actually uses');
  assert.match(page, /Kyoto and Osaka are not on this itinerary\./, 'and the places it leaves out');

  assert.equal(page.includes('between Tokyo and Kyoto'), false, 'no Tokyo–Kyoto note on a plan that never reaches Kyoto');
  assert.equal(page.includes('Shinkansen'), false, 'and no rail guidance for a journey it does not make');
  assert.equal(page.includes('both cities'), false, 'the record\'s two-city local note is not shown');
  assert.match(page, /Local transport covers Tokyo and Hakone/, 'neutral local guidance names the plan\'s own bases');
});

// 4 days with no departure city is travel from end to end: there is no base at
// all, which used to return no scope and so let the origin-unknown planning
// figure — and a travel mode — be presented as this plan's.
test('4 days, no departure city: a travel-only plan says so, with no numeric hours and no promised mode', async () => {
  const { user } = await openTrip({ days: 4 });
  const opened = await expandEveryDay(user);
  const page = document.body.textContent;

  assert.equal(opened.headers.length, 4, 'the calendar days are kept');
  assert.equal(screen.getByRole('heading', { level: 1 }).textContent, 'Travel days only');
  assert.equal(screen.getByRole('textbox', { name: 'Trip name' }).value, 'Travel days only · 4 days');
  assert.match(page, /This plan reserves its days for travel\./, 'the scope states the plan it generated');
  assert.match(page, /Travel time depends on where you start\./, 'the no-origin guard is retained');

  assert.equal(page.includes('hours each way'), false, 'no numeric duration is promised');
  assert.equal(page.includes('25 hours'), false, 'and not the conservative planning figure either');
  assert.equal(page.includes("How you'll travel"), false, 'no mode is promised on a plan with no destination day');
  assert.equal(page.includes('both cities'), false);
  assert.equal(page.includes('between Tokyo and Kyoto'), false);
});

// The catalogue's highlights are the record's, not the plan's days: on a scoped
// plan the section says so, and the data itself is untouched.
test('the Overview calls the record\'s highlights "Catalogue highlights" on a scoped plan', async () => {
  const { user, screen } = await openTrip({ days: 7 });
  await user.click(screen.getByRole('tab', { name: 'Overview' }));

  assert.ok(screen.getByText('Catalogue highlights'), 'a scoped plan labels them as the catalogue\'s');
  assert.equal(screen.queryByText('Top experiences'), null, 'they are not presented as activities this plan scheduled');
  assert.ok(screen.getByText('Temple districts'), 'the catalogue data itself is unchanged');
});