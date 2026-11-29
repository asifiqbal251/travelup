import { test } from 'node:test';
import assert from 'node:assert/strict';

import { makeHarness, JORDAN_NEARBY } from './helpers/harness.js';
import {
  ROUND_TRIP,
  ZERO_NIGHT_RETURN,
  OPEN_JAW,
  DOUBLE_RETURN,
  UNLISTED_RETURN,
  SKIPPED_VISIT,
  BACKTRACK,
  NEAR_NAMES,
} from './helpers/plans.js';

// A trip that comes back to a city it has already stayed in has to be expressible: the
// stops list that city twice and the return consumes the later visit. Muse round 4's nine
// days in Jordan from Vancouver failed twice with "the days did not follow the order of the
// stops" because every day was matched against the first stop of that name, so Amman ->
// Petra -> Amman could never consume the second Amman visit.

async function ask(fixture, { place, payload = {} } = {}) {
  const harness = makeHarness({
    plans: [structuredClone(fixture)],
    ...(place ? { place } : {}),
  });
  const result = await harness.invoke({
    place: 'Jordan',
    days: fixture.days.length,
    month: 3,
    ...payload,
  });
  return { ...result, harness };
}

test('a return visit the stops list a second time is accepted', async () => {
  const { status, body } = await ask(ROUND_TRIP);
  assert.equal(status, 200, body.error);
  assert.deepEqual(body.plan.stops.map((s) => s.place), ['Amman', 'Petra', 'Amman']);
  // The accepted plan comes back exactly as the AI wrote it: nothing is repaired.
  assert.deepEqual(body.plan, ROUND_TRIP);
});

test('a zero-night return on the departure day is accepted', async () => {
  const { status, body } = await ask(ZERO_NIGHT_RETURN);
  assert.equal(status, 200, body.error);
  assert.deepEqual(body.plan.stops.map((s) => s.nights), [3, 3, 0]);
});

test('an ordinary open-jaw itinerary is accepted', async () => {
  const { status, body } = await ask(OPEN_JAW, {
    place: JORDAN_NEARBY,
    payload: { startingFrom: 'Amman', endingAt: 'Aqaba' },
  });
  assert.equal(status, 200, body.error);
  assert.deepEqual(body.plan.stops.map((s) => s.place), ['Petra', 'Aqaba']);
});

test('a return to a middle stop the stops list again is accepted', async () => {
  const { status, body } = await ask(DOUBLE_RETURN);
  assert.equal(status, 200, body.error);
  assert.deepEqual(body.plan.stops.map((s) => s.place), ['Amman', 'Petra', 'Aqaba', 'Petra']);
});

test('a stop whose name contains another is not masked by it', async () => {
  // "San Juan" sits inside "San Juan del Sur": the day in San Juan is the second visit,
  // not a further day of the first.
  const { status, body } = await ask(NEAR_NAMES);
  assert.equal(status, 200, body.error);
  assert.deepEqual(body.plan.stops.map((s) => s.place), ['San Juan del Sur', 'San Juan']);
});

test('a return the stops never list is refused', async () => {
  const { status, body } = await ask(UNLISTED_RETURN);
  assert.equal(status, 502);
  assert.match(body.error, /day 9 went back to Amman, but the stops never list a later stay there/);
});

test('a positive-night stay the days skip is refused', async () => {
  const { status, body } = await ask(SKIPPED_VISIT);
  assert.equal(status, 502);
  assert.match(body.error, /it skipped the stay in Petra/);
});

test('days that run backwards are refused', async () => {
  const { status, body } = await ask(BACKTRACK);
  assert.equal(status, 502);
  assert.match(body.error, /day 9 went back to Petra, but the stops never list a later stay there/);
});

test('the checks around the stop order have not loosened', async (t) => {
  await t.test('nights that do not add up', async () => {
    const broken = structuredClone(ROUND_TRIP);
    broken.stops[0].nights = 4;
    const { status, body } = await ask(broken);
    assert.equal(status, 502);
    assert.match(body.error, /the nights did not add up to the length of the trip/);
  });

  await t.test('day numbering with a gap and a repeat', async () => {
    const broken = structuredClone(ROUND_TRIP);
    broken.days[4].dayNumber = 6;
    const { status, body } = await ask(broken);
    assert.equal(status, 502);
    assert.match(body.error, /the days were not numbered 1 to 9/);
  });

  await t.test('a day headed one place that describes another', async () => {
    const broken = structuredClone(ROUND_TRIP);
    broken.days[1].summary = 'Spend the morning in Petra seeing the Siq.';
    const { status, body } = await ask(broken);
    assert.equal(status, 502);
    assert.match(body.error, /day 2 was headed Amman but the day itself described Petra/);
  });

  await t.test('a journey and a full day of activity in one day', async () => {
    const broken = structuredClone(ROUND_TRIP);
    broken.days[3].summary = 'Drive south to Petra, then the 8-hour trek to the Monastery.';
    const { status, body } = await ask(broken);
    assert.equal(status, 502);
    assert.match(body.error, /day 4 has a journey in it and a full day of activity/);
  });

  await t.test('a day in a place the plan never stays in', async () => {
    const broken = structuredClone(ROUND_TRIP);
    broken.days[7].place = 'Wadi Rum';
    const { status, body } = await ask(broken);
    assert.equal(status, 502);
    assert.match(body.error, /day 8 was set in a place the plan never stays in/);
  });
});

test('the single retry is told what the first draft got wrong', async () => {
  const harness = makeHarness({
    plans: [structuredClone(UNLISTED_RETURN), structuredClone(ROUND_TRIP)],
  });
  const { status, body } = await harness.invoke({ place: 'Jordan', days: 9, month: 3 });

  assert.equal(status, 200, body.error);
  assert.equal(harness.ai.itineraryPrompts.length, 2);
  assert.equal(harness.ai.calls, 3, 'one place question and two itinerary attempts');
  assert.match(harness.ai.itineraryPrompts[1], /rejected because day 9 went back to Amman/);
  // The retry still carries the whole brief, so the fix cannot cost the other rules.
  assert.match(harness.ai.itineraryPrompts[1], /night in transit/);
});

test('two bad drafts are refused in the same honest words, with no third attempt', async () => {
  const harness = makeHarness({
    plans: [structuredClone(UNLISTED_RETURN), structuredClone(UNLISTED_RETURN)],
  });
  const { status, body } = await harness.invoke({ place: 'Jordan', days: 9, month: 3 });

  assert.equal(status, 502);
  assert.match(body.error, /^The AI couldn't make this plan hold together: day 9 went back to Amman/);
  assert.equal(harness.ai.itineraryPrompts.length, 2, 'the request keeps its two attempts');
});