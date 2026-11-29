import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The function is deployed on its own and imports the platform SDK from a bare `npm:`
// specifier, which Node cannot resolve here. The file itself is plain JavaScript, so it is
// loaded with that one import replaced by the client this harness supplies. Every InvokeLLM
// is answered from the queue below, so no test makes a live AI call.
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ENTRY = path.resolve(HERE, '../../../base44/functions/anywhereItinerary/entry.ts');

export function loadFunction(createClient) {
  const source = fs.readFileSync(ENTRY, 'utf8');
  const body = source
    .replace(/^import[^\n]*\n/, '')
    .replace('export default async function (req)', 'const handler = async function (req)');
  // eslint-disable-next-line no-new-func -- the deployed function's own source, unmodified
  return new Function('createClientFromRequest', `${body}\nreturn handler;`)(createClient);
}

export const INVITED_EMAIL = 'backstage.innovators@gmail.com';

export const JORDAN_FROM_VANCOUVER = {
  isRealPlace: true,
  country: 'Jordan',
  commonName: 'Jordan',
  journeyIsLong: true,
};

export const JORDAN_NEARBY = { ...JORDAN_FROM_VANCOUVER, journeyIsLong: false };

// The place question is the first AI call; every other call is an itinerary attempt.
const PLACE_QUESTION = 'somewhere they want to travel to';

/**
 * A harness around one handler instance. `plans` are the itinerary answers in the order the
 * function will ask for them; every AI call is counted and its prompt kept.
 */
export function makeHarness({
  caller = { email: INVITED_EMAIL, role: 'user' },
  place = JORDAN_FROM_VANCOUVER,
  plans = [],
} = {}) {
  const queue = [...plans];
  const ai = { calls: 0, prompts: [], itineraryPrompts: [] };

  const client = {
    auth: {
      me: async () => {
        if (caller instanceof Error) throw caller;
        return caller;
      },
    },
    asServiceRole: {
      integrations: {
        Core: {
          InvokeLLM: async ({ prompt }) => {
            ai.calls += 1;
            ai.prompts.push(prompt);
            if (prompt.includes(PLACE_QUESTION)) return place;
            ai.itineraryPrompts.push(prompt);
            if (queue.length === 0) throw new Error('no itinerary answer was queued');
            // The last queued answer stands in for every later attempt, so a single fixture
            // also covers the retry answering the same way again.
            return queue.length > 1 ? queue.shift() : queue[0];
          },
        },
      },
    },
  };

  const handler = loadFunction(() => client);

  return {
    ai,
    queue,
    async invoke(payload = { place: 'Jordan', days: 9, month: 3 }) {
      const response = await handler({ json: async () => payload });
      return { status: response.status, body: await response.json() };
    },
  };
}