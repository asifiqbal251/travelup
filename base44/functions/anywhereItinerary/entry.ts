import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Hidden experiment: draft an itinerary for any place in the world with the built-in
// AI. Nothing is stored. The plan is checked for internal consistency before it is
// returned, and a plan that fails the checks is refused rather than repaired.
//
// The endpoint is called from the key-gated /anywhere experiment page, so it validates
// its own input and requires a signed-in caller before spending any AI credits.

const MIN_DAYS = 3;
const MAX_DAYS = 30;
const MAX_PLACE = 80;
const MAX_TRAVELLERS = 40;
const MAX_STARTING_FROM = 80;

const FAILURE_MESSAGE =
  "The AI couldn't produce a consistent plan for that place and length. Try a different length.";

// A planner that invents a whole trip for a place that does not exist is the worst thing
// it can do (round 3 report: "Xyzqwertyland" came back with "Capital City", a National
// Museum and invented weather). This refusal is the answer in that case.
const UNKNOWN_PLACE_MESSAGE =
  "We couldn't find that place. Check the spelling, or try a nearby city, region or country.";

// One short call, before any planning: is the place the traveller typed a real,
// identifiable travel destination on Earth, and if so what is it usually called?
const PLACE_SCHEMA = {
  type: 'object',
  properties: {
    isRealPlace: { type: 'boolean' },
    country: { type: 'string' },
    commonName: { type: 'string' },
  },
  required: ['isRealPlace', 'country', 'commonName'],
};

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    tripTitle: { type: 'string' },
    country: { type: 'string' },
    stops: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          place: { type: 'string' },
          nights: { type: 'integer' },
        },
        required: ['place', 'nights'],
      },
    },
    days: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          dayNumber: { type: 'integer' },
          place: { type: 'string' },
          title: { type: 'string' },
          summary: { type: 'string' },
        },
        required: ['dayNumber', 'place', 'title', 'summary'],
      },
    },
    gettingAround: { type: 'string' },
    seasonNote: { type: 'string' },
  },
  required: ['tripTitle', 'country', 'stops', 'days', 'gettingAround', 'seasonNote'],
};

/**
 * Whether this is a real place, and what it is called. Deliberately narrow: it answers
 * one question and writes no itinerary, so an invented name cannot borrow the shape of
 * a plausible trip. `country` and `commonName` are empty when it is not real.
 */
async function identifyPlace(base44, place) {
  return base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: [
      `A traveller typed "${place}" as somewhere they want to travel to.`,
      'Answer only whether this names a real, identifiable travel destination on Earth: a city, town, region, island or country that a person could actually visit.',
      'Say false for anything you cannot confidently place, including invented or misspelled names, fictional places, hotels or businesses, and vague words.',
      'Do not write an itinerary and do not guess at a place you do not recognise.',
      'When it is real, give the country it is in and the name most commonly used for it in English. When it is not, leave both empty.',
      'Return only the JSON object described by the response schema.',
    ].join('\n'),
    response_json_schema: PLACE_SCHEMA,
  });
}

function buildPrompt(place, days, month, travellers, startingFrom, needs) {
  const when = month ? ` in ${MONTH_NAMES[month - 1]}` : '';
  const who = travellers ? ` The traveller describes their group as "${travellers}".` : '';
  // A real trip spends time getting there and back. With no starting point the
  // traveller is assumed to be on the ground already, which is how it worked before.
  const journey = startingFrom
    ? [
        `- The traveller starts from ${startingFrom}. Day 1 is an arrival day: allow for the journey and for getting to the first place, and keep the day light.`,
        `- Day ${days} is a departure day: schedule nothing that cannot be done before leaving for ${startingFrom}, and keep the day light.`,
        "- When a day is mostly travel, say so plainly in that day's summary.",
      ]
    : ['- The traveller is already at the destination when the trip starts: do not spend a day on arrival.'];

  // What the traveller actually asked for: budget, mobility, children,
  // interests, things to avoid. A plan that ignores these is wrong even when
  // every place in it is real, so the model is told to honour them and to say
  // plainly when it cannot, rather than quietly dropping one.
  const requirements = needs
    ? [
        `- The traveller said this matters to them: "${needs}". Every day must respect it.`,
        '- If something they asked for is not possible at this destination, in this season, or in this many days, say so in "seasonNote" rather than ignoring it or pretending otherwise.',
      ]
    : [];

  return [
    `Write a realistic ${days}-day travel itinerary for ${place}${when}.${who}`,
    '',
    'Rules:',
    `- "days" must contain exactly ${days} entries, numbered 1 to ${days}, no gaps and no repeats.`,
    `- "stops" lists the places the traveller sleeps in, in order. The nights must add up to exactly ${days - 1}: a ${days}-day trip has ${days - 1} nights.`,
    ...requirements,
    ...journey,
    '- One place per day. Each summary is one or two sentences naming concrete things to do there.',
    '- "gettingAround" is one or two sentences on local transport.',
    '- "seasonNote" is one sentence on what the weather is usually like at that time of year.',
    '- "country" is the country the trip is mainly in.',
    '- Only name real places you are confident exist. Leave anything uncertain out.',
    '',
    'Return only the JSON object described by the response schema.',
  ].join('\n');
}

