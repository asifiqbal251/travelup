// Verification only: renders the real /find page and checks the new duration hint on both
// duration paths, plus that a chosen length still carries into the build. Not part of the app.
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: "http://localhost/find",
  pretendToBeVisual: true,
});
const { window } = dom;
const define = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
define("window", window);
define("document", window.document);
define("navigator", window.navigator);
define("HTMLElement", window.HTMLElement);
define("Element", window.Element);
define("Node", window.Node);
define("Event", window.Event);
define("MouseEvent", window.MouseEvent);
define("KeyboardEvent", window.KeyboardEvent);
define("getComputedStyle", window.getComputedStyle);
define("requestAnimationFrame", (cb) => setTimeout(() => cb(Date.now()), 0));
define("cancelAnimationFrame", (id) => clearTimeout(id));
define("localStorage", window.localStorage);
define("sessionStorage", window.sessionStorage);
define("IS_REACT_ACT_ENVIRONMENT", true);
for (const prop of Object.getOwnPropertyNames(window)) {
  if (!(prop in globalThis)) {
    try {
      Object.defineProperty(globalThis, prop, { get: () => window[prop], configurable: true });
    } catch { /* non-configurable global; skip */ }
  }
}
window.Element.prototype.scrollTo = function scrollTo() {};
window.Element.prototype.scrollIntoView = function scrollIntoView() {};

const { build } = await import("esbuild");
const { existsSync } = await import("node:fs");
const outfile = new URL("./bundle.mjs", import.meta.url).pathname;

await build({
  stdin: {
    contents: "export { default as DoorB } from './src/pages/DoorB.jsx';",
    resolveDir: new URL("../..", import.meta.url).pathname,
    loader: "js",
  },
  bundle: true,
  loader: { ".png": "dataurl", ".jpg": "dataurl", ".svg": "dataurl", ".webp": "dataurl" },
  jsx: "automatic",
  format: "esm",
  platform: "node",
  jsx: "automatic",
  packages: "external",
  resolveExtensions: [".jsx", ".js", ".json"],
  outfile,
  logLevel: "error",
  plugins: [
    {
      name: "app-aliases",
      setup(b) {
        b.onResolve({ filter: /^@\/api\/base44Client$/ }, () => ({
          path: new URL("./base44Stub.js", import.meta.url).pathname,
        }));
        b.onResolve({ filter: /^@\// }, (args) => {
          const base = new URL("..", import.meta.url).pathname + args.path.slice(1);
          const hit = ["", ".jsx", ".js", "/index.jsx", "/index.js"]
            .map((ext) => base + ext)
            .find((file) => existsSync(file));
          return hit ? { path: hit } : null;
        });
      },
    },
  ],
});

const React = (await import("react")).default;
const RTL = await import("@testing-library/react");
const { MemoryRouter, Routes, Route } = await import("react-router-dom");
const { DoorB } = await import(outfile);

const HINT = "Include your travel days to and from the destination.";

function renderAt(entry) {
  return RTL.render(
    React.createElement(
      MemoryRouter,
      { initialEntries: [entry] },
      React.createElement(
        Routes,
        null,
        React.createElement(Route, { path: "/find", element: React.createElement(DoorB) }),
        React.createElement(Route, { path: "/trip", element: React.createElement("h1", null, "trip built") }),
      ),
    ),
  );
}

const before = (a, b) => Boolean(a.compareDocumentPosition(b) & window.Node.DOCUMENT_POSITION_FOLLOWING);

const results = [];

// ---- Path 1: EssentialsStep — a single selected catalogue record (the Japan bundle) ----
{
  window.localStorage.clear();
  const view = renderAt("/find?dest_id=japan");

  const hint = await view.findByText(HINT);
  assert.equal(RTL.screen.getAllByText(HINT).length, 1, "exactly one hint on Essentials");
  assert.ok(RTL.screen.getByText("How long do you have?"), "Essentials duration heading");

  const buildBtn = RTL.screen.getByRole("button", { name: /Build my trip/ });
  assert.ok(before(hint, buildBtn), "hint sits above the Build button");
  assert.equal(buildBtn.disabled, true, "Build still gated by month + traveller");

  // Default suggestion readout is untouched.
  assert.match(view.container.textContent, /7 days\s*— suggested/, "default readout unchanged");

  RTL.fireEvent.click(RTL.screen.getByRole("radio", { name: "April" }));
  RTL.fireEvent.click(RTL.screen.getByRole("radio", { name: "Just me" }));
  assert.equal(buildBtn.disabled, false, "Build enabled once month + traveller are chosen");

  // Choose 9 days: the readout drops "suggested" and the hint stays put.
  RTL.fireEvent.click(RTL.screen.getByRole("radio", { name: "9 days" }));
  assert.match(view.container.textContent, /9 days/, "chosen length shown");
  assert.doesNotMatch(view.container.textContent, /— suggested/, "suggestion label cleared");
  assert.ok(RTL.screen.getByText(HINT), "hint still visible after choosing");

  RTL.fireEvent.click(buildBtn);
  await RTL.screen.findByText("trip built");
  const state = JSON.parse(window.localStorage.getItem("travelup_state_v1"));
  assert.equal(state.prefs.travelDays, 9, "chosen 9 days carried into the build");
  assert.equal(state.prefs.travelMonth, "4", "month carried unchanged");

  results.push("EssentialsStep (/find single record): hint above Build, 7-day suggestion intact, 9 days carried to the build");
  view.unmount();
  RTL.cleanup();
}

// ---- Path 2: DaysStep — Combine two catalogue records ----
{
  window.localStorage.clear();
  const view = renderAt("/find");

  const input = await RTL.screen.findByPlaceholderText("Type a destination or country");
  await RTL.waitFor(() => assert.equal(RTL.screen.queryByText("Loading…"), null));
  RTL.fireEvent.focus(input);
  RTL.fireEvent.change(input, { target: { value: "Peru" } });

  const combine = await RTL.screen.findByRole("button", { name: /Combine 2 of these into one trip across Peru/ });
  RTL.fireEvent.click(combine);

  const hint = await RTL.screen.findByText(HINT);
  assert.equal(RTL.screen.getAllByText(HINT).length, 1, "exactly one hint on Days");
  assert.ok(
    RTL.screen.getByRole("heading", { name: "How long do you have?" }),
    "Days duration heading",
  );

  const cont = RTL.screen.getByRole("button", { name: /Continue/ });
  assert.ok(before(hint, cont), "hint sits above the Continue button");
  assert.match(view.container.textContent, /7 days\s*— suggested/, "Combine default readout unchanged");

  RTL.fireEvent.click(RTL.screen.getByRole("radio", { name: "9 days" }));
  assert.doesNotMatch(view.container.textContent, /— suggested/, "suggestion label cleared on Combine");
  assert.ok(RTL.screen.getByText(HINT), "hint still visible after choosing");

  RTL.fireEvent.click(cont);
  const proposal = await RTL.screen.findAllByText(/Your Peru trip/);
  assert.ok(proposal.length > 0, "Continue reaches the proposal");
  // Each leg's day pill reads "5d" / "4d" and sits directly against its neighbours in
  // textContent, so no word boundary applies here.
  const legDays = [...view.container.textContent.matchAll(/(\d+)d/g)].map((m) => Number(m[1]));
  assert.equal(legDays.reduce((a, b) => a + b, 0), 9, "chosen 9 days carried into the proposal");
  results.push("DaysStep (/find Combine): same hint above Continue, 7-day suggestion intact, 9 days carried into the proposal");
}

RTL.cleanup();
console.log(results.map((r) => `PASS ${r}`).join("\n"));