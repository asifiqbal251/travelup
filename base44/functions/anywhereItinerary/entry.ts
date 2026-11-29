import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Hidden experiment: draft an itinerary for any place in the world with the built-in
// AI. Nothing is stored. The plan is checked for internal consistency before it is
// returned, and a plan that fails the checks is refused rather than repaired.
//
// The endpoint is called from the /anywhere experiment page, which sits behind the invited
// planner gate. That gate is in the browser, so it protects nothing here: the function
// validates its own input, and requires a signed-in caller who is an admin or an invited
// tester, before spending any AI credits.

const MIN_DAYS = 3;
const MAX_DAYS = 30;
const MAX_PLACE = 80;
const MAX_TRAVELLERS = 40;
const MAX_STARTING_FROM = 80;
const MAX_ENDING_AT = 80;

// Who may use this experiment: the owner's standing rule is the same people who may open
// the invited Door 2 planner, an admin or one of the invited testers. This mirrors
// INVITED_PLANNER_EMAILS in src/lib/betaAccess.js. The copy is local because a function is
// deployed on its own and reaching up into src/ would make that fragile; the focused tests
// assert the two lists are identical.
const INVITED_PLANNER_EMAILS = [
  'asif.iqbal@mail.mcgill.ca',
  'backstage.innovators@gmail.com',
];

/**
 * True when this caller may use the experiment. A missing caller never passes and an
 * unreadable identity fails closed. Emails are trimmed and compared case-insensitively,
 * exactly as betaAccess.js does.
 */
function canUseInvitedPlanner(user) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  const email = typeof user.email === 'string' ? user.email.trim().toLowerCase() : '';
  return email !== '' && INVITED_PLANNER_EMAILS.includes(email);
}

// planProblem returns a plain sentence for the check that failed, so a refusal tells the
// traveller what went wrong instead of leaving them at a dead end (round 3, point 5).
const FAILURE_HEAD = "The AI couldn't make this plan hold together:";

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
    journeyIsLong: { type: 'boolean' },
  },
  required: ['isRealPlace', 'country', 'commonName', 'journeyIsLong'],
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
    beforeYouBook: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: ['tripTitle', 'country', 'stops', 'days', 'gettingAround', 'seasonNote', 'beforeYouBook'],
};

/**
 * Whether this is a real place, what it is called, and — when a starting point is given —
 * whether the journey there is plainly a long one. Deliberately narrow: it answers that
 * and writes no itinerary, so an invented name cannot borrow the shape of a plausible
 * trip. `country` and `commonName` are empty when it is not real.
 *
 * The journey question rides along on this call because we hold no schedules: a coarse
 * "this is a long way" is all we can honestly know, and it is enough to give Day 1 to the
 * journey instead of to sightseeing (round 3: Patagonia from Vancouver).
 */
async function identifyPlace(base44, place, startingFrom) {
  const journey = startingFrom
    ? `The traveller is starting from "${startingFrom}". Also answer journeyIsLong: true only when getting from there to this place is plainly a long journey — a different continent, or many hours of flying with a connection — and false when the two are close enough that the journey is an ordinary part of a day.`
    : 'No starting point was given, so journeyIsLong is false.';

  return base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: [
      `A traveller typed "${place}" as somewhere they want to travel to.`,
      'Answer only whether this names a real, identifiable travel destination on Earth: a city, town, region, island or country that a person could actually visit.',
      'Say false for anything you cannot confidently place, including invented or misspelled names, fictional places, hotels or businesses, and vague words.',
      'Do not write an itinerary and do not guess at a place you do not recognise.',
      'When it is real, give the country it is in and the name most commonly used for it in English. When it is not, leave both empty.',
      journey,
      'Return only the JSON object described by the response schema.',
    ].join('\n'),
    response_json_schema: PLACE_SCHEMA,
  });
}