/** Why this plan cannot be shown, or null when it is consistent. Never repairs it. */
function planProblem(plan, days) {
  if (!plan || typeof plan !== 'object') return 'no plan';

  const stops = plan.stops;
  if (!Array.isArray(stops) || stops.length === 0) return 'no stops';
  for (const stop of stops) {
    if (!Number.isInteger(stop?.nights) || stop.nights < 0) return 'stop nights are not whole nights';
  }
  const nightsTotal = stops.reduce((sum, stop) => sum + stop.nights, 0);
  if (nightsTotal !== days - 1) return 'stop nights do not match the length of the trip';

  const list = plan.days;
  if (!Array.isArray(list) || list.length !== days) return 'wrong number of days';
  const seen = new Set();
  for (const day of list) {
    const n = day?.dayNumber;
    if (!Number.isInteger(n) || n < 1 || n > days || seen.has(n)) return 'day numbers are not 1..N';
    seen.add(n);
  }

  return null;
}

export default async function (req) {
  try {
    const body = await req.json().catch(() => ({}));

    const place = typeof body.place === 'string' ? body.place.trim() : '';
    if (!place) return Response.json({ error: 'Tell us where you want to go.' }, { status: 400 });
    if (place.length > MAX_PLACE) {
      return Response.json({ error: `Keep the place to ${MAX_PLACE} characters or fewer.` }, { status: 400 });
    }

    const days = Number(body.days);
    if (!Number.isInteger(days) || days < MIN_DAYS || days > MAX_DAYS) {
      return Response.json(
        { error: `Choose a trip length between ${MIN_DAYS} and ${MAX_DAYS} days.` },
        { status: 400 },
      );
    }

    const month = body.month === null || body.month === undefined || body.month === ''
      ? null
      : Number(body.month);
    if (month !== null && (!Number.isInteger(month) || month < 1 || month > 12)) {
      return Response.json({ error: 'Month must be a number from 1 to 12.' }, { status: 400 });
    }

    const travellers = typeof body.travellers === 'string' ? body.travellers.trim() : '';
    if (travellers.length > MAX_TRAVELLERS) {
      return Response.json(
        { error: `Keep the travellers description to ${MAX_TRAVELLERS} characters or fewer.` },
        { status: 400 },
      );
    }

    const needs = typeof body.needs === 'string' ? body.needs.trim().slice(0, 300) : '';
    const startingFrom = typeof body.startingFrom === 'string' ? body.startingFrom.trim() : '';
    if (startingFrom.length > MAX_STARTING_FROM) {
      return Response.json(
        { error: `Keep the starting point to ${MAX_STARTING_FROM} characters or fewer.` },
        { status: 400 },
      );
    }

    const base44 = createClientFromRequest(req);

    // Every call spends the workspace's AI credits, and the page's `key` gate is in
    // the browser, so it protects nothing here. Require a signed-in caller before
    // spending anything: without this, whoever finds this URL can run the bill up.
    let caller = null;
    try {
      caller = await base44.auth.me();
    } catch {
      caller = null;
    }
    if (!caller) {
      return Response.json({ error: 'Sign in to use the Anywhere experiment.' }, { status: 401 });
    }

    // Settle whether the place exists before spending a second call on an itinerary for
    // it. Nothing is planned when it can't be confirmed: refusing is the only honest
    // answer, and the retry and validation below are untouched for real places.
    const identified = await identifyPlace(base44, place);
    if (!identified || identified.isRealPlace !== true) {
      return Response.json({ error: UNKNOWN_PLACE_MESSAGE }, { status: 400 });
    }
    const destination =
      typeof identified.commonName === 'string' && identified.commonName.trim()
        ? identified.commonName.trim()
        : place;

    const prompt = buildPrompt(destination, days, month, travellers, startingFrom, needs);

    // One retry, then give up: a second bad answer is a real result, not something to patch.
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      const plan = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: RESPONSE_SCHEMA,
      });
      if (!planProblem(plan, days)) return Response.json({ plan });
    }

    return Response.json({ error: FAILURE_MESSAGE }, { status: 502 });
  } catch (error) {
    // The caller gets a plain sentence; the detail stays in the function's own log,
    // so an internal message can never end up on a traveller's screen.
    console.error('anywhereItinerary failed:', error?.message);
    return Response.json({ error: 'The Anywhere experiment is not working right now.' }, { status: 500 });
  }
}