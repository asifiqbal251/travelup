// Next-state builders for the packing list's custom-item edits, shared by the
// live trip page (TripDetail) and the saved-trip page (SavedTripDetail).
//
// They live in one module because the two pages had drifted apart, in two ways
// that cost the traveller data:
//
//  - D-03: three of the handlers built the next state from scratch instead of
//    from the previous state, so `removedItemIds` was simply absent from it.
//    Both save paths turn a missing list into an empty one, so one custom-item
//    edit brought back every generated item the traveller had deleted.
//  - D-04: the live page was fixed so a new custom item starts unticked
//    ("B8"); the saved-trip page kept its own copy of that handler and never
//    got the fix, so items added there arrived already ticked.
//
// Hence the two rules below hold for both pages, in one place:
//   1. always start from the whole previous state, so any key this edit does
//      not mean to change -- above all `removedItemIds` -- survives it;
//   2. a newly added custom item is never ticked.
//
// Both builders are pure: they never mutate the state handed in. Both expect a
// complete packing state (`checkedItemIds`, `customItems`, `removedItemIds`
// all present as arrays), which is what each page holds; neither invents a
// missing list, because quietly coercing one is how D-03 stayed invisible.

/** Append one custom item. It is deliberately NOT added to `checkedItemIds`. */
export function addCustomPackingItem(packingState, item) {
  return {
    ...packingState,
    customItems: [...packingState.customItems, item]
  };
}

/** Drop one custom item, and its tick if it had one. */
export function removeCustomPackingItem(packingState, id) {
  return {
    ...packingState,
    checkedItemIds: packingState.checkedItemIds.filter((x) => x !== id),
    customItems: packingState.customItems.filter((c) => c.id !== id)
  };
}
