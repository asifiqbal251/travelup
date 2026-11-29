import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { makeHarness, ENTRY, INVITED_EMAIL } from './helpers/harness.js';
import { ROUND_TRIP } from './helpers/plans.js';
import { INVITED_PLANNER_EMAILS, canUseInvitedPlanner } from '../../src/lib/betaAccess.js';

// The owner's standing rule: this experiment is for admins and the invited testers who may
// open the Door 2 planner, and the decision is made in the function, not in the browser.

const ask = (options) => makeHarness({ plans: [structuredClone(ROUND_TRIP)], ...options });

const PAYLOAD = { place: 'Jordan', days: 9, month: 3 };

test('an admin may use it', async () => {
  const harness = ask({ caller: { email: 'someone.else@example.com', role: 'admin' } });
  const { status, body } = await harness.invoke(PAYLOAD);
  assert.equal(status, 200, body.error);
  assert.equal(harness.ai.calls, 2, 'the place question and the plan');
});

test('an invited tester may use it, whatever the case or spacing of their email', async () => {
  const harness = ask({ caller: { email: `  ${INVITED_EMAIL.toUpperCase()}  `, role: 'user' } });
  const { status, body } = await harness.invoke(PAYLOAD);
  assert.equal(status, 200, body.error);
});

test('a signed-in stranger is refused, and no AI call is made', async () => {
  const harness = ask({ caller: { email: 'stranger@example.com', role: 'user' } });
  const { status, body } = await harness.invoke(PAYLOAD);
  assert.equal(status, 403);
  assert.equal(body.error, 'Invited testing only.');
  assert.equal(harness.ai.calls, 0);
});

test('a caller with no session is refused with the sign-in answer, and no AI call', async () => {
  const harness = ask({ caller: null });
  const { status, body } = await harness.invoke(PAYLOAD);
  assert.equal(status, 401);
  assert.equal(body.error, 'Sign in to use the Anywhere experiment.');
  assert.equal(harness.ai.calls, 0);
});

test('an unreadable session fails closed', async () => {
  const harness = ask({ caller: new Error('no session') });
  const { status } = await harness.invoke(PAYLOAD);
  assert.equal(status, 401);
  assert.equal(harness.ai.calls, 0);
});

test('an identity with neither a role nor an email fails closed', async () => {
  const harness = ask({ caller: {} });
  const { status, body } = await harness.invoke(PAYLOAD);
  assert.equal(status, 403);
  assert.equal(body.error, 'Invited testing only.');
  assert.equal(harness.ai.calls, 0);
});

test('the backend allowlist is the same list the planner gate uses', async () => {
  const source = fs.readFileSync(ENTRY, 'utf8');
  const block = source.match(/const INVITED_PLANNER_EMAILS = \[([\s\S]*?)\];/);
  assert.ok(block, 'the backend copy of the allowlist was not found');
  const backend = [...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(backend, INVITED_PLANNER_EMAILS);

  // And each listed person really does get through this function.
  for (const email of INVITED_PLANNER_EMAILS) {
    assert.equal(canUseInvitedPlanner({ email, role: 'user' }), true);
    const harness = ask({ caller: { email, role: 'user' } });
    const { status, body } = await harness.invoke(PAYLOAD);
    assert.equal(status, 200, `${email} was refused: ${body.error}`);
  }
});