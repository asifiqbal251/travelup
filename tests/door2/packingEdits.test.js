import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

// D-03 and D-04, the two packing-edit defects (DEFECTS-wherenova.md, batch 1 §2).
//
//   D-03  Removing a custom item -- and on the saved-trip page also adding one
//         -- built the next packing state from scratch, so `removedItemIds`
//         was absent from it. Both save paths turn a missing list into an
//         empty one (`storage.js:418` and the account update path), so one
//         edit brought back every generated item the traveller had deleted.
//   D-04  On the saved-trip page a newly added custom item arrived already
//         ticked: that handler pushed the new id onto `checkedItemIds`. The
//         live trip page had been fixed ("B8"); its saved-trip copy had not.
//
// The fix puts both next-state builders in src/lib/packingEdits.js and has
// both pages call them, so the two pages cannot drift apart again.
//
// Three kinds of check here, because a pure-logic test alone would pass even
// if the pages ignored the builders entirely:
//   P-1..P-3  the builders' own behaviour;
//   P-4       the two pages really delegate to them (source parsed, not
//             regexed -- same approach as devHarnessGate.test.js);
//   P-5       the whole D-03 chain through the REAL local save path, which is
//             where a missing list became `[]`.

import { addCustomPackingItem, removeCustomPackingItem } from '../../src/lib/packingEdits.js';
import { updateSavedTripPacking, getSavedTrip } from '../../src/lib/storage.js';

const REPO = dirname(dirname(dirname(fileURLToPath(import.meta.url))));

// Independent literals on the way in and on the way out: setup and assertion
// never share one mutable object.
const DELETED = ['gen-rain-boots', 'gen-mosquito-net'];
function state() {
  return {
    checkedItemIds: ['gen-passport', 'custom-1'],
    customItems: [{ id: 'custom-1', label: 'Dry bag', category: 'Gear' }],
    removedItemIds: ['gen-rain-boots', 'gen-mosquito-net']
  };
}

// ------------------------------------------------- P-1..P-3: builder behaviour

test('P-1 (D-03): removing a custom item KEEPS the deleted-items list, and drops the item and its tick', () => {
  const next = removeCustomPackingItem(state(), 'custom-1');

  assert.deepEqual(next.removedItemIds, DELETED, 'the traveller\'s deletions must survive the edit');
  assert.deepEqual(next.customItems, [], 'the custom item is gone');
  assert.deepEqual(next.checkedItemIds, ['gen-passport'], 'and so is its tick, but no other tick');
});

test('P-2 (D-03 + D-04): adding a custom item KEEPS the deleted-items list and leaves the new item UNTICKED', () => {
  const next = addCustomPackingItem(state(), { id: 'custom-2', label: 'Head torch', category: 'Gear' });

  assert.deepEqual(next.removedItemIds, DELETED, 'the traveller\'s deletions must survive the edit');
  assert.equal(next.checkedItemIds.includes('custom-2'), false, 'a new custom item is never pre-ticked');
  assert.deepEqual(next.checkedItemIds, ['gen-passport', 'custom-1'], 'and no existing tick moves');
  assert.deepEqual(
    next.customItems,
    [
      { id: 'custom-1', label: 'Dry bag', category: 'Gear' },
      { id: 'custom-2', label: 'Head torch', category: 'Gear' }
    ],
    'the new item is appended'
  );
});

test('P-3: both builders carry forward keys they know nothing about, and mutate nothing', () => {
  // A key neither builder names: the next state must be built from the whole
  // previous state, not from a fixed list of fields. This is the property
  // whose absence was D-03.
  const before = { ...state(), somethingLater: { kept: true } };
  const removed = removeCustomPackingItem(before, 'custom-1');
  const added = addCustomPackingItem(before, { id: 'custom-2', label: 'Head torch', category: 'Gear' });

  assert.deepEqual(removed.somethingLater, { kept: true }, 'remove carries it forward');
  assert.deepEqual(added.somethingLater, { kept: true }, 'add carries it forward');

  assert.deepEqual(before, { ...state(), somethingLater: { kept: true } }, 'the input state is never mutated');
  assert.notEqual(removed.customItems, before.customItems, 'remove returns a new array, not the same one');
  assert.notEqual(added.customItems, before.customItems, 'add returns a new array, not the same one');
});

// --------------------------------------------- P-4: the pages really use them

const PAGES = [
  join(REPO, 'src', 'pages', 'TripDetail.jsx'),
  join(REPO, 'src', 'pages', 'SavedTripDetail.jsx')
];

function parsePage(path) {
  return ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX);
}

function walk(node, visit) {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

/** The single declaration of `name`, so a check can never land on the wrong one. */
function soleDeclaration(sourceFile, name) {
  const found = [];
  walk(sourceFile, (n) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.name.text === name) found.push(n);
  });
  assert.equal(found.length, 1, `${name} must be declared exactly once in ${sourceFile.fileName}`);
  return found[0];
}

