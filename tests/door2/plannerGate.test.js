// The /plan access gate, rendered: Door 2 is invited testing only for the public
// beta, so a visitor who can't pass must get the calm invited-only panel — never the
// planner, and never an error or the not-found page. A visitor who can pass gets the
// planner itself, unchanged.
//
// This mounts the REAL PlannerAccessGate and the REAL Door 2 page. One seam is
// replaced, and only because there is no backend in this harness: the auth context
// the gate reads its visitor from. The stub reads globalThis.__gateHarness.user at
// call time, so the same component is driven as a guest, as a signed-in traveller
// without access, and as an invited tester. The allowlist itself is NOT stubbed: it
// is imported from src/lib/betaAccess.js, so the passing case is the real one.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { rmSync } from 'node:fs';
import { build } from 'esbuild';
import { resetLocation, teardown } from './helpers/domHarness.js';
import { INVITED_PLANNER_EMAILS } from '../../src/lib/betaAccess.js';

after(teardown);
const { render, screen, cleanup } = await import('@testing-library/react');
const React = (await import('react')).default;
const { MemoryRouter } = await import('react-router-dom');

const gate = { user: null };
globalThis.__gateHarness = gate;

const AUTH_STUB = `
export function useAuth() {
  return { user: globalThis.__gateHarness.user, isLoadingAuth: false };
}
export function AuthProvider({ children }) { return children; }
`;

const root = fileURLToPath(new URL('../../', import.meta.url));
const outfile = fileURLToPath(new URL(`./.plannerGate.bundle.${process.pid}.mjs`, import.meta.url));
await build({
  plugins: [{
    name: 'planner-gate-auth-stub',
    setup(b) {
      b.onLoad({ filter: /src[/\\]lib[/\\]AuthContext\.jsx$/ }, () => ({ contents: AUTH_STUB, loader: 'jsx' }));
    },
  }],
  stdin: {
    contents: `
      export { default as PlannerAccessGate } from './src/components/PlannerAccessGate.jsx';
      export { default as Door2Plan } from './src/pages/Door2Plan.jsx';
      export { default as React } from 'react';
      export { MemoryRouter } from 'react-router-dom';`,
    resolveDir: root,
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile,
  alias: {
    '@/lib/PageNotFound': fileURLToPath(new URL('./helpers/stubPageNotFound.js', import.meta.url)),
    '@': root + 'src',
  },
  loader: { '.jsx': 'jsx', '.js': 'jsx' },
  jsx: 'automatic',
  define: { 'import.meta.env': '{}' },
  packages: 'external',
  logLevel: 'silent',
});
const M = await import(outfile);
rmSync(outfile);

const PANEL = 'Invited testing only';
const PLANNER = 'Where are you going?';

/** Mount the gate over the real page, as the visitor described. */
function openAs(user) {
  gate.user = user;
  cleanup();
  resetLocation('/plan');
  render(
    M.React.createElement(
      M.MemoryRouter,
      { initialEntries: ['/plan'] },
      M.React.createElement(M.PlannerAccessGate, null, M.React.createElement(M.Door2Plan))
    )
  );
}

test('the gate: a guest and a signed-in traveller without access get the invited-only panel, an invited tester gets the planner', async () => {
  const allowlisted = INVITED_PLANNER_EMAILS[0];
  assert.ok(allowlisted, 'the allowlist has at least one invited tester to test the passing case with');

  // Signed out.
  openAs(null);
  assert.ok(await screen.findByText(PANEL), 'a guest is told the planner is invited testing only');
  assert.equal(screen.queryByText(PLANNER), null, 'the planner is not mounted for a guest');
  assert.equal(screen.queryByRole('alert'), null, 'the panel is not an error');
  assert.doesNotMatch(document.body.textContent, /page not found/i, 'and it is not the not-found page');
  assert.ok(screen.getByRole('link', { name: 'Back to the home page' }), 'with a way home');

  // Signed in, but not invited.
  openAs({ id: 'u_plain', email: 'plain.traveller@example.com', role: 'user' });
  assert.ok(await screen.findByText(PANEL), 'a signed-in traveller without access gets the same panel');
  assert.equal(screen.queryByText(PLANNER), null, 'the planner is not mounted for them either');
  assert.equal(screen.queryByRole('alert'), null, 'and it is still not an error');
  assert.doesNotMatch(document.body.textContent, /page not found/i, 'nor the not-found page');

  // Signed in and on the allowlist.
  openAs({ id: 'u_invited', email: allowlisted, role: 'user' });
  assert.ok(await screen.findByText(PLANNER), 'an invited tester reaches the planner');
  assert.equal(screen.queryByText(PANEL), null, 'and never sees the panel');
});