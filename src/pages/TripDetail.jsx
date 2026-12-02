import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogFooter,
  AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel
} from "@/components/ui/alert-dialog";
import { base44 } from "@/api/base44Client";
import {
  getSelectedDestinationId, getPrefs, tripFingerprint, seedActiveTripPacking,
  setActiveTripPacking, findSavedTripByFingerprint, getSavedTripCount,
  saveNewTrip, replaceSavedTrip, buildTripSnapshot, normalizeDestinationDisplay,
  setPendingTripSnapshot, MAX_SAVED_TRIPS, GUEST_TRIP_LIMIT,
  getMultiStopLegs,
} from "@/lib/storage";
import { generateItinerary } from "@/lib/itinerary";
import { resolveJapanRoute } from "@/lib/japanRoute";
import { japanPlanScope } from "@/lib/planScope";
import { generateMultiDestItinerary } from "@/lib/multiDestItinerary";
import { generatePackingList } from "@/lib/packing";
import { addCustomPackingItem, removeCustomPackingItem } from "@/lib/packingEdits";
import { assessPracticality } from "@/lib/practicality";
import { monthClimateLabel, scoreWithPracticality } from "@/lib/scoring";
import TripView, { TripHeader } from "@/components/TripView";
import { toast } from "@/components/ui/use-toast";
import { AlertCircle, Bookmark, BookmarkCheck } from "lucide-react";
import { useAccountIdentity, saveTripToAccount, getAccountSavedTrips, updateTripSnapshotInAccount } from "@/lib/auth";
import GuestUpgradeModal from "@/components/guest/GuestUpgradeModal";
import GuestSaveBanner from "@/components/guest/GuestSaveBanner";
import TripNameInput from "@/components/TripNameInput";
import { autoTripName } from "@/lib/tripName";
import DownloadItineraryButton from "@/components/DownloadItineraryButton";
import { buildTripDraft, draftTitle } from "@/lib/tripDraft";

const QUOTA_MSG = "This browser is out of space for another saved trip. Delete an older saved trip and try again.";
const GENERIC_MSG = "We couldn't save this itinerary in this browser. Check your browser storage settings and try again.";
const ACCOUNT_SAVE_MSG = "Check your connection and try again.";