/** Every argument any persistPacking(...) call inside `node` is given. */
function persistPackingArguments(node) {
  const args = [];
  walk(node, (n) => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'persistPacking') {
      assert.equal(n.arguments.length, 1, 'persistPacking takes exactly one argument');
      args.push(n.arguments[0]);
    }
  });
  return args;
}

function namedImportsFrom(sourceFile, moduleSpecifier) {
  const names = [];
  for (const stmt of sourceFile.statements) {
    if (!ts.isImportDeclaration(stmt)) continue;
    if (!ts.isStringLiteral(stmt.moduleSpecifier) || stmt.moduleSpecifier.text !== moduleSpecifier) continue;
    const bindings = stmt.importClause && stmt.importClause.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) for (const el of bindings.elements) names.push(el.name.text);
  }
  return names.sort();
}

for (const page of PAGES) {
  const label = page.slice(page.indexOf('src/'));

  test(`P-4: ${label} imports both builders from the shared module`, () => {
    assert.deepEqual(
      namedImportsFrom(parsePage(page), '@/lib/packingEdits'),
      ['addCustomPackingItem', 'removeCustomPackingItem']
    );
  });

  for (const [handler, builder] of [['handleAdd', 'addCustomPackingItem'], ['handleRemove', 'removeCustomPackingItem']]) {
    test(`P-4: ${label} ${handler} persists exactly what ${builder} returns -- no hand-built next state`, () => {
      const args = persistPackingArguments(soleDeclaration(parsePage(page), handler));
      assert.equal(args.length, 1, `${handler} calls persistPacking exactly once`);
      const arg = args[0];
      assert.ok(ts.isCallExpression(arg), `${handler} must hand persistPacking a call, not an object literal: ${arg.getText()}`);
      assert.ok(ts.isIdentifier(arg.expression), 'called by plain name');
      assert.equal(arg.expression.text, builder);
    });
  }
}

// ------------------------------------- P-5: the chain, through the real writer

const KEY = 'travelup_state_v1';
let store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: (k) => { store.delete(k); },
  clear: () => { store.clear(); }
};

/** A valid saved trip, seeded as real encoded bytes, with two deleted items. */
function seedSavedTrip() {
  store = new Map();
  store.set(KEY, JSON.stringify({
    savedTrips: [{
      schemaVersion: 1,
      id: 'trip-1',
      fingerprint: 'fp-1',
      destination: { id: 'dest-1', name: 'Lima' },
      itinerary: [],
      updatedAt: '2026-11-01T00:00:00.000Z',
      packing: {
        groups: [],
        checkedItemIds: ['gen-passport', 'custom-1'],
        customItems: [{ id: 'custom-1', label: 'Dry bag', category: 'Gear' }],
        removedItemIds: ['gen-rain-boots', 'gen-mosquito-net']
      }
    }]
  }));
  return getSavedTrip('trip-1');
}

// The account-backed copy is not exercised here -- it needs the Base44 SDK --
// but `updateTripSnapshotInAccount`'s caller applies the same
// `Array.isArray(next.x) ? next.x : []` default to the same three lists, so
// what protects it is the builder output asserted above.
test('P-5 (D-03): a remove then an add, through the real saved-trip writer, keeps the deleted items and the new item stays unticked', () => {
  const trip = seedSavedTrip();
  const packing = {
    checkedItemIds: trip.packing.checkedItemIds,
    customItems: trip.packing.customItems,
    removedItemIds: trip.packing.removedItemIds
  };

  const afterRemove = updateSavedTripPacking('trip-1', removeCustomPackingItem(packing, 'custom-1'));
  assert.equal(afterRemove.ok, true);
  assert.deepEqual(
    getSavedTrip('trip-1').packing.removedItemIds,
    ['gen-rain-boots', 'gen-mosquito-net'],
    'the deleted generated items must not come back'
  );

  const reloaded = getSavedTrip('trip-1').packing;
  const afterAdd = updateSavedTripPacking('trip-1', addCustomPackingItem({
    checkedItemIds: reloaded.checkedItemIds,
    customItems: reloaded.customItems,
    removedItemIds: reloaded.removedItemIds
  }, { id: 'custom-2', label: 'Head torch', category: 'Gear' }));
  assert.equal(afterAdd.ok, true);

  const finalPacking = getSavedTrip('trip-1').packing;
  assert.deepEqual(finalPacking.removedItemIds, ['gen-rain-boots', 'gen-mosquito-net'], 'still deleted after the add');
  assert.deepEqual(finalPacking.customItems, [{ id: 'custom-2', label: 'Head torch', category: 'Gear' }]);
  assert.equal(finalPacking.checkedItemIds.includes('custom-2'), false, 'and it arrives unticked');
  assert.deepEqual(finalPacking.groups, [], 'the rest of the stored packing shape is untouched');
});
