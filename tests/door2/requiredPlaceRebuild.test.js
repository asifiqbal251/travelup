// D-11 — a required place that the chosen route cannot give a stay to.
//
// Muse round 1 found this on the live build (index-nIAXn9LB.js, commit
// ef8625f): on a built Peru 12-day trip, Refine > "Must include"
// Ollantaytambo > Apply and rebuild > Rebuild produced a hard error banner
// reading
//
//   validateSkeleton invariant violated: required place "ollantaytambo" does
//   not appear
//
// with "This is a data-integrity signal, not a normal failure state." and no
// way forward but the classic planner.
//
// The case needs the REBUILD path, not a fresh build: runBuild() in
// Door2Plan.jsx carries `routeTemplateId` over from the trip on screen, so the
// rebuild is pinned to the route family the first build picked
// ("peru_classic+huaraz@after_lima_in"). Pinned to that template, the
// scheduler left Ollantaytambo on zero nights, and validate.js raised its
// required-place rule as a THROWN invariant — a traveller asking for a place
// is a traveller state, never a data-integrity fault.
//
// These tests pin both halves of the repair: the day budget now gives every
// required stop that can hold a night one before discretionary nights are
// spread (schedule.js), and a required place that still cannot appear is
// refused by name with real options instead of throwing (planner.js).

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PILOT_DATA } from '../../src/lib/door2/planner.js';
import { buildF6Trip } from '../../src/lib/door2/connectionBuild.js';

const OPTIONS = () => ({
  reviewPolicy: 'allow_drafts',
  connectionContext: {
    schemaVersion: 1,
    sequenceId: 'required-place-rebuild-test',
    estimatorRulesetVersion: 'flight-gc-v1',
    estimates: [],
    generatedAt: '2026-11-27T00:00:00.000Z',
  },
});

function spec(extra = {}) {
  return {
    originPlaceId: 'vancouver',
    destination: { kind: 'country', id: 'PE' },
    travelMonth: 10,
    totalDays: 12,
    travellerType: 'couple',
    interests: [],
    pace: 'balanced',
    budget: 'mid',
    requiredPlaceIds: [],
    routeTemplateId: null,
    stops: [],
    choices: { pinned: [], rejected: [], placed: [] },
    ...extra,
  };
}

/** The spec Door2Plan's runBuild() sends on "Apply and rebuild": fresh stops
 *  and choices, but the route template carried over from the trip on screen. */
function rebuildSpecFrom(trip, requiredPlaceIds) {
  return spec({ requiredPlaceIds, routeTemplateId: trip.spec.routeTemplateId ?? null });
}

function firstBuild() {
  const built = buildF6Trip(spec(), PILOT_DATA, OPTIONS());
  assert.equal(built.ok, true, 'the plain Peru 12-day build must still succeed');
  return built.value.trip;
}

const stayNights = (trip, placeId) =>
  trip.spec.stops.filter((s) => s.placeId === placeId).reduce((n, s) => n + s.nights, 0);

test('D-11: requiring Ollantaytambo on a rebuild does not throw', () => {
  const trip = firstBuild();
  assert.doesNotThrow(
    () => buildF6Trip(rebuildSpecFrom(trip, ['ollantaytambo']), PILOT_DATA, OPTIONS()),
    /invariant violated/,
    'a required place must never surface as a thrown data-integrity invariant'
  );
});

test('D-11: the rebuild gives Ollantaytambo a real stay, within the stated days', () => {
  const trip = firstBuild();
  const rebuilt = buildF6Trip(rebuildSpecFrom(trip, ['ollantaytambo']), PILOT_DATA, OPTIONS());
  assert.equal(rebuilt.ok, true, `expected a trip, got ${JSON.stringify(rebuilt).slice(0, 200)}`);

  const out = rebuilt.value.trip;
  assert.ok(stayNights(out, 'ollantaytambo') >= 1, 'Ollantaytambo must hold at least one night');
  assert.equal(out.spec.totalDays, 12, 'the traveller asked for 12 days');
  assert.equal(out.days.length, 12, 'the itinerary must still cover every stated day');
});

test('D-11: the other required places still rebuild unchanged', () => {
  const trip = firstBuild();
  for (const placeId of ['huaraz', 'aguas_calientes', 'machu_picchu']) {
    const rebuilt = buildF6Trip(rebuildSpecFrom(trip, [placeId]), PILOT_DATA, OPTIONS());
    assert.equal(rebuilt.ok, true, `requiring ${placeId} must still build`);
    assert.equal(rebuilt.value.trip.days.length, 12, `requiring ${placeId} must still cover 12 days`);
  }
});

test('D-11: an impossible required place is refused by name, with options', () => {
  // Three days cannot reach the Sacred Valley from Vancouver at all. Whatever
  // the engine decides here, it must be a refusal a traveller can act on —
  // never a thrown invariant, and never silence.
  let outcome;
  assert.doesNotThrow(() => {
    outcome = buildF6Trip(spec({ totalDays: 3, requiredPlaceIds: ['ollantaytambo'] }), PILOT_DATA, OPTIONS());
  }, 'an unreachable required place must be refused, not thrown');

  if (outcome.ok) return; // A future route that fits it in three days is not a failure.
  // A refusal names its state (`duration_too_short` here, since three days is
  // short of every Peru route before Ollantaytambo is even considered) and
  // carries at least one option the traveller can act on.
  assert.ok(outcome.state ?? outcome.reason, 'a refusal must name its state');
  assert.ok(Array.isArray(outcome.options) && outcome.options.length > 0, 'a refusal must offer a way forward');
  assert.ok(
    !/invariant violated/i.test(String(outcome.message ?? '')),
    'a refusal must not speak in engine invariants'
  );
});