function buildPrompt(place, days, month, travellers, startingFrom, endingAt, needs, longJourney) {
  const when = month ? ` in ${MONTH_NAMES[month - 1]}` : '';
  const who = travellers ? ` The traveller describes their group as "${travellers}".` : '';
  // A real trip spends time getting there and back, and we hold no schedules to check it
  // against. A long journey gets Day 1 to itself and never claims an arrival time (round 3:
  // "arrive in Puerto Natales, then spend the evening exploring" after ~24 hours from
  // Vancouver). With no starting point the traveller is on the ground already.
  const journey = startingFrom
    ? [
        longJourney
          ? `- ${startingFrom} to ${place} is a long journey, and we have no flight, train or bus schedules. Day 1 is travel and arrival only: no sightseeing, no activities, nothing that needs booking. Day 1's summary must include the words "arrival time is not known" and must not claim a time of arrival.`
          : `- The traveller starts from ${startingFrom}. Day 1 is an arrival day: allow for the journey and for getting to the first place, and keep the day light.`,
        "- When a day is mostly travel, say so plainly in that day's summary.",
        endingAt
          ? `- The trip ends in ${endingAt}, not back in ${startingFrom}: ${endingAt} is the last stop, and Day ${days} leaves from there.`
          : `- Day ${days} is a departure day: schedule nothing that cannot be done before leaving for ${startingFrom}, and keep the day light.`,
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
    `- The ${days} days are days at the destination, from the day of arrival to the day of departure.`,
    `- "days" must contain exactly ${days} entries, numbered 1 to ${days}, no gaps and no repeats.`,
    '- "stops" lists the places the traveller sleeps in, in order, and "nights" counts nights in a bed only.',
    `- Nights in a bed, plus any night spent travelling, must add up to exactly ${days - 1}: a ${days}-day trip from arrival to departure has ${days - 1} nights.`,
    '- If a night is spent on an overnight flight, train or bus, write the words "night in transit" in that day\'s summary and do not count that night in any stop\'s nights.',
    '- Each day\'s "place" must be one of the stops, and the days must visit the stops in the order they are listed, one stay at a time.',
    '- If the trip goes back to a place it has already stayed in, list that place again as its own later stop with its own nights: Amman, Petra, Amman is three stops, not one.',
    '- If the last day leaves from a city the trip does not sleep in (flying home from the city it arrived in, for example), list that city as the final stop with "nights": 0.',
    '- Never put a full-day activity on a day that also moves between stops: no long hike, trek or summit on a travel day.',
    ...requirements,
    ...journey,
    '- One place per day. Each summary is one or two sentences naming concrete things to do there.',
    // Round 3 checked the output against real sources: pandas that had already left Japan,
    // "stroller-friendly" trains, an 850-step climb inside a "moderate" trip, Petra by Night
    // as if it ran every evening. A draft cannot check the world, so it must not state it.
    '- Name places, not what is inside them today. Do not describe current contents, opening days, prices, or whether a particular animal, exhibition, performer or event will be there: those change and you cannot check them.',
    '- Do not say that somewhere is accessible, stroller-friendly, easy or safe. Describe the terrain, the steps, the distance and the hours, and let the traveller judge.',
    '- Where something depends on the season, the day of the week or a booking, say that it needs checking instead of stating it as fact.',
    '- "gettingAround" is one or two sentences on local transport: what exists and how it works, not how easy it is.',
    '- "seasonNote" is one sentence on what the weather is usually like at that time of year.',
    '- "beforeYouBook" is 3 to 6 short items naming the specific things in THIS plan that must be checked before booking: opening days, seasonal closures, permits, whether a particular event or animal is there, and anything that depends on the day of the week.',
    '- "country" is the country the trip is mainly in.',
    '- Only name real places you are confident exist. Leave anything uncertain out.',
    '',
    'Return only the JSON object described by the response schema.',
  ].join('\n');
}