// "Kerala", "Kerala and Goa", "Kerala, Goa and Jaipur"
function formatNameList(names) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export default function TripDetail() {
  const navigate = useNavigate();
  const identity = useAccountIdentity();
  const { isSignedIn } = identity;
  const [dest, setDest] = useState(null);
  const [prefs, setPrefsState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [packingState, setPackingState] = useState({ checkedItemIds: [], customItems: [], removedItemIds: [] });
  const [alreadySaved, setAlreadySaved] = useState(false);
  // Multi-stop state: fullLegs holds [{destination, days}] with full dest objects.
  // snapshotLegs holds [{destinationId, days, name, country}] for the saved snapshot.
  const [fullLegs, setFullLegs] = useState(null);
  const [snapshotLegs, setSnapshotLegs] = useState(null);
  // The account's existing record for this trip's fingerprint, once known --
  // signed-in users save/replace directly against the account (see doSave/
  // confirmReplace) rather than through local storage, so this is the thing
  // that needs updating on a re-save, and the account record id delete/
  // replace need.
  const [accountMatch, setAccountMatch] = useState(null);
  // The name this trip is saved under. savedName is what an already-saved copy
  // carries; nameInput is what the traveller has typed since (null until they do).
  const [savedName, setSavedName] = useState(null);
  const [nameInput, setNameInput] = useState(null);
  const [dupOpen, setDupOpen] = useState(false);
  const [limitOpen, setLimitOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  // Whether this trip is already saved, and under what name. One definition for
  // both the single- and multi-stop loads so they can't drift apart.
  const readSavedCopy = async (fp) => {
    if (isSignedIn) {
      const res = await getAccountSavedTrips(identity);
      if (res.ok) {
        const match = res.trips.find((t) => t.fingerprint === fp) || null;
        setAccountMatch(match);
        setAlreadySaved(!!match);
        setSavedName(match?.name || null);
        return;
      }
      // Degrade gracefully: can't confirm account state, so fall back to
      // whatever this device knows locally rather than blocking the save
      // button or claiming falsely that nothing is saved.
      setAccountMatch(null);
    }
    const local = findSavedTripByFingerprint(fp);
    setAlreadySaved(!!local);
    setSavedName(local?.name || null);
  };

  useEffect(() => {
    const storedLegs = getMultiStopLegs();
    const id = storedLegs ? null : getSelectedDestinationId();
    const p = getPrefs();

    if (!storedLegs && !id) { navigate("/results"); return; }
    if (!p) { navigate("/results"); return; }
    setPrefsState(p);

    if (storedLegs) {
      // Multi-stop: fetch all destinations then assemble legs
      Promise.all(storedLegs.map((l) => base44.entities.Destination.get(l.destinationId)))
        .then(async (dests) => {
          const assembled = storedLegs.map((l, i) => ({ destination: dests[i], days: l.days }));
          setFullLegs(assembled);
          setSnapshotLegs(storedLegs.map((l, i) => ({
            destinationId: l.destinationId,
            days: l.days,
            name: dests[i].name,
            country: dests[i].country,
          })));
          setDest(dests[0]); // first destination provides display, image, packing
          const fp = tripFingerprint(p, storedLegs);
          setPackingState(seedActiveTripPacking(fp, dests[0].id));
          await readSavedCopy(fp);
          setLoading(false);
        })
        .catch(() => { navigate("/results"); });
      return;
    }

    // Single-destination path (unchanged)
    base44.entities.Destination.get(id)
      .then(async (d) => {
        setDest(d);
        const fp = tripFingerprint(p, d.id);
        setPackingState(seedActiveTripPacking(fp, d.id));
        await readSavedCopy(fp);
        setLoading(false);
      })
      .catch(() => { navigate("/results"); });
  }, [navigate, isSignedIn, identity.email]);

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-wn-page text-wn-text-2">
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <div className="w-8 h-8 mx-auto border-4 border-wn-line border-t-wn-cyan rounded-full animate-spin mb-4" />
          Building your trip…
        </div>
      </div>
    );
  }

  const plannedMultiStop = Array.isArray(fullLegs) && fullLegs.length >= 2;

  // Itinerary: multi-stop uses the stitched generator; single uses existing path.
  const multi = plannedMultiStop ? generateMultiDestItinerary(fullLegs, prefs) : null;
  // Single entry only: the reviewed Japan route fixes day order, base and
  // overnight for that one record. Combine (multi) and every other destination
  // generate exactly as before — resolveJapanRoute returns null for them.
  const japanRoute = resolveJapanRoute(dest);
  const itinerary = multi ? multi.days : generateItinerary(dest, prefs, japanRoute);

  // Header, leg labels and the saved snapshot show the legs actually built and
  // their achieved day counts, not the proposal's intent -- the generator can
  // fall short of a leg's allocation or drop a leg outright, and the page must
  // never promise days or destinations the itinerary doesn't contain.
  const builtLegs = multi
    ? multi.legDays.map((b) => ({
        ...snapshotLegs.find((l) => l.destinationId === b.destinationId),
        days: b.days,
      }))
    : null;
  const isMultiStop = !!builtLegs && builtLegs.length >= 2;
  // The trip's own destination is the first leg actually built, in built route
  // order (multi.legDays). The proposal's opening stop can be dropped to make the
  // days fit -- Peru's Lima goes, leaving Cusco and Huaraz -- and the overview,
  // photo, guidance and default packing must then describe where the traveller is
  // really going, not the stop that was cut. Falls back to the loaded destination
  // when nothing was built or the built leg has no matching record; that is also
  // the single-destination path, where builtLegs is null.
  const firstBuiltLeg = builtLegs && builtLegs.length > 0 ? builtLegs[0] : null;
  const firstBuiltDest = firstBuiltLeg
    ? fullLegs?.find((l) => l.destination?.id === firstBuiltLeg.destinationId)?.destination || null
    : null;
  const tripDest = firstBuiltDest || dest;
  const display = normalizeDestinationDisplay(tripDest);
  const shownLegs = isMultiStop ? builtLegs : null;
  // Legs the generator had to cut after the proposal step. This page is the
  // traveller's only record of them, so each one is named with where its days
  // went -- only to legs that were actually built, since a leg that absorbed
  // days can itself be dropped on a later pass.
  const droppedNotes = multi
    ? multi.droppedLegs.map((d) => ({
        ...d,
        absorbedNames: builtLegs
          .filter((l) => d.absorbedBy.includes(l.destinationId))
          .map((l) => l.name),
      }))
    : [];

  // The destination's own climate for the travel month, where the record has
  // month-resolved data, so the packing list follows where the traveller is
  // going rather than the climate they searched for.
  const packingMonth = prefs.travelMonth && prefs.travelMonth !== "flexible" ? Number(prefs.travelMonth) : null;
  const packingGroups = generatePackingList(tripDest, prefs, {
    actualClimate: packingMonth ? monthClimateLabel(tripDest, packingMonth) : null,
  });
  const travelFit = plannedMultiStop ? null : assessPracticality(dest, prefs);
  // Japan route opt-in only: what this generated plan actually covers, and the
  // travel copy that matches it. Presentation only — the fingerprint, the saved
  // snapshot and the catalogue entry shown all stay exactly as they are.
  const planScope = plannedMultiStop
    ? null
    : japanPlanScope({ route: japanRoute, itinerary, display, knownOrigin: travelFit.known });
  const scopedTitle = planScope ? (planScope.bases.join(" → ") || "Travel days only") : undefined;
  // Whether a usable departure city was actually assessed — the same city
  // resolution the generated estimates came from, never the presence of a typed
  // string. Presentation only: nothing below reads it for days, dates, tiers or
  // the saved snapshot.
  //
  // assessPracticality().known depends on the origin AND that destination's own
  // coordinates, while a stitched Combine plan's outbound and return days come
  // from different retained legs. A known first stop cannot vouch for a last stop
  // with no usable coordinates (nor the reverse), so a Combine plan presents its
  // numeric estimate only when BOTH boundary legs were assessed. A plan that
  // collapses to one stop, and every single-destination plan, keep using the
  // destination actually built.
  const lastBuiltLeg = builtLegs && builtLegs.length > 0 ? builtLegs[builtLegs.length - 1] : null;
  const lastBuiltDest = lastBuiltLeg
    ? fullLegs?.find((l) => l.destination?.id === lastBuiltLeg.destinationId)?.destination || null
    : null;
  const legAssessed = (legDest) => !!legDest && assessPracticality(legDest, prefs).known;
  const originKnown = travelFit
    ? travelFit.known
    : isMultiStop
      ? legAssessed(firstBuiltDest) && legAssessed(lastBuiltDest)
      : assessPracticality(tripDest, prefs).known;
  const score = plannedMultiStop ? null : scoreWithPracticality(dest, prefs, travelFit).finalScore;
  // Fingerprint stays keyed on the proposal so re-opening the same plan still
  // matches its saved copy.
  const fingerprint = plannedMultiStop
    ? tripFingerprint(prefs, snapshotLegs)
    : tripFingerprint(prefs, dest.id);

  // The name this trip is saved under: what the traveller has typed, otherwise the
  // name of the copy they already saved, otherwise the suggestion from the trip
  // itself ("Peru · 12 days"). Optional throughout — an empty name falls back to
  // the suggestion and never blocks a save.
  const suggestedName = autoTripName({
    destination: { name: scopedTitle ?? display.name, country: display.country },
    preferences: prefs,
    legs: shownLegs,
    itinerary,
  });
  const nameValue = nameInput ?? savedName ?? suggestedName;

  // Planner → organizer handoff. Built only from the result on screen: the
  // generated days, the reviewed titles, and the plan's own scope where one
  // exists. Saving is untouched and stays the primary action.
  const draftResult = buildTripDraft({
    title: draftTitle({ display, planScope, legs: shownLegs }),
    countries: isMultiStop ? builtLegs.map((l) => l.country) : [display.country],
    itinerary
  });

  const persistPacking = (next) => {
    setPackingState(next);
    setActiveTripPacking(fingerprint, next);
  };
  const handleToggle = (id) => {
    const checkedItemIds = packingState.checkedItemIds.includes(id)
      ? packingState.checkedItemIds.filter((x) => x !== id)
      : [...packingState.checkedItemIds, id];
    persistPacking({ ...packingState, checkedItemIds });
  };
  const handleAdd = (label, category) => {
    const id = `custom-${Date.now()}`;
    // Custom items start unchecked (B8 bug fix: earlier code added the new id
    // to checkedItemIds, pre-ticking every custom item). The rule now lives in
    // addCustomPackingItem so the saved-trip page cannot drift from it again.
    persistPacking(addCustomPackingItem(packingState, { id, label, category }));
  };
  // D-03: this built the next state from scratch, dropping removedItemIds and
  // so un-deleting every generated item the traveller had removed.
  const handleRemove = (id) => {
    persistPacking(removeCustomPackingItem(packingState, id));
  };
  const handleReset = () => persistPacking({ checkedItemIds: [], customItems: [], removedItemIds: packingState.removedItemIds });
  // Bulk pack/unpack for a category's "Pack all" / "Unpack all" button.
  // Written as a direct set-membership computation (not N calls to
  // handleToggle) because handleToggle reads packingState from this
  // render's closure -- looping it would only ever apply the last call.
  const handleSetChecked = (ids, checked) => {
    const idSet = new Set(ids);
    const withoutThese = packingState.checkedItemIds.filter((x) => !idSet.has(x));
    persistPacking({
      ...packingState,
      checkedItemIds: checked ? [...withoutThese, ...ids] : withoutThese
    });
  };
  // Deleting a generated item is a soft-delete: it drops off the checked list
  // (nothing to pack that no longer exists) and is filtered from the visible
  // list, but the id itself persists so a later itinerary regeneration for
  // the same trip never brings it back silently.
  const handleDeleteItem = (id) => {
    persistPacking({
      ...packingState,
      checkedItemIds: packingState.checkedItemIds.filter((x) => x !== id),
      removedItemIds: packingState.removedItemIds.includes(id)
        ? packingState.removedItemIds
        : [...packingState.removedItemIds, id]
    });
  };
  const handleRestoreItem = (id) => {
    persistPacking({
      ...packingState,
      removedItemIds: packingState.removedItemIds.filter((x) => x !== id)
    });
  };

  const reportSaveResult = (res) => {
    if (res.ok) {
      setAlreadySaved(true);
      toast({ title: "Itinerary saved" });
    } else if (res.reason === "quota") {
      toast({ title: "Couldn't save", description: QUOTA_MSG });
    } else {
      toast({ title: "Couldn't save", description: GENERIC_MSG });
    }
  };

  // Signed-in users save straight to the account and are never subject to
  // the guest one-trip limit or the local-storage MAX_SAVED_TRIPS cap --
  // both are local-device concepts that don't apply once an account exists.
  const saveNewAccountTrip = async () => {
    const snapshot = buildTripSnapshot({
      dest: tripDest, prefs, fingerprint, itinerary, packingGroups, packingState, travelFit, score,
      legs: shownLegs || undefined, name: nameValue,
    });
    const res = await saveTripToAccount(identity, snapshot);
    if (res.ok) {
      const refreshed = await getAccountSavedTrips(identity);
      if (refreshed.ok) {
        setAccountMatch(refreshed.trips.find((t) => t.fingerprint === fingerprint) || null);
      }
      setAlreadySaved(true);
      toast({ title: "Itinerary saved" });
    } else {
      toast({ title: "Couldn't save", description: ACCOUNT_SAVE_MSG });
    }
  };

  const doSave = () => {
    if (isSignedIn) {
      if (accountMatch) {
        setDupOpen(true);
      } else {
        saveNewAccountTrip();
      }
      return;
    }
    const existing = findSavedTripByFingerprint(fingerprint);
    if (existing) {
      setDupOpen(true);
      return;
    }
    // Guest one-trip limit: a signed-out visitor may save exactly one trip
    // locally. Attempting a second is preserved as a pending trip (survives
    // reload / leaving to check email) rather than saved or dropped, and the
    // sign-up prompt opens instead. Pre-existing guests who already have
    // more than one saved trip are never blocked from replacing/deleting
    // those — this only gates NEW additions once the limit is already met.
    if (getSavedTripCount() >= GUEST_TRIP_LIMIT) {
      const snapshot = buildTripSnapshot({
        dest: tripDest, prefs, fingerprint, itinerary, packingGroups, packingState, travelFit, score,
        legs: shownLegs || undefined, name: nameValue,
      });
      setPendingTripSnapshot(snapshot);
      setUpgradeOpen(true);
      return;
    }
    if (getSavedTripCount() >= MAX_SAVED_TRIPS) {
      setLimitOpen(true);
      return;
    }
    const snapshot = buildTripSnapshot({
      dest: tripDest, prefs, fingerprint, itinerary, packingGroups, packingState, travelFit, score,
      legs: shownLegs || undefined, name: nameValue,
    });
    reportSaveResult(saveNewTrip(snapshot));
  };

  const confirmReplace = async () => {
    setDupOpen(false);
    if (isSignedIn) {
      if (!accountMatch) return;
      const snapshot = buildTripSnapshot({
        dest: tripDest, prefs, fingerprint, itinerary, packingGroups, packingState, travelFit, score,
        existingId: accountMatch.id, existingSavedAt: accountMatch.savedAt,
        legs: shownLegs || undefined, name: nameValue,
      });
      const res = await updateTripSnapshotInAccount(accountMatch.accountRecordId, snapshot);
      if (res.ok) {
        setAccountMatch({ ...snapshot, accountRecordId: accountMatch.accountRecordId });
        setAlreadySaved(true);
        toast({ title: "Itinerary saved" });
      } else {
        toast({ title: "Couldn't save", description: ACCOUNT_SAVE_MSG });
      }
      return;
    }
    const existing = findSavedTripByFingerprint(fingerprint);
    if (!existing) return;
    const snapshot = buildTripSnapshot({
      dest: tripDest, prefs, fingerprint, itinerary, packingGroups, packingState, travelFit, score,
      existingId: existing.id, existingSavedAt: existing.savedAt,
      legs: shownLegs || undefined, name: nameValue,
    });
    reportSaveResult(replaceSavedTrip(existing.id, snapshot));
  };

  return (
    <div>
      <TripHeader
        display={display}
        title={scopedTitle}
        score={isMultiStop ? null : score}
        backHref="/results"
        backLabel="Back to recommendations"
        legs={shownLegs}
      />

      {/* overflow-clip (not overflow-hidden) -- hidden establishes a scroll
          container per the CSS Overflow spec, which silently breaks
          position:sticky for every descendant (the tab bar and the new
          jump-nav pill row included): sticky then computes against this
          div's own non-scrolling box instead of the viewport and never
          actually pins. clip gives the same rounded-corner clipping without
          that side effect. Found live-testing the jump-nav sticky pills. */}
      <div className="relative -mt-6 sm:-mt-8 rounded-t-[28px] sm:rounded-t-[32px] bg-wn-page-l overflow-clip">
        <div className="max-w-3xl mx-auto px-4 pt-8 pb-8">
          <div className="mb-6 space-y-3">
            <TripNameInput
              id="trip-name"
              value={nameValue}
              placeholder={suggestedName}
              onChange={setNameInput}
            />
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={doSave}
                variant={alreadySaved ? "outline" : "default"}
                className={`w-full sm:w-auto min-h-12 ${alreadySaved ? "" : "wn-cta-light"}`}
                aria-label={alreadySaved ? "Replace saved itinerary" : "Save itinerary"}
              >
                {alreadySaved
                  ? <><BookmarkCheck className="w-4 h-4 mr-2" /> Saved — tap to replace</>
                  : <><Bookmark className="w-4 h-4 mr-2" /> Save itinerary</>}
              </Button>
              {/* Secondary to Save: a browser-local JSON draft, only when the
                  result on screen can actually be drafted. */}
              {draftResult.ok && <DownloadItineraryButton draft={draftResult.draft} />}
            </div>
          </div>

          {alreadySaved && <GuestSaveBanner className="mb-6" />}

          {droppedNotes.map((d) => (
            <div
              key={d.destinationId}
              className="mb-5 rounded-xl bg-wn-amber/10 border border-wn-amber/30 px-4 py-3 flex items-start gap-2.5 text-[13px] text-wn-text-2-l"
            >
              <AlertCircle className="w-4 h-4 text-wn-amber shrink-0 mt-px" aria-hidden="true" />
              <span>
                <span className="font-semibold text-wn-amber">Couldn't fit {d.destinationName}.</span>
                {" "}{d.allocatedDays} {d.allocatedDays === 1 ? "day" : "days"} there wasn't enough once travel time was taken out.
                {d.absorbedNames.length > 0 && ` The time went to ${formatNameList(d.absorbedNames)} instead.`}
                {d.unplacedDays > 0 && ` ${d.unplacedDays} ${d.unplacedDays === 1 ? "day" : "days"} couldn't be reused — your other stops are already at their longest recommended stay.`}
              </span>
            </div>
          ))}

          <TripView
            display={display}
            itinerary={itinerary}
            packingGroups={packingGroups}
            packingState={packingState}
            travelFit={travelFit}
            legs={shownLegs}
            planScope={planScope}
            originKnown={originKnown}
            packingHandlers={{
              onToggle: handleToggle,
              onAdd: handleAdd,
              onRemove: handleRemove,
              onReset: handleReset,
              onDelete: handleDeleteItem,
              onRestore: handleRestoreItem,
              onSetChecked: handleSetChecked
            }}
          />
        </div>
      </div>

      {/* Duplicate itinerary */}
      <AlertDialog open={dupOpen} onOpenChange={setDupOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Itinerary already saved</AlertDialogTitle>
            <AlertDialogDescription>
              You've already saved this itinerary. Replace the saved copy with the current version?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmReplace}>Replace saved copy</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Saved-trips limit */}
      <AlertDialog open={limitOpen} onOpenChange={setLimitOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Saved trips limit reached</AlertDialogTitle>
            <AlertDialogDescription>
              {`You've saved the maximum of ${MAX_SAVED_TRIPS} trips. Delete one saved trip before saving a new one.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setLimitOpen(false); navigate("/saved-trips"); }}>
              View saved trips
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <GuestUpgradeModal open={upgradeOpen} onOpenChange={setUpgradeOpen} />
    </div>
  );
}