/** Case- and accent-insensitive form of a place name, for comparing the model's own words. */
function normalizePlace(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Whether a day's place is the same place as a stop ("Amman" for "Amman, Jordan"). */
function samePlace(a, b) {
  const x = normalizePlace(a);
  const y = normalizePlace(b);
  if (!x || !y) return false;
  return x === y || x.includes(y) || y.includes(x);
}

/**
 * Whether one normalized name contains the other as whole words, rather than as a fragment
 * of one ("Riva" is not "Rivas").
 */
function namesSamePlace(a, b) {
  const x = normalizePlace(a);
  const y = normalizePlace(b);
  if (!x || !y) return false;
  return ` ${x} `.includes(` ${y} `) || ` ${y} `.includes(` ${x} `);
}

/**
 * The index of the stop a day's place names, searching from `from` (inclusive), or -1.
 *
 * A name that matches a stop exactly is that stop, wherever the search starts: when the only
 * exact match sits behind the cursor, the day names a city the trip has already left and the
 * stops never bring it back, so the search forward returns -1 and the plan is refused. A
 * looser reading must not stand in for it — San Juan is not San Juan del Sur.
 *
 * Only a name with no exact match anywhere in the stops is read as another form of a stop's
 * name ("Amman" for "Amman, Jordan"), and then only as whole words, so an incidental
 * fragment of a name is never treated as an alias.
 */
function matchStop(stops, place, from) {
  const norm = normalizePlace(place);
  if (!norm) return -1;
  const start = Math.max(0, from);

  if (stops.some((stop) => normalizePlace(stop.place) === norm)) {
    for (let i = start; i < stops.length; i += 1) {
      if (normalizePlace(stops[i].place) === norm) return i;
    }
    return -1;
  }

  for (let i = start; i < stops.length; i += 1) {
    if (namesSamePlace(place, stops[i].place)) return i;
  }
  return -1;
}

/** Whether a piece of prose names a place. */
function mentionsPlace(text, place) {
  const needle = normalizePlace(place);
  if (!needle) return false;
  return normalizePlace(text).includes(needle);
}

// A night the plan itself says was spent travelling is a night in transit, not a bed.
const TRANSIT_NIGHT = [
  /night in transit/i,
  /overnight (flight|train|bus|ferry|journey)/i,
  /\bnight (flight|train|bus|ferry)\b/i,
  /\bsleeper (train|bus)\b/i,
];

function isTransitNight(day) {
  const text = `${day?.title ?? ''} ${day?.summary ?? ''}`;
  return TRANSIT_NIGHT.some((pattern) => pattern.test(text));
}

// Words that mark the number near them as a journey rather than an activity.
const TRAVEL_WORD = /(flight|fly|flying|train|bus|coach|drive|driving|ferry|boat|transfer|shuttle|taxi|journey|travel|travelling|traveling|ride|border)/i;

// Words that mark a day as one that moves between places. A change of stop always counts;
// so does the day's own text, because the reported Patagonia day was a bus transfer into
// the park from the same base and never changed the stop at all.
const TRANSFER_WORD = /\b(transfer|bus|train|flight|ferry|coach|drive|shuttle)\b/i;

function movesBetweenPlaces(day, previous) {
  if (previous && !samePlace(day?.place, previous.place)) return true;
  return TRANSFER_WORD.test(`${day?.title ?? ''} ${day?.summary ?? ''}`);
}

/**
 * Whether a day carries a full-day activity. Round 3: a Patagonia day put a bus transfer
 * into the park and the Base of the Towers trek — 8 to 10 hours, 18 to 22 km — in the same
 * day. Hours or kilometres attached to a journey are the journey, not an activity.
 */
function hasFullDayActivity(day) {
  const text = `${day?.title ?? ''}. ${day?.summary ?? ''}`;
  if (/\b(full day|all day|day hike|trek|trekking|summit)\b/i.test(text)) return true;

  const before = (index) => text.slice(Math.max(0, index - 40), index);
  for (const match of text.matchAll(/(\d{1,2})(?:\s*(?:to|-|–|—)\s*(\d{1,2}))?\s*(?:hours?|hrs?)\b/gi)) {
    if (TRAVEL_WORD.test(before(match.index))) continue;
    if (Number(match[2] ?? match[1]) >= 5) return true;
  }
  for (const match of text.matchAll(/(\d{1,3})(?:\s*(?:to|-|–|—)\s*(\d{1,3}))?\s*(?:km|kilometres?|kilometers?)\b/gi)) {
    if (TRAVEL_WORD.test(before(match.index))) continue;
    if (Number(match[2] ?? match[1]) >= 10) return true;
  }
  return false;
}

/**
 * Why this plan cannot be shown, as a plain sentence, or null when it holds together.
 * Never repairs it. `options.startingFrom` and `options.longJourney` are what the prompt
 * was written with, so Day 1 can be checked against what was actually asked for.
 */
function planProblem(plan, days, options = {}) {
  const { startingFrom = '', longJourney = false } = options;
  if (!plan || typeof plan !== 'object') return 'no plan came back';

  const stops = plan.stops;
  if (!Array.isArray(stops) || stops.length === 0) return 'it had nowhere to stay';
  for (const stop of stops) {
    if (!Number.isInteger(stop?.nights) || stop.nights < 0) return 'the nights were not whole nights';
  }
  if (!stops.some((stop) => stop.nights > 0)) return 'it never planned a night in a bed';

  const list = plan.days;
  if (!Array.isArray(list) || list.length !== days) return `it did not have ${days} days in it`;
  const seen = new Set();
  for (const day of list) {
    const n = day?.dayNumber;
    if (!Number.isInteger(n) || n < 1 || n > days || seen.has(n)) return `the days were not numbered 1 to ${days}`;
    seen.add(n);
  }
  const ordered = [...list].sort((a, b) => a.dayNumber - b.dayNumber);

  // Nights in a bed plus nights spent travelling are the whole trip: an overnight flight
  // is not also a night in a hotel (round 3, point 2).
  const bedNights = stops.reduce((sum, stop) => sum + stop.nights, 0);
  const transitNights = ordered.filter(isTransitNight).length;
  if (bedNights + transitNights !== days - 1) {
    return 'the nights did not add up to the length of the trip';
  }

  // Every day sits in a stop, and the days walk the stops in order one visit at a time.
  // Each listed visit is consumed once, so a trip that comes back to a city it has already
  // stayed in lists that city a second time and the return consumes the later visit.
  // Matching every day against the first stop of that name made a correct round trip
  // impossible to express: Muse round 4's nine days in Jordan from Vancouver failed twice
  // with "the days did not follow the order of the stops" (Amman, Petra, Amman).
  const visited = new Set();
  let visit = -1;
  for (const day of ordered) {
    // The day names the visit the trip is already in, so it belongs to that occurrence.
    if (visit !== -1 && matchStop(stops, day.place, visit) === visit) {
      visited.add(visit);
      continue;
    }
    const next = matchStop(stops, day.place, visit + 1);
    if (next === -1) {
      const earlier = matchStop(stops, day.place, 0);
      if (earlier === -1) return `day ${day.dayNumber} was set in a place the plan never stays in`;
      // A place the trip has already left, with no later stay listed for it: either the
      // days run backwards, or the return was never declared as a visit of its own.
      return `day ${day.dayNumber} went back to ${stops[earlier].place}, but the stops never list a later stay there`;
    }
    // A visit with nights in it is a stay: the days cannot jump over it.
    const skipped = stops.findIndex((stop, i) => i > visit && i < next && stop.nights > 0);
    if (skipped !== -1) return `it skipped the stay in ${stops[skipped].place}`;
    visit = next;
    visited.add(visit);
  }
  const unvisited = stops.findIndex((stop, index) => stop.nights > 0 && !visited.has(index));
  if (unvisited !== -1) return `it stayed in ${stops[unvisited].place} without ever spending a day there`;

  // The day's own words must agree with its header: round 3 had a Day 9 headed "Amman"
  // whose text described a morning in Madaba. Only a place the trip sleeps in counts, so
  // a day trip out of a base is never mistaken for a contradiction.
  for (const day of ordered) {
    const text = `${day.title ?? ''} ${day.summary ?? ''}`;
    if (mentionsPlace(text, day.place)) continue;
    const elsewhere = stops.find(
      (stop) => stop.nights > 0 && !samePlace(stop.place, day.place) && mentionsPlace(text, stop.place),
    );
    if (elsewhere) {
      return `day ${day.dayNumber} was headed ${day.place} but the day itself described ${elsewhere.place}`;
    }
  }

  // A day that moves between places cannot also carry a full day of activity.
  for (let i = 0; i < ordered.length; i += 1) {
    if (!movesBetweenPlaces(ordered[i], ordered[i - 1])) continue;
    if (hasFullDayActivity(ordered[i])) {
      return `day ${ordered[i].dayNumber} has a journey in it and a full day of activity, which do not fit in one day`;
    }
  }

  // A long journey gets a day of its own, with an honest arrival time.
  if (startingFrom && longJourney && !/arrival time is not known/i.test(ordered[0]?.summary ?? '')) {
    return 'day 1 did not say that the arrival time is not known';
  }

  // Every plan ends with what the traveller must check before booking.
  const checks = plan.beforeYouBook;
  if (!Array.isArray(checks) || checks.length === 0) return 'it did not say what to check before booking';
  if (checks.some((item) => typeof item !== 'string' || !item.trim())) {
    return 'the list of things to check before booking was not readable';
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

    // Where the trip finishes, when that is not where it began: a trip from Amman to Aqaba
    // must not be forced into a round trip (round 3, point 4).
    const endingAt = typeof body.endingAt === 'string' ? body.endingAt.trim() : '';
    if (endingAt.length > MAX_ENDING_AT) {
      return Response.json(
        { error: `Keep the place you're leaving from to ${MAX_ENDING_AT} characters or fewer.` },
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

    // Signed in is not the same as invited. This experiment is for the owner's invited
    // testers and admins, the same people who may open the Door 2 planner, and the decision
    // is made from the server's own view of the caller before any AI call is made.
    if (!canUseInvitedPlanner(caller)) {
      return Response.json({ error: 'Invited testing only.' }, { status: 403 });
    }

    // Settle whether the place exists before spending a second call on an itinerary for
    // it. Nothing is planned when it can't be confirmed: refusing is the only honest
    // answer, and the retry and validation below are untouched for real places.
    const identified = await identifyPlace(base44, place, startingFrom);
    if (!identified || identified.isRealPlace !== true) {
      return Response.json({ error: UNKNOWN_PLACE_MESSAGE }, { status: 400 });
    }
    const destination =
      typeof identified.commonName === 'string' && identified.commonName.trim()
        ? identified.commonName.trim()
        : place;
    const longJourney = identified.journeyIsLong === true;

    const prompt = buildPrompt(
      destination, days, month, travellers, startingFrom, endingAt, needs, longJourney,
    );

    // One retry, then give up: a second bad answer is a real result, not something to patch.
    // The retry is told which check the first draft failed, because that is the only thing
    // it can act on. Which check failed is said in plain words to the traveller too, so a
    // refusal is not a dead end either.
    let reason = null;
    let attemptPrompt = prompt;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      const plan = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: attemptPrompt,
        response_json_schema: RESPONSE_SCHEMA,
      });
      reason = planProblem(plan, days, { startingFrom, longJourney });
      if (!reason) return Response.json({ plan });
      attemptPrompt = `${prompt}\n\nThe previous draft was rejected because ${reason}. Write the whole itinerary again and fix that.`;
    }

    return Response.json(
      { error: `${FAILURE_HEAD} ${reason}. Try a different length, or a different place.` },
      { status: 502 },
    );
  } catch (error) {
    // The caller gets a plain sentence; the detail stays in the function's own log,
    // so an internal message can never end up on a traveller's screen.
    console.error('anywhereItinerary failed:', error?.message);
    return Response.json({ error: 'The Anywhere experiment is not working right now.' }, { status: 500 });
  }
}